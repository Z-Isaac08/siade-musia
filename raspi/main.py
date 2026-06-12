import asyncio
import json
import logging
from typing import Set
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from arduino import ArduinoController
from camera import CameraStream

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

arduino = ArduinoController(port="/dev/ttyACM0")
camera  = CameraStream(width=640, height=480, fps=60)

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    arduino.stop()
    camera.stop()

app = FastAPI(lifespan=lifespan)
app.mount("/static", StaticFiles(directory="static"), name="static")

connected_clients: set[WebSocket] = set()

async def broadcast_status():
    while True:
        if connected_clients:
            status = arduino.get_status()
            
            # 🧬 Simulate RFID Detection for Demo/Hackathon
            # In a real scenario, this would come from arduino.get_status()
            # if status.get("rfid_detected"):
            #    await handle_rfid(status["rfid_uid"])

            msg = json.dumps({"type": "status", **status})
            dead = set()
            for ws in connected_clients:
                try:
                    await ws.send_text(msg)
                except Exception:
                    dead.add(ws)
            connected_clients -= dead
        await asyncio.sleep(0.2)

async def handle_rfid(uid: str):
    """
    Triggered when an RFID tag is detected.
    Notifies the backend and starts narration.
    """
    logger.info(f"RFID Detected: {uid}")
    # Notify all connected dashboard clients
    msg = json.dumps({
        "type": "event",
        "event": "artwork_detected",
        "rfid_tag": uid,
        "message": f"Œuvre détectée ! (Tag: {uid})"
    })
    for ws in connected_clients:
        try:
            await ws.send_text(msg)
        except Exception:
            pass
    
    # 🎙️ In a real implementation:
    # 1. Fetch narration URL from backend
    # 2. Play audio using pygame/vlc
    # 3. Update robot state to 'NARRATING'

@app.on_event("startup")
async def startup():
    asyncio.create_task(broadcast_status())

@app.get("/")
async def root():
    with open("static/index.html") as f:
        return HTMLResponse(f.read())

def mjpeg_generator():
    while True:
        frame = camera.get_frame()
        if frame is None:
            continue
        yield b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + frame + b"\r\n"

@app.get("/video")
async def video_feed():
    return StreamingResponse(
        mjpeg_generator(),
        media_type="multipart/x-mixed-replace;boundary=frame"
    )

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.add(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)

            if msg["type"] == "move":
                x = float(msg.get("x", 0))
                y = float(msg.get("y", 0))
                # Obstacle avoidance logic (Ultrason < 50cm as per doc)
                if arduino.distance > 0 and arduino.distance < 50 and y > 0:
                    arduino.stop()
                    logger.warning("Obstacle détecté ! Arrêt automatique.")
                else:
                    left  = int((y + x) * 255)
                    right = int((y - x) * 255)
                    arduino.send_motor(left, right)

            elif msg["type"] == "stop":
                arduino.stop()
                arduino.send_cmd("STOP")

            elif msg["type"] == "narration":
                # Manual narration trigger from dashboard
                action = msg.get("action", "start")
                artwork_id = msg.get("artwork_id")
                logger.info(f"Narration command: {action} for artwork {artwork_id}")
                # Trigger speech synthesis or playback
                arduino.send_cmd(f"AUDIO:{action}")

            elif msg["type"] == "cam":
                action = msg.get("action", "")
                if action == "left":
                    arduino.send_cmd("CAM:left")
                elif action == "right":
                    arduino.send_cmd("CAM:right")
                elif action == "center":
                    arduino.send_cmd("CAM:center")
                elif action == "angle":
                    angle = int(msg.get("angle", 90))
                    arduino.send_cmd(f"SERVO:{angle}")
                elif action.startswith("+") or action.startswith("-"):
                    arduino.send_cmd(f"CAM:{action}")

            elif msg["type"] == "mode":
                mode = msg.get("mode", "") # guided, free, exploration
                arduino.send_cmd(f"MODE:{mode}")

    except WebSocketDisconnect:
        connected_clients.discard(websocket)
        arduino.stop()