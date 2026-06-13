import subprocess
import os
import threading
import math
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime

# Try to import rclpy, fallback gracefully if not installed on this dev machine
try:
    import rclpy
    from rclpy.node import Node
    from geometry_msgs.msg import Twist
    from nav_msgs.msg import Odometry
    ROS_AVAILABLE = True
except ImportError:
    ROS_AVAILABLE = False
    print("WARNING: rclpy not found. Running ROS Bridge without ROS functionality.")

app = FastAPI(title="MUSIA ROS Bridge API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== Models ====================

class MoveCommand(BaseModel):
    linear_x: float = 0.0
    angular_z: float = 0.0

class RobotStatus(BaseModel):
    id: str
    x: float
    y: float
    theta: float
    battery: float
    linearVel: float = 0.0
    angularVel: float = 0.0

# ==================== Global State ====================

node = None
cmd_pub = None
odom_sub = None
slam_process = None

# Default robot state
robot_state = RobotStatus(
    id="musia_001",
    x=0.0,
    y=0.0,
    theta=0.0,
    battery=100.0,
    linearVel=0.0,
    angularVel=0.0,
)

def odom_callback(msg):
    """Callback pour l'odométrie du robot"""
    global robot_state
    try:
        # Extract position from Odometry message
        robot_state.x = msg.pose.pose.position.x
        robot_state.y = msg.pose.pose.position.y

        # Extract orientation (quaternion to yaw)
        qx = msg.pose.pose.orientation.x
        qy = msg.pose.pose.orientation.y
        qz = msg.pose.pose.orientation.z
        qw = msg.pose.pose.orientation.w

        # Convert quaternion to yaw angle
        robot_state.theta = math.atan2(
            2.0 * (qw * qz + qx * qy),
            1.0 - 2.0 * (qy * qy + qz * qz)
        )

        # Extract velocities
        robot_state.linearVel = msg.twist.twist.linear.x
        robot_state.angularVel = msg.twist.twist.angular.z

    except Exception as e:
        print(f"Error processing odometry: {e}")

@app.on_event("startup")
def startup_event():
    global node, cmd_pub, odom_sub
    if ROS_AVAILABLE:
        rclpy.init()
        node = Node('musia_fastapi_bridge')
        cmd_pub = node.create_publisher(Twist, '/cmd_vel', 10)
        odom_sub = node.create_subscription(Odometry, '/odom', odom_callback, 10)
        threading.Thread(target=rclpy.spin, args=(node,), daemon=True).start()
        print("✅ ROS Bridge started - Connected to /odom and /cmd_vel")

@app.on_event("shutdown")
def shutdown_event():
    global slam_process
    if slam_process:
        slam_process.terminate()
    if ROS_AVAILABLE:
        rclpy.shutdown()

@app.post("/robot/move")
def move(cmd: MoveCommand):
    if not ROS_AVAILABLE:
        return {"success": False, "error": "ROS not available"}
    msg = Twist()
    msg.linear.x = max(-0.5, min(0.5, cmd.linear_x))  # safety clamp
    msg.angular.z = max(-1.0, min(1.0, cmd.angular_z))
    cmd_pub.publish(msg)
    return {"success": True}

@app.post("/robot/stop")
def name = f"map_{datetime.now().strftime('%Y-%m-%d_%H%M%S')}"
    path = f"./maps/{name}" # Changed to local relative path for testing
    os.makedirs("./maps", exist_ok=True)
    try:
        result = subprocess.run(
            ["ros2", "run", "nav2_map_server", "map_saver_cli", "-f", path],
            capture_output=True, timeout=15
        )
        if result.returncode != 0:
            raise HTTPException(500, result.stderr.decode())
    except FileNotFoundError:
         raise HTTPException(500, "ros2 command not found on this machine")
    except Exception as e:
        raise HTTPException(500, str(e))
    return {"success": True, "data": {"mapName": name, "path": path}}

# ==================== Robot Status Endpoints ====================

@app.get("/robot/status")
def get_all_robots_status():
    """Get status of all robots (currently just one)"""
    return [robot_state]

@app.get("/robot/status/{robot_id}")
def get_robot_status(robot_id: str):
    """Get status of specific robot"""
    if robot_id != robot_state.id:
        raise HTTPException(404, f"Robot {robot_id} not found")
    return robot_state
        raise HTTPException(500, "ros2 command not found on this machine")
    return {"success": True, "status": "started"}

@app.post("/slam/stop")
def stop_slam():
    global slam_process
    if slam_process:
        slam_process.terminate()
        slam_process = None
    return {"success": True, "status": "stopped"}

@app.post("/slam/save")
def save_map():
    from datetime import datetime
    name = f"map_{datetime.now().strftime('%Y-%m-%d_%H%M%S')}"
    path = f"./maps/{name}" # Changed to local relative path for testing
    os.makedirs("./maps", exist_ok=True)
    try:
        result = subprocess.run(
            ["ros2", "run", "nav2_map_server", "map_saver_cli", "-f", path],
            capture_output=True, timeout=15
        )
        if result.returncode != 0:
            raise HTTPException(500, result.stderr.decode())
    except FileNotFoundError:
         raise HTTPException(500, "ros2 command not found on this machine")
    except Exception as e:
        raise HTTPException(500, str(e))
    return {"success": True, "data": {"mapName": name, "path": path}}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
