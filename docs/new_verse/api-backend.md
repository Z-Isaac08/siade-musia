# Cahier des charges — API Backend
## Robot Guide MUSIA — Spécification complète

**Version** : 2.0  
**Date** : 2025

---

## 1. Vue d'ensemble

Le backend est composé de **deux services distincts** :

| Service | Stack | Rôle |
|---|---|---|
| **API Métier** | Express.js + Node.js | Auth, CRUD, analytics, WebSocket app |
| **ROS Bridge API** | FastAPI + Python | Pont rclpy ↔ ROS 2, SLAM lifecycle |

Les deux services cohabitent sur le même serveur, exposés sur des ports différents.

```
┌─────────────────────────────────────────────────────────┐
│  Frontend Next.js                                       │
│    ├── REST/Socket.IO  → Express :3001  (API Métier)    │
│    └── WebSocket       → rosbridge :9090 (ROS direct)   │
└─────────────────────────────────────────────────────────┘
         │
    Express :3001
         ├── PostgreSQL  (données persistantes)
         ├── Redis       (cache, sessions, état temps réel)
         └── HTTP        → FastAPI :8001  (commandes ROS)

    FastAPI :8001
         └── rclpy       → ROS 2
                              ├── /cmd_vel
                              ├── /slam/start|stop
                              └── /map_saver
```

---

## 2. Stack technique

### API Métier (Express)

| Package | Rôle |
|---|---|
| express | Framework HTTP |
| prisma + pg | ORM + PostgreSQL |
| ioredis | Client Redis |
| jsonwebtoken + bcryptjs | Auth JWT |
| socket.io | WebSocket temps réel |
| zod | Validation des entrées |
| multer | Upload fichiers (images, audio) |
| exceljs + pdfkit | Exports rapports |
| winston | Logs structurés |
| helmet + cors | Sécurité HTTP |

### ROS Bridge API (FastAPI)

| Package | Rôle |
|---|---|
| fastapi + uvicorn | Framework HTTP async |
| rclpy | Client ROS 2 Python |
| geometry_msgs, nav_msgs | Types ROS |
| python-jose | Validation JWT (auth partagée) |

---

## 3. Modèles de données (Prisma)

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String
  passwordHash String
  role         Role     @default(OPERATOR)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

enum Role { ADMIN MANAGER OPERATOR VIEWER }

