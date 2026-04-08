import logging
from typing import Optional
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from server.core.websocket import manager

logger = logging.getLogger(__name__)

router = APIRouter()

@router.websocket("/ws/{client_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    client_id: str,
    token: Optional[str] = Query(None) # SIADE-V1: Token can be passed in URL
):
    """
    PGC Real-time Hub
    Handles continuous connections from dashboards.
    """
    await manager.connect(websocket)
    
    try:
        # 🤝 Welcome Message
        await manager.send_personal_message(
            {
                "type": "SYSTEM_WELCOME",
                "message": f"Connecté au Hub PGC // Client: {client_id}",
                "version": "V1.0-WSS"
            },
            websocket
        )
        
        while True:
            # 📟 Wait for messages (optional, PGC is mostly push-based)
            data = await websocket.receive_text()
            logger.info(f"🛰️ [WS] Received from {client_id}: {data}")

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        logger.info(f"🛰️ [WS] Connection closed by {client_id}.")
    except Exception as e:
        logger.error(f"❌ [WS] Unexpected error in socket {client_id}: {e}")
        manager.disconnect(websocket)
