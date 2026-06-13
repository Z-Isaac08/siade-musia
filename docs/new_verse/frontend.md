# Cahier des charges — Frontend
## Robot Guide MUSIA — Interface d'Administration

**Version** : 2.0  
**Stack** : Next.js 14 (App Router) + TailwindCSS + TypeScript  
**Date** : 2025

---

## 1. Vue d'ensemble

Interface web d'administration permettant au personnel du musée de :
- Superviser le robot en temps réel (position, statut, capteurs)
- Piloter le robot à distance (téléopération, SLAM)
- Gérer le contenu (œuvres, trajets, narratifs audio)
- Analyser les statistiques de visite
- Configurer le système

---

## 2. Stack technique

| Élément | Choix | Justification |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR, routing natif, CRA abandonné |
| Langage | TypeScript | Typage strict, maintenabilité |
| Style | TailwindCSS | Cohérence, rapidité |
| État global | Zustand | Simple, performant |
| Requêtes API | TanStack Query (React Query) | Cache, retry, loading states |
| HTTP client | Axios | Intercepteurs JWT, base URL |
| WebSocket ROS | roslibjs | Pont rosbridge officiel |
| WebSocket App | socket.io-client | Temps réel backend (alertes, stats) |
| Carte musée | Leaflet + CRS.Simple | Plan PNG 2D non-géographique |
| Carte SLAM | Canvas HTML5 natif | OccupancyGrid ROS temps réel |
| Graphiques | Recharts | Statistiques dashboard |
| Formulaires | React Hook Form + Zod | Validation cohérente avec le backend |
| Icônes | Lucide React | Légèreté |
| Drag & Drop | dnd-kit | Éditeur de trajets |

---

## 3. Architecture des connexions temps réel

Le frontend maintient **deux connexions WebSocket distinctes** :

```
Frontend Next.js
  ├── [1] socket.io-client  →  ws://backend:3001
  │        Événements : alertes, stats dashboard, interactions NLP
  │
  └── [2] roslibjs           →  ws://robot:9090  (rosbridge)
           Topics ROS :
             /map        → OccupancyGrid  (carte SLAM)
             /scan       → LaserScan      (points lidar)
             /odom       → Odometry       (position robot)
             /imu        → Imu            (orientation)
             /battery    → Float32        (niveau batterie)
           Publication :
             /cmd_vel    → Twist          (téléopération)
```

---

## 4. Structure des pages

```
/                       → Redirect vers /dashboard
/login                  → Authentification
/reset-password         → Réinitialisation mot de passe
/dashboard              → Vue d'ensemble temps réel
/robot                  → Contrôle & supervision robot
/robot/slam             → Session cartographie SLAM
/artworks               → Liste des œuvres
/artworks/new           → Formulaire création
/artworks/[id]          → Détail & édition
/trajectories           → Liste des trajets
/trajectories/new       → Éditeur de trajet
/trajectories/[id]      → Édition trajet
/schedule               → Calendrier des visites
/reports                → Rapports & analytics
/settings               → Configuration système
/settings/users         → Gestion utilisateurs (Admin)
```

---

## 5. Détail des pages

### 5.1 Dashboard (`/dashboard`)

**Objectif** : Vue globale, premier écran après connexion.

**Widgets (grille responsive) :**

```
┌───────────────────┬───────────────────┐
│  Statut Robot     │  Position Robot   │
│  (Socket.IO)      │  (roslibjs /odom) │
├─────┬─────┬───────┤  sur plan musée   │
│Vis. │Inter│T.actif│                   │
├─────┴─────┴───────┴───────────────────┤
│  Graphique activité 7 jours (Recharts)│
├───────────────────┬───────────────────┤
│  Interactions     │  Alertes          │
│  récentes         │  & notifications  │
└───────────────────┴───────────────────┘
```

**Données temps réel :**
- Statut robot via Socket.IO (`robot:status`)
- Position via roslibjs (`/odom`)
- Interactions via Socket.IO (`interaction:new`)
- Alertes batterie via roslibjs (`/battery`) + Socket.IO

**Refresh :** WebSocket continu + polling fallback toutes les 10s

---

### 5.2 Contrôle Robot (`/robot`)

**Objectif** : Supervision et téléopération manuelle.

