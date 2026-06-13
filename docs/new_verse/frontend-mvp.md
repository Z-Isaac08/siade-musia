# Cahier des charges — Frontend (MVP Démo)
## Robot Guide MUSIA

**Version** : MVP 1.0  
**Stack** : Next.js 14 (App Router) + TailwindCSS + TypeScript  
**Date** : 2025

---

## 1. Stack technique — allégée

| Élément | Choix MVP | Retiré vs v2 |
|---|---|---|
| Framework | Next.js 14 App Router | — |
| Langage | TypeScript | — |
| Style | TailwindCSS | — |
| État global | Zustand | — |
| HTTP client | Axios + TanStack Query | — |
| WebSocket ROS | roslibjs | — |
| WebSocket App | socket.io-client | — |
| Carte musée | Canvas HTML5 | ~~Leaflet~~ (dépendance en moins) |
| Carte SLAM | Canvas HTML5 | — |
| Graphiques | ~~Recharts~~ | Supprimé (pas de graphique 7j en MVP) |
| Formulaires | React Hook Form + Zod | — |
| Drag & Drop | dnd-kit | — |
| Icônes | Lucide React | — |

**Installation :**
```bash
npx create-next-app@latest musia-admin --typescript --tailwind --app
cd musia-admin
npm install axios @tanstack/react-query zustand
npm install roslib socket.io-client
npm install react-hook-form zod @hookform/resolvers
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install lucide-react
```

---

## 2. Pages MVP

```
/login              → Connexion
/dashboard          → Vue d'ensemble (page d'accueil)
/artworks           → Liste des œuvres
/artworks/new       → Formulaire ajout
/artworks/[id]/edit → Formulaire édition
/trajectories       → Liste des trajets
/trajectories/new   → Éditeur
/trajectories/[id]  → Éditeur (édition)
/robot              → Contrôle & téléopération
/robot/slam         → Session cartographie
/settings           → Configuration
```

---

## 3. Layout principal

```
┌─────────────────────────────────────────┐
│ HEADER : Logo MUSIA | [Robot ●] | Admin ▼ [Déconnexion] │
├──────────┬──────────────────────────────┤
│ SIDEBAR  │  CONTENU                     │
│          │                              │
│ Dashboard│                              │
│ Œuvres   │                              │
│ Trajets  │                              │
│ ─────    │                              │
│ Robot    │                              │
│ SLAM     │                              │
│ ─────    │                              │
│ Paramètres                              │
└──────────┴──────────────────────────────┘
```

- Header : indicateur rosbridge (point vert/rouge) + nom utilisateur
- Sidebar : fixe sur desktop, drawer sur mobile
- Contenu : zone scrollable

---

## 4. Pages en détail

### 4.1 Login (`/login`)

- Centré, carte blanche sur fond neutre
- Logo MUSIA
- Champ email + mot de passe
- Bouton "Se connecter"
- Message d'erreur inline si échec
- Redirect `/dashboard` si déjà connecté

```typescript
// Logique auth simple
const login = async (email, password) => {
  const { data } = await axios.post('/api/auth/login', { email, password });
  // Stocker accessToken en mémoire (Zustand)
  // Redirect dashboard
};
```

---

### 4.2 Dashboard (`/dashboard`)

**Grille 2×2 + bandeau bas :**

```
┌─────────────────┬─────────────────┐
│  Statut Robot   │  Plan + Position│
│  (Socket.IO)    │  (Canvas/odom)  │
├────┬────┬───────┴─────────────────┤
│Vis.│Inter│Œuvres│Trajets          │
├────┴────┴───────┴─────────────────┤
│  Interactions récentes            │
└───────────────────────────────────┘
```

**Widget Statut Robot :**
```typescript
// RosbridgeProvider : connexion rosbridge globale
// S'abonne à /battery
const { connected, battery } = useRosbridge();

// Socket.IO pour robot:status
const { status } = useRobotSocket();
```

**Widget Canvas position :**
```typescript
// Canvas 400×300 avec plan PNG en background
// Point bleu animé depuis /odom
function RobotPositionCanvas({ odomX, odomY, odomYaw, planUrl }) {
  // Conversion mètres → pixels selon résolution carte
  // drawImage(plan), arc(px, py, 8), rotate(yaw)
}
```

**4 compteurs :** appels REST simples, pas de temps réel.

**Interactions récentes :** `GET /api/analytics/interactions?limit=5`

---

### 4.3 Œuvres (`/artworks`)

**Liste :**
- Tableau avec colonnes : Image | Titre | Artiste | Salle | Actions
- Input recherche (debounce 300ms) → query param `?search=`
- Pagination next/prev
- Bouton Supprimer → `window.confirm` puis `DELETE /api/artworks/:id`