model Artwork {
  id          String   @id @default(cuid())
  code        String   @unique
  title       String
  artist      String?
  year        String?
  description String?
  period      String?
  style       String?
  technique   String?
  dimensions  String?
  collection  String?
  room        String?
  floor       Int      @default(0)
  // Coordonnées en mètres, référentiel map frame ROS
  positionX   Float?
  positionY   Float?
  orientation Float?   @default(0) // radians
  imageUrl    String?
  narratives  NarrativeContent[]
  steps       TrajectoryStep[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model NarrativeContent {
  id          String          @id @default(cuid())
  artworkId   String
  artwork     Artwork         @relation(fields: [artworkId], references: [id])
  version     NarrativeVersion
  language    Language        @default(FR)
  textContent String
  audioUrl    String?
  duration    Int?            // secondes
  faqs        FAQ[]
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
}

enum NarrativeVersion { STANDARD DETAILED KIDS EXPERT }
enum Language         { FR EN ES DE }

model FAQ {
  id          String           @id @default(cuid())
  narrativeId String
  narrative   NarrativeContent @relation(fields: [narrativeId], references: [id])
  question    String
  answer      String
  order       Int              @default(0)
}

model Trajectory {
  id                String           @id @default(cuid())
  name              String
  description       String?
  theme             String?
  estimatedDuration Int              // minutes
  difficultyLevel   DifficultyLevel  @default(ALL)
  maxVisitors       Int              @default(10)
  isDefault         Boolean          @default(false)
  isActive          Boolean          @default(true)
  steps             TrajectoryStep[]
  visits            ScheduledVisit[]
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt
}

enum DifficultyLevel { KIDS ALL EXPERT }

model TrajectoryStep {
  id                 String      @id @default(cuid())
  trajectoryId       String
  trajectory         Trajectory  @relation(fields: [trajectoryId], references: [id])
  artworkId          String
  artwork            Artwork     @relation(fields: [artworkId], references: [id])
  narrativeContentId String?
  stepOrder          Int
  stopDuration       Int         // secondes
  notes              String?
}

model ScheduledVisit {
  id             String          @id @default(cuid())
  trajectoryId   String
  trajectory     Trajectory      @relation(fields: [trajectoryId], references: [id])
  scheduledDate  DateTime
  startTime      String
  recurrenceRule String?         // iCal RRULE
  status         VisitStatus     @default(PLANNED)
  createdAt      DateTime        @default(now())
}

enum VisitStatus { PLANNED IN_PROGRESS COMPLETED CANCELLED }

model MuseumMap {
  id         String   @id @default(cuid())
  name       String
  version    Int      @default(1)
  planUrl    String?  // Image PNG du plan
  slamMapUrl String?  // Dernière carte SLAM sauvegardée
  resolution Float?   // mètres/pixel (carte SLAM)
  isActive   Boolean  @default(false)
  zones      Zone[]
  createdAt  DateTime @default(now())
}

model Zone {
  id       String    @id @default(cuid())
  mapId    String
  map      MuseumMap @relation(fields: [mapId], references: [id])
  name     String
  type     ZoneType
  polygon  Json      // Array de {x, y} en coordonnées métriques ROS
  floor    Int       @default(0)
  color    String?
}

enum ZoneType { ROOM FORBIDDEN SLOW_ZONE }

model RobotActivity {
  id        String   @id @default(cuid())
  eventType String
  data      Json
  timestamp DateTime @default(now())
}

model Interaction {
  id           String   @id @default(cuid())
  questionText String
  responseText String?
  artworkId    String?
  sessionId    String?
  timestamp    DateTime @default(now())
}

model RobotConfig {
  id                String  @id @default(cuid())
  maxSpeed          Float   @default(0.3)  // m/s
  safetyDistance    Float   @default(0.5)  // m
  volume            Int     @default(80)   // %
  timeoutInactivity Int     @default(30)   // minutes
  rosbridgeUrl      String  @default("ws://localhost:9090")
  rosFastApiUrl     String  @default("http://localhost:8001")
}
```

---

## 4. API Métier — Endpoints Express

### Format des réponses

**Succès :**
```json
{ "success": true, "data": {}, "meta": { "timestamp": "", "requestId": "" } }
```

**Erreur :**
```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "", "details": [] } }
```

**Pagination :**
```json
{ "success": true, "data": [], "pagination": { "page": 1, "limit": 20, "total": 248, "totalPages": 13 } }
```

---

### 4.1 Authentification `/api/auth`

| Méthode | Route | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Connexion, retourne access + refresh token | ❌ |
| POST | `/api/auth/refresh` | Rafraîchir access token via cookie httpOnly | ❌ |
| POST | `/api/auth/logout` | Invalider refresh token | ✅ |
| POST | `/api/auth/forgot-password` | Envoi email réinitialisation | ❌ |
| POST | `/api/auth/reset-password` | Appliquer nouveau mot de passe | ❌ |

**Login — réponse :**
```json
{
  "data": {
    "user": { "id": "", "email": "", "name": "", "role": "admin" },
    "accessToken": "eyJ..."
  }
}
```
Le refresh token est défini en **httpOnly cookie** (pas dans le body).

---

### 4.2 Œuvres `/api/artworks`

| Méthode | Route | Description | Rôle min. |
|---|---|---|---|
| GET | `/api/artworks` | Liste paginée + filtres | VIEWER |
| GET | `/api/artworks/:id` | Détail complet + narratifs | VIEWER |
| POST | `/api/artworks` | Créer une œuvre | MANAGER |
| PUT | `/api/artworks/:id` | Modifier une œuvre | MANAGER |
| DELETE | `/api/artworks/:id` | Supprimer | ADMIN |
| POST | `/api/artworks/:id/image` | Upload image (multipart) | MANAGER |
| GET | `/api/artworks/:id/narratives` | Narratifs de l'œuvre | VIEWER |
| POST | `/api/artworks/:id/narratives` | Créer un narratif | MANAGER |
| PUT | `/api/narratives/:id` | Modifier narratif | MANAGER |
| DELETE | `/api/narratives/:id` | Supprimer narratif | MANAGER |
| POST | `/api/narratives/:id/audio` | Upload audio MP3 (multipart) | MANAGER |
| GET | `/api/narratives/:id/faqs` | FAQs d'un narratif | VIEWER |
| POST | `/api/narratives/:id/faqs` | Créer FAQ | MANAGER |
| PUT | `/api/faqs/:id` | Modifier FAQ | MANAGER |
| DELETE | `/api/faqs/:id` | Supprimer FAQ | MANAGER |

**Query params GET /api/artworks :**
```
?page=1&limit=20&search=joconde&collection=permanent
&period=renaissance&room=salle-6&floor=1&sort=title&order=asc
```

---

### 4.3 Trajets `/api/trajectories`

| Méthode | Route | Description | Rôle min. |
|---|---|---|---|
| GET | `/api/trajectories` | Liste | VIEWER |
| GET | `/api/trajectories/:id` | Détail + étapes | VIEWER |
| POST | `/api/trajectories` | Créer | MANAGER |
| PUT | `/api/trajectories/:id` | Modifier | MANAGER |
| DELETE | `/api/trajectories/:id` | Supprimer | ADMIN |
| POST | `/api/trajectories/:id/duplicate` | Dupliquer | MANAGER |
| POST | `/api/trajectories/:id/validate` | Valider (cohérence des étapes) | MANAGER |
| PUT | `/api/trajectories/:id/default` | Définir comme trajet par défaut | ADMIN |

---

### 4.4 Programmation `/api/schedule`

| Méthode | Route | Description | Rôle min. |
|---|---|---|---|
| GET | `/api/schedule` | Liste visites (`?from=&to=`) | OPERATOR |
| GET | `/api/schedule/:id` | Détail visite | OPERATOR |
| POST | `/api/schedule` | Créer visite planifiée | MANAGER |
| PUT | `/api/schedule/:id` | Modifier | MANAGER |
| DELETE | `/api/schedule/:id` | Annuler | MANAGER |
| GET | `/api/schedule/conflicts` | Vérifier conflits sur créneau | MANAGER |

---

### 4.5 Cartographie `/api/maps`

| Méthode | Route | Description | Rôle min. |
|---|---|---|---|
| GET | `/api/maps` | Liste des versions de carte | VIEWER |
| GET | `/api/maps/active` | Carte active | VIEWER |
| POST | `/api/maps` | Créer une version | ADMIN |
| POST | `/api/maps/:id/plan` | Upload plan musée PNG | ADMIN |
| POST | `/api/maps/:id/activate` | Activer cette version | ADMIN |
| GET | `/api/maps/:id/zones` | Zones de la carte | VIEWER |
| POST | `/api/maps/:id/zones` | Créer une zone | MANAGER |
| PUT | `/api/zones/:id` | Modifier zone | MANAGER |
| DELETE | `/api/zones/:id` | Supprimer zone | MANAGER |

---

### 4.6 Analytiques `/api/analytics`

| Méthode | Route | Description | Rôle min. |
|---|---|---|---|
| GET | `/api/analytics/dashboard` | KPIs dashboard (aujourd'hui + 7j) | VIEWER |
| GET | `/api/analytics/visits` | Historique visites avec filtres | MANAGER |
| GET | `/api/analytics/artworks/top` | Œuvres les plus visitées | MANAGER |
| GET | `/api/analytics/interactions/top` | Questions les plus fréquentes | MANAGER |
| GET | `/api/analytics/trajectories/top` | Trajets les plus utilisés | MANAGER |
| GET | `/api/analytics/export` | Export CSV/PDF/Excel | MANAGER |

**Query params communs :** `?from=2025-01-01&to=2025-01-31&format=csv`

---

### 4.7 Paramètres `/api/settings`

| Méthode | Route | Description | Rôle min. |
|---|---|---|---|
| GET | `/api/settings/users` | Liste utilisateurs | ADMIN |
| POST | `/api/settings/users` | Créer utilisateur | ADMIN |
| PUT | `/api/settings/users/:id` | Modifier utilisateur / rôle | ADMIN |
| DELETE | `/api/settings/users/:id` | Supprimer | ADMIN |
| GET | `/api/settings/robot-config` | Config robot | OPERATOR |
| PUT | `/api/settings/robot-config` | Modifier config | ADMIN |
| GET | `/api/settings/notifications` | Préférences notifications | OPERATOR |
| PUT | `/api/settings/notifications` | Modifier préférences | OPERATOR |

---

## 5. ROS Bridge API — Endpoints FastAPI

Ce service tourne **sur le robot ou sur le serveur local**, il intègre un nœud `rclpy` et expose une API HTTP simple appelée par Express.

### 5.1 Contrôle mouvement

| Méthode | Route | Description |
|---|---|---|
| POST | `/robot/move` | Publier sur `/cmd_vel` |
| POST | `/robot/stop` | Publier Twist zéro sur `/cmd_vel` |
| GET | `/robot/status` | Lire `/odom`, `/battery`, `/imu` |

**POST /robot/move — body :**
```json
{ "linear_x": 0.2, "angular_z": 0.0 }
```

---

### 5.2 SLAM Lifecycle

| Méthode | Route | Description |
|---|---|---|
| POST | `/slam/start` | Lancer `slam_toolbox online_async_launch.py` |
| POST | `/slam/stop` | Arrêter le processus slam_toolbox |
| POST | `/slam/save` | `map_saver_cli -f ~/maps/[timestamp]` |
| GET | `/slam/status` | Statut du processus (running/stopped) |
| GET | `/slam/maps` | Liste des cartes sauvegardées |

**POST /slam/save — réponse :**
```json
{
  "success": true,
  "data": {
    "mapName": "map_2025-06-01_143022",
    "path": "/home/pi/musia_ws/maps/map_2025-06-01_143022",
    "files": ["map_2025-06-01_143022.pgm", "map_2025-06-01_143022.yaml"]
  }
}
```

---

### 5.3 Topics ROS (lecture)

| Méthode | Route | Description |
|---|---|---|
| GET | `/topics/status` | Liste topics actifs + Hz estimé |
| GET | `/topics/odom` | Dernière valeur `/odom` |
| GET | `/topics/battery` | Dernière valeur `/battery` |
| GET | `/topics/scan/latest` | Dernière valeur `/scan` (snapshot) |

---

### 5.4 Implémentation FastAPI

```python
# main.py
import rclpy, threading, subprocess, os
from rclpy.node import Node
from geometry_msgs.msg import Twist
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()
rclpy.init()
node = Node('musia_fastapi_bridge')

