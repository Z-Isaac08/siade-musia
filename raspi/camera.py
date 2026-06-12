import io
import threading
import logging

logger = logging.getLogger(__name__)

try:
    from picamera2 import Picamera2
    from picamera2.encoders import MJPEGEncoder
    from picamera2.outputs import FileOutput
    CAMERA_AVAILABLE = True
except ImportError:
    CAMERA_AVAILABLE = False
    logger.warning("picamera2 non disponible")

class StreamingOutput(io.BufferedIOBase):
    def __init__(self):
        self.frame = None
        self.condition = threading.Condition()

    def write(self, buf):
        with self.condition:
            self.frame = buf
            self.condition.notify_all()

class CameraStream:
    def __init__(self, width=640, height=480, fps=60):
        self.width = width
        self.height = height
        self.fps = fps
        self.output = StreamingOutput()
        self.camera = None
        self.running = False
        self._start()

    def _start(self):
        if not CAMERA_AVAILABLE:
            logger.warning("Caméra non disponible")
            return
        try:
            self.camera = Picamera2()
            config = self.camera.create_video_configuration(
                main={"size": (self.width, self.height), "format": "RGB888"},
                controls={"FrameRate": self.fps}
            )
            self.camera.configure(config)
            self.camera.start_recording(MJPEGEncoder(), FileOutput(self.output))
            self.running = True
            logger.info(f"Caméra démarrée {self.width}x{self.height}@{self.fps}fps")
        except Exception as e:
            logger.error(f"Erreur caméra : {e}")

    def get_frame(self):
        if not self.running:
            return None
        with self.output.condition:
            self.output.condition.wait(timeout=2.0)
            return self.output.frame

    def stop(self):
        if self.camera and self.running:
            self.camera.stop_recording()
            self.camera.close()
            self.running = False