**Layout :**
```
┌─────────────────────┬──────────────────┐
│  Plan musée         │  Panneau état    │
│  + position robot   │  Batterie        │
│  + scan lidar       │  Vitesse         │
│  (Canvas/Leaflet)   │  Topics actifs   │
├─────────────────────┤  (/scan /odom ..)│
│  Joystick virtuel   ├──────────────────┤
│  [←][↑][↓][→][STOP]│  Logs temps réel │
│                     │  filtrables      │
└─────────────────────┴──────────────────┘
```

**Composants :**

- `RobotMap` : Canvas superposant plan musée PNG + position live (`/odom`) + points lidar (`/scan`)
- `VirtualJoystick` : Publie sur `/cmd_vel` via roslibjs
  - Boutons discrets (avant/arrière/gauche/droite/stop)
  - Joystick analogique (optionnel v2)
  - Slider vitesse (0.1 → 0.5 m/s)
- `TopicsMonitor` : Liste des topics ROS avec indicateur Hz live
- `RobotLogs` : Flux socket.io en temps réel, filtre par niveau

**Sécurité UI :**
- Bouton STOP toujours visible et accessible
- Confirmation avant toute commande de mouvement
- Indicateur visuel de latence rosbridge
- Désactivation automatique de la téléop si connexion rosbridge perdue

---

### 5.3 Cartographie SLAM (`/robot/slam`)

**Objectif** : Lancer, suivre et sauvegarder une session de cartographie.

**Layout :**
```
┌────────────────────────────────────────┐
│  Carte SLAM temps réel (Canvas)        │
│  · Blanc = libre  · Noir = obstacle   │
│  · Gris = inexploré                   │
│  · Point bleu = robot                 │
│  · Points rouges = scan lidar         │
├──────────────┬─────────────────────────┤
│  Contrôles   │  Statut session         │
│  [▶ Démarrer]│  slam_toolbox : ✅/❌   │
│  [⏹ Arrêter] │  /map Hz : 2.1         │
│  [💾 Sauver] │  Cellules : 12 400     │
│              │  Résolution : 0.05m    │
└──────────────┴─────────────────────────┘
│  Joystick (identique à /robot)         │
└────────────────────────────────────────┘
```

**Composants :**

- `SlamCanvas` : S'abonne à `/map` (OccupancyGrid) via roslibjs
  - Rendu pixel par pixel : -1=gris, 0=blanc, 100=noir
  - Superpose `/scan` (points rouges)
  - Superpose position robot depuis `/odom` (point bleu + flèche orientation)
  - Zoom / pan sur la carte
- `SlamControls` : Appelle `POST /api/robot/slam/start|stop|save` sur le backend FastAPI

**Algorithme de rendu OccupancyGrid :**
```typescript
// Appelé à chaque message /map (~1 Hz)
function renderOccupancyGrid(map: OccupancyGrid, canvas: HTMLCanvasElement) {
  const { width, height, data } = map;
  const imageData = ctx.createImageData(width, height);
  for (let i = 0; i < data.length; i++) {
    const v = data[i] === -1 ? 128 : data[i] === 0 ? 255 : 0;
    imageData.data.set([v, v, v, 255], i * 4);
  }
  ctx.putImageData(imageData, 0, 0);
}
```

---

### 5.4 Gestion des Œuvres (`/artworks`)

**Vue liste :**
- Recherche full-text (titre, artiste, collection)
- Filtres : collection, période, salle, étage
- Tri : alphabétique, date d'ajout
- Pagination (20/page)
- Actions rapides : éditer, dupliquer, supprimer
- Export CSV

**Formulaire ajout/édition (onglets) :**

*Onglet Informations :*
- Code unique (auto-généré, modifiable)
- Titre, artiste, année
- Collection, période, style, technique, dimensions
- Upload image (drag & drop)

*Onglet Contenus narratifs :*
- Version courte (2 min) : éditeur texte + upload audio MP3
- Version détaillée (5 min) : idem
- Version enfants : idem
- FAQ : liste de questions/réponses (CRUD inline)
- Langues : FR / EN / ES / DE

*Onglet Localisation :*
- Salle, étage
- Position X/Y en **coordonnées métriques ROS** (map frame)
- Orientation en degrés
- Prévisualisation sur plan musée miniature

---

### 5.5 Éditeur de Trajets (`/trajectories/[id]`)

