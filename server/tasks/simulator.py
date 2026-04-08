import asyncio
import random
import logging
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import desc
from server.db.database import SessionLocal
from server.models.models import Robot, Telemetry, Alert
from server.core.websocket import manager

import math

logger = logging.getLogger(__name__)

# 🗺️ Waypoints defining an advanced "Serpentine" Datacenter Patrol
# Racks: X[1.5-8.5], Y[2.0-4.7 & 5.3-8.0]. Horizontal Corridor at Y=5.0. Vertical Corridor at X=5.0.
WAYPOINTS = [
    (9.0, 9.0), # 1. Bottom Right Outer
    (9.0, 1.0), # 2. Top Right Outer
    (5.0, 1.0), # 3. Top Middle
    (5.0, 5.0), # 4. Down the central vertical aisle
    (1.0, 5.0), # 5. Left through the central horizontal aisle
    (1.0, 9.0)  # 6. Down the left outer wall -> connecting back to 1
]

# Memory: track target waypoint for each active robot
robot_states = {}

async def movement_simulator():
    """
    SIADE-V1 Movement Simulator (Digital Twin WSS Enabled)
    Updates robot positions along deterministic paths, handles proactive collision avoidance,
    and broadcasts to all dashboards via WebSockets at 1Hz.
    """
    logger.info("🚀 [SIMULATOR] Starting SIADE-V1 Digital Twin Engine...")
    
    SPEED = 0.5            # Logic units per tick
    SAFETY_RADIUS = 0.8    # Distance bubble for collision anticipation
    
    while True:
        db = SessionLocal()
        try:
            robots = db.query(Robot).all()
            
            future_positions = {}
            current_positions = {}
            
            # --- PHASE 1: Position Intent Calculation ---
            for robot in robots:
                if robot.status != "active":
                    continue
                    
                latest = db.query(Telemetry).filter(Telemetry.robot_id == robot.id).order_by(desc(Telemetry.timestamp)).first()
                
                # Initialize state if unknown
                if robot.id not in robot_states:
                    robot_states[robot.id] = {"target_wp": random.randint(0, 3)}
                    
                curr_x = latest.pos_x if latest else WAYPOINTS[0][0]
                curr_y = latest.pos_y if latest else WAYPOINTS[0][1]
                current_positions[robot.id] = (curr_x, curr_y)
                
                # Vector math towards waypoint
                target_idx = robot_states[robot.id]["target_wp"]
                tx, ty = WAYPOINTS[target_idx]
                
                dist = math.hypot(tx - curr_x, ty - curr_y)
                
                if dist < 0.3:
                    # Switch to next waypoint (Clockwise loop)
                    target_idx = (target_idx + 1) % len(WAYPOINTS)
                    robot_states[robot.id]["target_wp"] = target_idx
                    tx, ty = WAYPOINTS[target_idx]
                    dist = math.hypot(tx - curr_x, ty - curr_y)
                
                if dist > 0:
                    dx = (tx - curr_x) / dist * min(SPEED, dist)
                    dy = (ty - curr_y) / dist * min(SPEED, dist)
                else:
                    dx, dy = 0, 0
                    
                future_positions[robot.id] = (curr_x + dx, curr_y + dy)

            # --- PHASE 2: Collision Avoidance (Safety Bubbles) ---
            active_ids = list(future_positions.keys())
            active_ids.sort() # Priority tie-breaker
            resolved_positions = {}
            
            for i, rid1 in enumerate(active_ids):
                fx1, fy1 = future_positions[rid1]
                will_collide = False
                
                for j, rid2 in enumerate(active_ids):
                    if i == j: continue
                    
                    # Check distance against finalized positions of already processed robots, 
                    # or intended positions of pending ones.
                    fx2, fy2 = resolved_positions.get(rid2, future_positions[rid2])
                    
                    if math.hypot(fx2 - fx1, fy2 - fy1) < SAFETY_RADIUS:
                        if i > j: # Lower priority halts
                            will_collide = True
                            break
                            
                if will_collide:
                    resolved_positions[rid1] = current_positions[rid1] # Halt!
                else:
                    resolved_positions[rid1] = (fx1, fy1)

            # --- PHASE 3: Commit and Broadcast ---
            for robot in robots:
                # 🛠️ [LOTO] Lock-out / Tag-out Simulation
                if robot.status != "active":
                    target_x, target_y = (5.0, 9.3) if robot.status == "maintenance" else (5.0, 0.5)
                    await manager.broadcast({
                        "type": "ROBOT_MOVE",
                        "data": {"id": robot.id, "x": target_x, "y": target_y, "battery_level": robot.battery_level, "status": robot.status}
                    })
                    continue

                # Normal update
                new_x, new_y = resolved_positions[robot.id]
                new_battery = max(0, robot.battery_level - random.uniform(0.005, 0.01))
                robot.battery_level = new_battery
                
                telemetry = Telemetry(
                    robot_id=robot.id,
                    pos_x=new_x,
                    pos_y=new_y,
                    pos_z=0.0,
                    battery_level=new_battery,
                    cpu_usage=random.uniform(10, 45),
                    memory_usage=random.uniform(20, 60)
                )
                db.add(telemetry)
                
                await manager.broadcast({
                    "type": "ROBOT_MOVE",
                    "data": {
                        "id": robot.id,
                        "x": new_x,
                        "y": new_y,
                        "battery_level": new_battery,
                        "status": robot.status
                    }
                })

            # 🎲 [SIADE-V1] DIVERSIFIED ALERT INJECTION (3% chance per cycle)
            if random.random() < 0.03:
                target = random.choice(robots)
                
                incident_pool = [
                    # 🤖 Santé Robot (HEALTH)
                    {"lvl": "ERROR", "cat": "HEALTH", "msg": "Surchauffe critique du module d'asservissement"},
                    {"lvl": "WARNING", "cat": "HEALTH", "msg": "Dégradation de la précision Lidar"},
                    {"lvl": "CRITICAL", "cat": "HEALTH", "msg": "Échec d'auto-diagnostic : Système de charge"},
                    
                    # 🏢 Sécurité & Site (SECURITY)
                    {"lvl": "CRITICAL", "cat": "SECURITY", "msg": "Personnel non identifié détecté dans la zone sécurisée"},
                    {"lvl": "ERROR", "cat": "SECURITY", "msg": "Serveur A1 hors ligne - Coupure réseau"},
                    {"lvl": "CRITICAL", "cat": "SECURITY", "msg": "Alerte Température : Surchauffe de l'unité Rack B4"},
                    {"lvl": "WARNING", "cat": "SECURITY", "msg": "Fluctuation de tension détectée dans le secteur Nord"}
                ]
                
                incident = random.choice(incident_pool)
                alert = Alert(
                    robot_id=target.id,
                    level=incident["lvl"],
                    category=incident["cat"],
                    message=f"SIADE: {incident['msg']}",
                    is_resolved=False
                )
                db.add(alert)
                db.commit()
                db.refresh(alert)
                
                # 🚀 BROADCAST ALERT
                await manager.broadcast({
                    "type": "ALERT",
                    "data": {
                        "id": alert.id,
                        "robot_id": alert.robot_id,
                        "level": alert.level,
                        "category": alert.category,
                        "message": alert.message,
                        "timestamp": alert.timestamp.isoformat()
                    }
                })
            
            db.commit()
            
        except Exception as e:
            logger.error(f"❌ [SIMULATOR] Error: {e}")
            db.rollback()
        finally:
            db.close()
            
        # ⏱️ Digital Twin Engine Tick: 1 sec for fluid interpolation
        await asyncio.sleep(1.0)
