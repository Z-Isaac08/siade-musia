import serial
import threading
import logging

logger = logging.getLogger(__name__)

class ArduinoController:
    def __init__(self, port="/dev/ttyACM0", baudrate=115200):
        self.port      = port
        self.baudrate  = baudrate
        self.ser       = None
        self.distance  = -1
        self.servo_angle = 90
        self.connected = False
        self._lock     = threading.Lock()
        self._connect()
        threading.Thread(target=self._read_loop, daemon=True).start()

    def _connect(self):
        try:
            self.ser = serial.Serial(self.port, self.baudrate, timeout=1)
            self.connected = True
            logger.info(f"Arduino connecte sur {self.port}")
        except Exception as e:
            logger.warning(f"Arduino non disponible : {e}")
            self.connected = False

    def _read_loop(self):
        while True:
            if not self.connected:
                continue
            try:
                line = self.ser.readline().decode("utf-8", errors="ignore").strip()
                if not line:
                    continue
                if line.startswith("DIST:"):
                    self.distance = int(line.split(":")[1])
                elif line.startswith("SERVO:"):
                    self.servo_angle = int(line.split(":")[1])
                else:
                    logger.info(f"Arduino: {line}")
            except Exception as e:
                logger.error(f"Erreur lecture : {e}")
                self.connected = False

    def send_cmd(self, cmd: str):
        if not cmd.endswith("\n"):
            cmd += "\n"
        if self.connected:
            with self._lock:
                try:
                    self.ser.write(cmd.encode())
                except Exception as e:
                    logger.error(f"Erreur envoi : {e}")
                    self.connected = False

    def send_motor(self, left: int, right: int):
        left  = max(-255, min(255, left))
        right = max(-255, min(255, right))
        self.send_cmd(f"MOTOR:{left}:{right}")

    def stop(self):
        self.send_motor(0, 0)

    def get_status(self):
        return {
            "connected":   self.connected,
            "distance":    self.distance,
            "servo_angle": self.servo_angle,
            "port":        self.port,
        }