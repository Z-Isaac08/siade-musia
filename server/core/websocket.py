import json
import logging
from typing import List, Dict
from fastapi import WebSocket

logger = logging.getLogger(__name__)

class ConnectionManager:
    """
    PGC Real-time Hub (WSS)
    Manages active dashboard connections and handles data broadcasting.
    """
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"🛰️ [WS] New dashboard connected. Active: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info(f"🛰️ [WS] Dashboard disconnected. Active: {len(self.active_connections)}")

    async def send_personal_message(self, message: dict, websocket: WebSocket):
        await websocket.send_text(json.dumps(message))

    async def broadcast(self, message: dict):
        """
        Broadcasts a data packet to all connected PGC dashboards.
        """
        if not self.active_connections:
            return

        message_str = json.dumps(message)
        for connection in self.active_connections:
            try:
                await connection.send_text(message_str)
            except Exception as e:
                logger.error(f"❌ [WS] Broadcast error to client: {e}")
                # We'll clean up the connection on the next disconnect event

# Singleton instance for the SIADE-V1 application
manager = ConnectionManager()