**Formulaire ajout/édition (une seule page) :**

```
Titre *          [____________]
Artiste *        [____________]
Année            [____________]
Collection       [Permanent ▼]
Salle            [____________]
Position X (m)   [______]  Y (m) [______]
Description      [______________]
                 [______________]

Image            [📤 Choisir fichier]  [preview]

Narratif (FR - Standard)
  Texte          [______________]
  Audio MP3      [📤 Choisir fichier]

[Annuler]        [💾 Enregistrer]
```

Upload image : `multipart/form-data`, preview `URL.createObjectURL`.  
Upload audio : séparé après création de l'œuvre, `POST /api/narratives/:id/audio`.

---

### 4.4 Trajets (`/trajectories`)

**Liste :**
- Cartes : Nom | Durée | N étapes | [Défaut] | [Éditer] [Supprimer]

**Éditeur :**

```
Nom *            [____________]
Description      [____________]
Durée estimée    calculée automatiquement

Étapes
┌─────────────────────────────────────┐
│ ⠿ 1. [La Joconde ▼]    Arrêt [45]s │
│ ⠿ 2. [Le Radeau ▼]     Arrêt [60]s │
│ + Ajouter une étape                 │
└─────────────────────────────────────┘
Durée totale : 1 min 45 s

Prévisualisation : [Canvas avec points numérotés]

[Annuler]   [💾 Enregistrer]
```

**Drag & drop (dnd-kit) :**
```typescript
import { DndContext, SortableContext, useSortable } from '@dnd-kit/sortable';
// SortableStep : poignée ⠿ + select œuvre + input durée
```

---

### 4.5 Contrôle Robot (`/robot`)

**Layout deux colonnes :**

```
┌──────────────────────┬─────────────────┐
│  Canvas              │  État           │
│  Plan + robot + scan │  /scan  ✅ 10Hz │
│                      │  /odom  ✅ 10Hz │
│                      │  /imu   ✅ 100Hz│
│                      │  Bat. ████ 78%  │
│  [STOP]              │                 │
├──────────────────────┴─────────────────┤
│  [←] [↑] [↓] [→]   Vitesse [○─────]  │
└─────────────────────────────────────────┘
```

**Canvas :**
```typescript
function RobotCanvas({ planUrl, odom, scan }) {
  // drawImage(plan)
  // scan.ranges → convertir polaire → cartésien → points rouges
  // odom → point bleu + arc direction
}
```

**Joystick (boutons) :**
```typescript
const cmdVel = new ROSLIB.Topic({ ros, name: '/cmd_vel',
  messageType: 'geometry_msgs/Twist' });

const move = (lx: number, az: number) =>
  cmdVel.publish(new ROSLIB.Message({
    linear: { x: lx, y: 0, z: 0 },
    angular: { x: 0, y: 0, z: az }
  }));

// Arrêt immédiat si keyup ou mouseup
const stop = () => move(0, 0);
```

**Raccourcis clavier :**
```typescript
useEffect(() => {
  const down = (e) => {
    if (e.key === 'z' || e.key === 'ArrowUp')    move(speed, 0);
    if (e.key === 's' || e.key === 'ArrowDown')  move(-speed, 0);
    if (e.key === 'q' || e.key === 'ArrowLeft')  move(0, speed);
    if (e.key === 'd' || e.key === 'ArrowRight') move(0, -speed);
    if (e.key === ' ')                            stop();
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', stop);
  return () => { window.removeEventListener('keydown', down);
                 window.removeEventListener('keyup', stop); };
}, [speed]);
```

**Bannière déconnexion :**
```typescript
{!rosbridgeConnected && (
  <div className="bg-red-600 text-white p-3 text-center">
    ⚠️ Robot déconnecté — téléopération désactivée
  </div>
)}
```

---

### 4.6 SLAM (`/robot/slam`)

**Layout :**

```
┌─────────────────────────────────────────┐
│  Canvas SLAM (800×600)                  │
│  Carte OccupancyGrid temps réel         │
│  + scan lidar (rouge)                   │
│  + robot (bleu)                         │
├───────────────┬─────────────────────────┤
│  [▶ Démarrer] │  slam_toolbox : ✅/❌   │
│  [⏹ Arrêter]  │  Cellules : 12 400     │
│  [💾 Sauver]  │  Résolution : 0.05 m   │
├───────────────┴─────────────────────────┤
│  Joystick (identique /robot)            │
└─────────────────────────────────────────┘
```