cmd_pub = node.create_publisher(Twist, '/cmd_vel', 10)
threading.Thread(target=rclpy.spin, args=(node,), daemon=True).start()

slam_process = None
last_odom = {}
last_battery = 0.0

# Abonnements ROS
node.create_subscription(Odometry, '/odom',
    lambda msg: last_odom.update({...}), 10)
node.create_subscription(Float32, '/battery',
    lambda msg: globals().__setitem__('last_battery', msg.data), 10)

class MoveCommand(BaseModel):
    linear_x: float = 0.0
    angular_z: float = 0.0

@app.post("/robot/move")
def move(cmd: MoveCommand):
    msg = Twist()
    msg.linear.x = max(-0.5, min(0.5, cmd.linear_x))  # clamp sécurité
    msg.angular.z = max(-1.0, min(1.0, cmd.angular_z))
    cmd_pub.publish(msg)
    return {"success": True}

@app.post("/robot/stop")
def stop():
    cmd_pub.publish(Twist())
    return {"success": True}

@app.post("/slam/start")
def start_slam():
    global slam_process
    if slam_process and slam_process.poll() is None:
        raise HTTPException(400, "SLAM already running")
    slam_process = subprocess.Popen([
        "ros2", "launch", "slam_toolbox", "online_async_launch.py"
    ], env={**os.environ})
    return {"success": True, "status": "started"}

