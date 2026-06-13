# 🤖 Server - ROS Bridge & Robot Control API

**Bridge FastAPI pour ROS 2** - Passerelle de communication entre le dashboard frontend et les robots ROS.

## 📋 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture technique](#architecture-technique)
3. [Installation](#installation)
4. [Configuration](#configuration)
5. [Structure des fichiers](#structure-des-fichiers)
6. [API Endpoints](#api-endpoints)
7. [Intégration ROS](#intégration-ros)
8. [Développement](#développement)
9. [Déploiement](#déploiement)

---

## Vue d'ensemble

Le **Server MUSIA** est un **ROS Bridge FastAPI** qui sert d'interface entre le dashboard frontend et la flotte de robots ROS 2.

### Responsabilités principales

🤖 **Contrôle robot** : Commandes de mouvement (Twist) via `/robot/move`
🗺️ **SLAM & Cartographie** : Démarrage/arrêt, sauvegarde de cartes
📊 **Telémétrie** : Lecteur odométrie, batterie, senseurs
🔌 **Bridge ROS 2** : Publie/souscrit aux topics ROS
📡 **Résilience** : Mode dégradé si ROS n'est pas disponible

### Stack Technologique

```
FastAPI (Web Framework)
  ├── Uvicorn (ASGI Server)
  ├── Pydantic (Data Validation)
  ├── Python 3.10+
  ├── rclpy (ROS 2 Client Library)
  ├── geometry_msgs (ROS Message Types)
  └── python-multipart (File Upload Support)
```

---

## Architecture technique

### Architecture générale

```
┌──────────────────────────────────┐
│      Frontend Dashboard          │
│        (React, Vite)             │
└────────────────┬─────────────────┘
                 │
        HTTP + REST / WebSocket
                 │
┌────────────────▼─────────────────┐
│    FastAPI Server (Port 8001)    │
│                                  │
│  Routes:                        │
│  ├── /robot/move               │
│  ├── /robot/stop               │
│  ├── /slam/start               │
│  ├── /slam/stop                │
│  ├── /slam/save                │
│  └── /docs (Swagger)           │
└────────────────┬─────────────────┘
                 │
          ROS 2 Node (rclpy)
                 │
        ┌────────┴──────────┐
        │                   │
    ┌───▼────┐          ┌──▼───┐
    │ Robots │          │ SLAM │
    │ Topics │          │Tools │
    └────────┘          └──────┘
```

### Flux de communication

1. **Frontend** envoie une requête POST au serveur
2. **Server** valide la requête Pydantic
3. **rclpy** publie/souscrit aux topics ROS
4. **Robot** reçoit et exécute la commande
5. **Server** retourne le statut (succès/erreur)
6. **Frontend** met à jour l'interface

---

## Installation

### Prérequis

- Python 3.10+
- pip ou conda
- ROS 2 (Humble ou ultérieur) - **Optionnel** (mode dégradé supporté)

### Étapes d'installation

#### 1. Accédez au dossier server

```bash
cd server
```

#### 2. Créez un environnement virtuel Python

**Windows (PowerShell)** :

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS/Linux** :

```bash
python3 -m venv venv
source venv/bin/activate
```

#### 3. Installez les dépendances

```bash
pip install -r requirements.txt
```

Si ROS n'est pas installé, les imports fallback gracieusement :

```
rclpy==NOT_INSTALLED (OK - utilise mode dégradé)
geometry-msgs==NOT_INSTALLED (OK - utilise mode dégradé)
```

#### 4. Créez le fichier `.env`

```env
# Configuration Server
HOST=0.0.0.0
PORT=8001
ENVIRONMENT=development

# ROS Configuration (optionnel)
# ROS_DOMAIN_ID=0

# Chemin des cartes
MAPS_DIRECTORY=./maps
```

#### 5. Créez le dossier maps

```bash
mkdir -p maps
```

#### 6. Démarrez le serveur

```bash
python main.py
```

Vous devriez voir :

```
INFO:     Uvicorn running on http://0.0.0.0:8001
```

### Vérification

Ouvrez dans un navigateur : `http://localhost:8001/docs`

Vous devriez voir l'interface interactive **Swagger UI** avec tous les endpoints.

---

## Configuration

### Variables d'environnement (.env)

| Variable         | Type     | Défaut        | Description                         |
| ---------------- | -------- | ------------- | ----------------------------------- |
| `HOST`           | `string` | `0.0.0.0`     | Interface d'écoute                  |
| `PORT`           | `int`    | `8001`        | Port du serveur                     |
| `ENVIRONMENT`    | `string` | `development` | Mode (development/production)       |
| `ROS_DOMAIN_ID`  | `int`    | `0`           | Domaine ROS pour isolation réseau   |
| `MAPS_DIRECTORY` | `string` | `./maps`      | Répertoire de sauvegarde des cartes |

### Configuration ROS (optionnel)

Si ROS 2 est installé, configurez le domaine d'isolation réseau :

```bash
export ROS_DOMAIN_ID=0  # macOS/Linux
set ROS_DOMAIN_ID=0     # Windows
```

### Configuration SLAM Toolbox

Pour utiliser SLAM Toolbox avec le bridge :

```bash
# Assurez-vous que slam_toolbox est installé
sudo apt install ros-humble-slam-toolbox  # Ubuntu/Debian
```

---

## Structure des fichiers

```
server/
├── main.py                    # Point d'entrée FastAPI
├── requirements.txt           # Dépendances Python
├── .env                       # Variables d'environnement
├── .gitignore                 # Fichiers à ignorer
├── maps/                      # Dossier de sauvegarde des cartes
│   └── map_2026-06-13_*.pgm (généré)
└── venv/                      # Environnement virtuel (git-ignored)
```

### main.py - Structure

```python
# Imports
import subprocess, os, threading, rclpy

# Configuration FastAPI
app = FastAPI()
app.add_middleware(CORSMiddleware)

# Variables globales
node = None        # Nœud ROS
cmd_pub = None    # Publisher pour Twist
slam_process = None

# Models Pydantic
class MoveCommand(BaseModel):
    linear_x: float = 0.0
    angular_z: float = 0.0

# Event handlers
@app.on_event("startup")
@app.on_event("shutdown")

# Routes
@app.post("/robot/move")
@app.post("/robot/stop")
@app.post("/slam/start")
@app.post("/slam/stop")
@app.post("/slam/save")

# Entry point
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
```

---

## API Endpoints

### Health Check

```http
GET /
```

**Response** :

```json
{
  "message": "Welcome to MUSIA ROS Bridge API"
}
```

### Documentation Interactive

```
GET /docs   -> Swagger UI
GET /redoc  -> ReDoc
```

---

### Robot Control

#### Move Robot

Envoie une commande Twist au robot :

```http
POST /robot/move
Content-Type: application/json

{
  "linear_x": 0.5,      # Vitesse linéaire en m/s [-0.5, 0.5]
  "angular_z": 0.2      # Vitesse angulaire en rad/s [-1.0, 1.0]
}
```

**Response (200 OK)** :

```json
{
  "success": true
}
```

**Response (503 - ROS indisponible)** :

```json
{
  "success": false,
  "error": "ROS not available"
}
```

**Sécurité** :

- `linear_x` est clampé à `[-0.5, 0.5]` pour la sécurité
- `angular_z` est clampé à `[-1.0, 1.0]`

#### Stop Robot

Arrête le robot immédiatement :

```http
POST /robot/stop
```

**Response** :

```json
{
  "success": true
}
```

---

### SLAM & Cartographie

#### Démarrer SLAM

Lance le processus SLAM Toolbox :

```http
POST /slam/start
```

**Response (200 OK)** :

```json
{
  "success": true,
  "status": "started"
}
```

**Response (400 Bad Request)** :

```json
{
  "detail": "SLAM already running"
}
```

**Response (500 Error)** :

```json
{
  "detail": "ros2 command not found on this machine"
}
```

#### Arrêter SLAM

Termine le processus SLAM :

```http
POST /slam/stop
```

**Response** :

```json
{
  "success": true,
  "status": "stopped"
}
```

#### Sauvegarder la carte

Sauvegarde la carte générée par SLAM :

```http
POST /slam/save
```

**Response (200 OK)** :

```json
{
  "success": true,
  "data": {
    "mapName": "map_2026-06-13_143022",
    "path": "./maps/map_2026-06-13_143022"
  }
}
```

**Response (500 Error)** :

```json
{
  "detail": "ros2 command not found or timeout exceeded"
}
```

**Détails** :

- La carte est sauvegardée sous `./maps/map_YYYY-MM-DD_HHMMSS`
- Format : `.pgm` (image) + `.yaml` (métadonnées)
- Timeout : 15 secondes

---

## Intégration ROS

### Modèle de communication

Le bridge utilise **rclpy** pour communiquer avec ROS 2 :

```python
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist

# Initialisation
rclpy.init()
node = Node('musia_fastapi_bridge')

# Publisher pour commandes de mouvement
cmd_pub = node.create_publisher(Twist, '/cmd_vel', 10)

# Thread de spin (non-bloquant)
threading.Thread(target=rclpy.spin, args=(node,), daemon=True).start()

# Publie une commande
msg = Twist()
msg.linear.x = 0.5   # m/s
msg.angular.z = 0.1  # rad/s
cmd_pub.publish(msg)
```

### Topics ROS utilisés

| Topic            | Type            | Direction | Utilisation            |
| ---------------- | --------------- | --------- | ---------------------- |
| `/cmd_vel`       | `Twist`         | OUT       | Commandes de mouvement |
| `/odom`          | `Odometry`      | IN        | Odométrie robot        |
| `/battery_state` | Custom          | IN        | État batterie          |
| `/map`           | `OccupancyGrid` | IN        | Carte SLAM             |

### Ajouter un nouveau topic

```python
# Publisher
sensor_pub = node.create_publisher(Float32, '/sensor_reading', 10)

# Subscriber
def sensor_callback(msg):
    print(f"Sensor reading: {msg.data}")

sensor_sub = node.create_subscription(Float32, '/sensor_reading', sensor_callback, 10)

# Endpoint pour exposer la donnée
@app.get("/robot/sensor")
def get_sensor():
    # Lire la dernière valeur du subscriber
    return {"sensor_value": 42.5}
```

---

## Développement

### Scripts de démarrage

**Mode développement** (recharge automatique) :

```bash
# Installer watchdog pour auto-reload
pip install watchdog

# Avec auto-reload
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

**Mode production** :

```bash
python main.py
# Équivalent à: uvicorn main:app --host 0.0.0.0 --port 8001
```

### Tester les endpoints

#### Avec curl

```bash
# Health check
curl http://localhost:8001/

# Move robot
curl -X POST http://localhost:8001/robot/move \
  -H "Content-Type: application/json" \
  -d '{"linear_x": 0.3, "angular_z": 0.1}'

# Stop robot
curl -X POST http://localhost:8001/robot/stop

# Start SLAM
curl -X POST http://localhost:8001/slam/start

# Stop SLAM
curl -X POST http://localhost:8001/slam/stop

# Save map
curl -X POST http://localhost:8001/slam/save
```

#### Avec Postman/Insomnia

1. Ouvrez Postman
2. Créez une nouvelle requête POST
3. URL : `http://localhost:8001/robot/move`
4. Headers : `Content-Type: application/json`
5. Body :

```json
{
  "linear_x": 0.5,
  "angular_z": 0.2
}
```

6. Cliquez "Send"

#### Swagger UI (Recommandé)

Ouvrez : `http://localhost:8001/docs`

Vous pouvez tester directement depuis l'interface avec les boutons "Try it out".

### Logging & Debug

#### Activer les logs détaillés

```python
import logging

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

logger.debug("Message de debug")
logger.info("Information")
logger.warning("Attention")
logger.error("Erreur")
```

#### Afficher les commandes ROS publiées

```bash
# Lister les topics ROS
ros2 topic list

# Écouter un topic
ros2 topic echo /cmd_vel

# Afficher les infos du topic
ros2 topic info /cmd_vel
```

---

## Déploiement

### Docker

```dockerfile
FROM python:3.10-slim

WORKDIR /app

# Installez les dépendances système
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copiez les dépendances Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiez le code
COPY . .

# Créez le dossier maps
RUN mkdir -p maps

EXPOSE 8001

CMD ["python", "main.py"]
```

**Build & Run** :

```bash
docker build -t musia-server .
docker run -p 8001:8001 musia-server
```

### Docker Compose

```yaml
version: '3.8'

services:
  server:
    build: ./server
    ports:
      - '8001:8001'
    environment:
      - HOST=0.0.0.0
      - PORT=8001
      - ENVIRONMENT=production
    volumes:
      - ./server/maps:/app/maps
```

### Déploiement sur serveur

**Option 1 : systemd (Ubuntu/Debian)**

```ini
# /etc/systemd/system/musia-server.service
[Unit]
Description=MUSIA ROS Bridge Server
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/musia/server
Environment="PATH=/home/ubuntu/musia/server/venv/bin"
ExecStart=/home/ubuntu/musia/server/venv/bin/python main.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Activation :

```bash
sudo systemctl enable musia-server
sudo systemctl start musia-server
sudo systemctl status musia-server
```

**Option 2 : Gunicorn + Nginx** (Production)

```bash
# Installez gunicorn
pip install gunicorn

# Démarrez le serveur
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app --bind 0.0.0.0:8001
```

Configuration Nginx reverse proxy :

```nginx
server {
    listen 80;
    server_name ros-bridge.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

### Variables d'environnement en production

```env
ENVIRONMENT=production
HOST=0.0.0.0
PORT=8001
ROS_DOMAIN_ID=0
MAPS_DIRECTORY=/var/musia/maps
```

---

## Dépannage

### ❌ rclpy import error

**Symptôme** : `ModuleNotFoundError: No module named 'rclpy'`

**Solution** :

```bash
# Le serveur fonctionne en mode dégradé (sans ROS)
# Les endpoints ROS retourneront une erreur explicite

# Si vous avez ROS installé:
pip install rclpy
```

### ❌ Port 8001 déjà en utilisation

**Solution** :

```bash
# Trouvez le processus
lsof -i :8001

# Terminez-le
kill -9 <PID>

# Ou changez le port dans main.py
# PORT = 8002
```

### ❌ SLAM command not found

**Symptôme** : `FileNotFoundError: [Errno 2] No such file or directory: 'ros2'`

**Solution** :

```bash
# Installez SLAM Toolbox
sudo apt install ros-humble-slam-toolbox

# Ou vérifiez l'installation ROS
which ros2
source /opt/ros/humble/setup.bash
```

### ❌ Maps directory error

**Symptôme** : `FileNotFoundError: [Errno 2] No such file or directory: './maps'`

**Solution** :

```bash
mkdir -p maps
chmod 755 maps
```

---

## Ressources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [ROS 2 Documentation](https://docs.ros.org/en/humble/)
- [rclpy API](https://docs.ros.org/en/humble/p/rclpy/generated/rclpy.html)
- [Uvicorn Documentation](https://www.uvicorn.org/)
- [Pydantic Documentation](https://docs.pydantic.dev/)

---

**Dernière mise à jour** : 2026-06-13
**Version** : 1.0.0-MVP