**SlamCanvas :**
```typescript
function SlamCanvas({ mapMsg, scanMsg, odomMsg }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!mapMsg || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const { width, height, data } = mapMsg;
    canvasRef.current.width  = width;
    canvasRef.current.height = height;
    const img = ctx.createImageData(width, height);
    for (let i = 0; i < data.length; i++) {
      const v = data[i] === -1 ? 128 : data[i] === 0 ? 255 : 0;
      img.data.set([v, v, v, 255], i * 4);
    }
    ctx.putImageData(img, 0, 0);
    // Superposer scan + robot
  }, [mapMsg]);
}
```

**Abonnements roslibjs :**
```typescript
const mapTopic  = useRosTopic('/map',  'nav_msgs/OccupancyGrid');
const scanTopic = useRosTopic('/scan', 'sensor_msgs/LaserScan');
// Déjà abonnés dans RosbridgeProvider : /odom, /battery
```

**Contrôles SLAM → appels FastAPI via Express :**
```typescript
const startSlam = () => axios.post('/api/robot/slam/start');
const stopSlam  = () => axios.post('/api/robot/slam/stop');
const saveMap   = async () => {
  const { data } = await axios.post('/api/robot/slam/save');
  toast.success(`Carte sauvegardée : ${data.data.mapName}`);
};
```

---

### 4.7 Paramètres (`/settings`)

Formulaire simple, une page :

```
URL Rosbridge    [ws://192.168.1.10:9090]
URL FastAPI ROS  [http://192.168.1.10:8001]
Vitesse max      [0.3] m/s
Volume audio     [80] %

[💾 Enregistrer]
```

Sauvegardé en base via `PUT /api/settings/robot-config`.  
Rechargé depuis l'API au démarrage (`GET /api/settings/robot-config`).

---

## 5. Provider global RosbridgeProvider

```typescript
// providers/RosbridgeProvider.tsx
const RosbridgeContext = createContext(null);

export function RosbridgeProvider({ children, url }) {
  const [ros]       = useState(() => new ROSLIB.Ros({ url }));
  const [connected, setConnected] = useState(false);
  const [odom,      setOdom]      = useState(null);
  const [battery,   setBattery]   = useState(null);

  useEffect(() => {
    ros.on('connection', () => setConnected(true));
    ros.on('error',      () => setConnected(false));
    ros.on('close',      () => setConnected(false));

    // Abonnements permanents (dashboard + robot)
    new ROSLIB.Topic({ ros, name: '/odom', messageType: 'nav_msgs/Odometry' })
      .subscribe(msg => setOdom(msg.pose.pose));

    new ROSLIB.Topic({ ros, name: '/battery', messageType: 'std_msgs/Float32' })
      .subscribe(msg => setBattery(msg.data));
  }, [ros]);

  return (
    <RosbridgeContext.Provider value={{ ros, connected, odom, battery }}>
      {children}
    </RosbridgeContext.Provider>
  );
}

export const useRosbridge = () => useContext(RosbridgeContext);
```

Ce provider est initialisé dans `app/layout.tsx` avec l'URL lue depuis les settings.

---

## 6. Gestion auth (simple pour MVP)

```typescript
// stores/authStore.ts (Zustand)
interface AuthStore {
  token: string | null;
  user: { id: string; email: string; name: string } | null;
  setAuth: (token: string, user: any) => void;
  logout: () => void;
}

// Intercepteur Axios
axios.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axios.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);
```

Token en mémoire uniquement (Zustand). Durée 24h pour la démo (pas de refresh nécessaire).

---

## 7. Structure des dossiers

```
src/
  app/
    layout.tsx              ← RosbridgeProvider + SocketProvider + QueryClient
    page.tsx                ← redirect /dashboard
    login/page.tsx
    dashboard/page.tsx
    artworks/
      page.tsx
      new/page.tsx
      [id]/edit/page.tsx
    trajectories/
      page.tsx
      new/page.tsx
      [id]/page.tsx
    robot/
      page.tsx
      slam/page.tsx
    settings/page.tsx
  components/
    layout/
      Sidebar.tsx
      Header.tsx
    robot/
      RobotCanvas.tsx       ← plan + odom + scan
      SlamCanvas.tsx        ← OccupancyGrid + scan + odom
      Joystick.tsx          ← boutons + raccourcis clavier
      TopicsMonitor.tsx
    dashboard/
      RobotStatusWidget.tsx
      StatsCards.tsx
      RecentInteractions.tsx
    artworks/
      ArtworkForm.tsx
      ArtworkTable.tsx
    trajectories/
      TrajectoryEditor.tsx
      SortableStep.tsx
    ui/
      Button.tsx
      Input.tsx
      Modal.tsx
      Toast.tsx
  providers/
    RosbridgeProvider.tsx
    SocketProvider.tsx
    QueryProvider.tsx
  stores/
    authStore.ts
    robotStore.ts
  lib/
    axios.ts                ← instance + intercepteurs
    utils.ts
```