@app.post("/slam/stop")
def stop_slam():
    global slam_process
    if slam_process:
        slam_process.terminate()
    return {"success": True, "status": "stopped"}

@app.post("/slam/save")
def save_map():
    from datetime import datetime
    name = f"map_{datetime.now().strftime('%Y-%m-%d_%H%M%S')}"
    path = f"/home/pi/musia_ws/maps/{name}"
    result = subprocess.run(
        ["ros2", "run", "nav2_map_server", "map_saver_cli", "-f", path],
        capture_output=True, timeout=15
    )
    if result.returncode != 0:
        raise HTTPException(500, result.stderr.decode())
    return {"success": True, "data": {"mapName": name, "path": path}}
```

---

## 6. WebSocket Events (Socket.IO — Express)

### Émis par le serveur → clients

```typescript
// État robot (relayé depuis FastAPI qui lit /odom)
io.to("dashboard").emit("robot:status", {
  status: "active" | "idle" | "error",
  battery: 82,         // % depuis /battery ROS
  currentTrajectory: "Renaissance Italienne",
  visitorsCount: 8,
  timestamp: Date.now()
});

io.to("dashboard").emit("robot:position", {
  x: 2.45,    // mètres, map frame ROS
  y: 1.12,
  yaw: 1.57,  // radians
  timestamp: Date.now()
});

// Nouvelle interaction NLP
io.to("dashboard").emit("interaction:new", {
  id: "cuid",
  questionText: "Qui a peint cette œuvre ?",
  artworkId: "cuid",
  timestamp: Date.now()
});

// Alertes
io.to("dashboard").emit("alert:battery", {
  level: 18,
  message: "Batterie faible — recharge recommandée",
  severity: "warning" | "critical"
});

io.to("dashboard").emit("alert:robot", {
  code: "OBSTACLE_DETECTED" | "ROS_DISCONNECTED" | "SLAM_FAILED",
  message: "...",
  severity: "warning" | "critical"
});