**Layout :**
```
┌──────────────────┬─────────────────────┐
│  Infos générales │  Carte prévisualisa-│
│  Nom, thème,     │  tion du trajet sur │
│  durée, difficulté  plan musée        │
├──────────────────┴─────────────────────┤
│  Étapes (drag & drop — dnd-kit)        │
│  ┌──────────────────────────────────┐  │
│  │ 1. La Joconde          [45s] [✎] │  │
│  │ 2. Le Radeau de la Méduse [60s]  │  │
│  │ + Ajouter une étape              │  │
│  └──────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

**Fonctionnalités :**
- Réordonnancement drag & drop des étapes
- Calcul automatique durée totale
- Sélection narratif par étape (version + langue)
- Bouton `▶ Simuler` : anime le trajet sur la carte

---

### 5.6 Programmation (`/schedule`)

- Calendrier mensuel/hebdomadaire
- Création visite : trajectoire + date + heure + récurrence
- Détection conflits (deux visites simultanées)
- Alerte batterie insuffisante (basée sur durée trajet)
- Statuts : planifié / en cours / terminé / annulé

---

### 5.7 Rapports (`/reports`)

- Filtres : période, salle, trajectoire
- KPIs : visites totales, interactions, temps actif, œuvres présentées
- Graphiques (Recharts) : barres, lignes, camemberts
- Exports : CSV, PDF, Excel
- Top œuvres les plus visitées
- Top questions posées au chatbot

---

### 5.8 Paramètres (`/settings`)

**Onglet Robot :**
- Vitesse max (0.1 → 0.8 m/s)
- Distance de sécurité
- Volume audio
- Timeout inactivité
- IP rosbridge (configurable sans redéploiement)

**Onglet Utilisateurs (Admin) :**
- CRUD utilisateurs
- Attribution des rôles

**Onglet Notifications :**
- Seuil alerte batterie
- Notifications email

---

## 6. Composants partagés

| Composant | Rôle |
|---|---|
| `RosbridgeProvider` | Context React : connexion rosbridge, état topics |
| `SocketProvider` | Context React : connexion Socket.IO backend |
| `RobotStatusBadge` | Indicateur statut (En visite / Idle / Erreur) |
| `BatteryIndicator` | Barre + pourcentage temps réel |
| `TopicHz` | Indicateur fréquence topic ROS |
| `PrivateRoute` | Protection routes par rôle |
| `ConfirmModal` | Confirmation actions destructives |
| `ToastNotifier` | Notifications non-bloquantes |

---

## 7. Gestion des états

```
Zustand stores :
  robotStore     → statut, position, battery (mis à jour via roslibjs)
  rosbridgeStore → connexion WS, liste topics actifs
  socketStore    → connexion Socket.IO, dernières alertes
  uiStore        → sidebar, modals, notifications
```

---

## 8. Authentification

- JWT access token (15 min) stocké en mémoire (pas localStorage)
- Refresh token en **httpOnly cookie**
- Intercepteur Axios : refresh automatique sur 401
- Déconnexion auto après 30 min d'inactivité
- Redirection `/login` si token expiré

---

## 9. Gestion des erreurs rosbridge

```typescript
ros.on('error', () => {
  // Désactiver téléopération
  // Afficher bannière "Robot déconnecté"
  // Tenter reconnexion toutes les 5s
});

ros.on('connection', () => {
  // Réabonner tous les topics
  // Masquer bannière
});
```

---

## 10. Responsive & accessibilité

- Breakpoints : mobile (360px), tablet (768px), desktop (1280px)
- Page `/robot` et `/robot/slam` : optimisées tablette (usage terrain)
- Contraste WCAG AA minimum
- Raccourcis clavier pour téléopération (ZQSD / flèches, Espace = STOP)

---

## 11. Planning frontend (8 semaines)

| Semaine | Livrable |
|---|---|
| S1 | Setup Next.js + Auth (login, JWT, routes privées) |
| S2 | Layout + CRUD œuvres complet |
| S3 | Éditeur de trajets + drag & drop |
| S4 | Dashboard + Socket.IO |
| S5 | Page Robot + roslibjs + téléopération |
| S6 | Page SLAM + Canvas OccupancyGrid |
| S7 | Scheduling + Rapports + Exports |
| S8 | Paramètres + polish + tests E2E |