// SLAM
io.to("dashboard").emit("slam:status", {
  running: true,
  mapCells: 12400,
  resolution: 0.05
});
```

### Reçus du client → serveur

```typescript
socket.on("subscribe:dashboard", () => socket.join("dashboard"));
socket.on("subscribe:robot",     () => socket.join("robot"));

// Commande robot (relayée vers FastAPI)
socket.on("robot:command", (data: {
  type: "move" | "stop",
  linear_x?: number,
  angular_z?: number
}) => {
  // Valider rôle OPERATOR minimum
  // Appeler FastAPI /robot/move ou /robot/stop
});
```

---

## 7. Middlewares

### Auth JWT
```typescript
export const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await prisma.user.findUnique({ where: { id: payload.sub } });
  next();
};

export const authorize = (...roles: Role[]) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ success: false, error: { code: "FORBIDDEN" } });
  next();
};
```

### Validation Zod
```typescript
export const validate = (schema: ZodSchema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success)
    return res.status(400).json({ success: false, error: {
      code: "VALIDATION_ERROR", details: result.error.errors
    }});
  req.body = result.data;
  next();
};
```

---

## 8. RBAC — Matrice des permissions

| Ressource | VIEWER | OPERATOR | MANAGER | ADMIN |
|---|---|---|---|---|
| Dashboard (lecture) | ✅ | ✅ | ✅ | ✅ |
| Téléopération robot | ❌ | ✅ | ✅ | ✅ |
| Session SLAM | ❌ | ✅ | ✅ | ✅ |
| CRUD œuvres | ❌ | ❌ | ✅ | ✅ |
| CRUD trajets | ❌ | ❌ | ✅ | ✅ |
| Programmation visites | ❌ | ❌ | ✅ | ✅ |
| Rapports & exports | ❌ | ❌ | ✅ | ✅ |
| Gestion utilisateurs | ❌ | ❌ | ❌ | ✅ |
| Config robot | ❌ | ❌ | ❌ | ✅ |
| Gestion cartes | ❌ | ❌ | ❌ | ✅ |

---

## 9. Sécurité

- Access token JWT : 15 min, en mémoire côté client
- Refresh token : 7 jours, httpOnly cookie, stocké hashé en base
- Rate limiting : 100 req/min par IP, 1000 req/h par utilisateur
- Helmet (headers sécurité HTTP)
- CORS : origines whitelist uniquement
- Upload : vérification MIME type + taille max (images 5MB, audio 50MB)
- Validation Zod sur toutes les entrées
- Sanitisation XSS (DOMPurify côté client, strip-tags côté serveur)
- FastAPI : accepte uniquement les requêtes de l'IP Express (pas exposé publiquement)
- Clamping vitesse côté FastAPI : max 0.5 m/s, non overridable par le client

---

## 10. Variables d'environnement

```env
# Express
DATABASE_URL=postgresql://user:pass@localhost:5432/musia
REDIS_URL=redis://localhost:6379
JWT_SECRET=...
JWT_REFRESH_SECRET=...
PORT=3001
CORS_ORIGIN=http://localhost:3000

# Upload
UPLOAD_DIR=/var/musia/uploads
MAX_IMAGE_SIZE=5242880
MAX_AUDIO_SIZE=52428800

# FastAPI bridge
ROS_FASTAPI_URL=http://localhost:8001
ROS_FASTAPI_SECRET=...  # clé partagée

# FastAPI
ROS_DOMAIN_ID=0
MAPS_DIR=/home/pi/musia_ws/maps
```

---

## 11. Structure des dossiers

```
backend/
  src/
    routes/
      auth.routes.ts
      artworks.routes.ts
      narratives.routes.ts
      trajectories.routes.ts
      schedule.routes.ts
      maps.routes.ts
      analytics.routes.ts
      settings.routes.ts
    services/
      auth.service.ts
      artwork.service.ts
      narrative.service.ts
      trajectory.service.ts
      schedule.service.ts
      map.service.ts
      analytics.service.ts
      robot.service.ts        ← appelle FastAPI
      user.service.ts
    middlewares/
      auth.middleware.ts
      validate.middleware.ts
      error.middleware.ts
    websocket/
      events.ts               ← définition Socket.IO
      robot-relay.ts          ← polling FastAPI → emit Socket.IO
    config/
      database.ts
      redis.ts
      server.ts
    app.ts
  prisma/
    schema.prisma
    migrations/
  tests/

ros-bridge/                   ← Service FastAPI séparé
  main.py
  routers/
    robot.py
    slam.py
    topics.py
  ros_node.py
  requirements.txt
```
