# 🎨 Frontend - Dashboard MUSIA PGC

**Interface de médiation robotique** - Dashboard moderne, réactif et futuriste pour la supervision de la flotte de robots et gestion des artworks.

## 📋 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture technique](#architecture-technique)
3. [Installation](#installation)
4. [Configuration](#configuration)
5. [Structure des fichiers](#structure-des-fichiers)
6. [Composants clés](#composants-clés)
7. [Gestion d'état (Zustand)](#gestion-détat-zustand)
8. [Services & API](#services--api)
9. [Providers (WebSockets, ROS)](#providers-websockets-ros)
10. [Styles & Tailwind CSS 4](#styles--tailwind-css-4)
11. [Développement](#développement)
12. [Build & Production](#build--production)

---

## Vue d'ensemble

Le **Frontend MUSIA PGC** est un **dashboard réactif haute-performance** conçu pour la médiation robotique et la gestion d'une flotte de surveillance.

### Caractéristiques principales

✨ **Interface futuriste** avec animations fluides (Framer Motion)
🔌 **WebSocket en temps réel** pour la télémétrie robots
🎯 **Carte 2D interactive** pour visualiser les positions et trajectoires
🔐 **Authentification JWT** sécurisée
📱 **Responsive Design** (mobile-friendly)
⚡ **Vite** pour développement ultra-rapide
🎨 **Tailwind CSS 4** pour design premium

### Stack Technologique

```
React 19 (Hooks)
  ├── Vite (Build Tool)
  ├── TypeScript (Type Safety)
  ├── Tailwind CSS 4 (Styling)
  ├── Framer Motion (Animations)
  ├── Zustand (State Management)
  ├── React Router (Navigation)
  ├── Socket.IO Client (WebSockets)
  ├── Axios (HTTP Client)
  ├── Lucide React (Icons)
  └── RosLib (ROS Connection)
```

---

## Architecture technique

### Architecture en couches

```
┌──────────────────────────────────────────┐
│           Pages (UI Screens)              │
│  LoginPage, DashboardOverview, RobotPage │
└──────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────┐
│       Components (Reusable UI)            │
│  Button, Input, Blueprint2D, InteractionFeed
└──────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────┐
│    Stores (Zustand - State Mgmt)         │
│  useAuth, useArtworks, useTrajectories   │
└──────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────┐
│      Services & API Clients              │
│  api-client, auth.service, robot.service │
└──────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────┐
│   Providers (Context Providers)          │
│  SocketProvider, RosbridgeProvider       │
└──────────────────────────────────────────┘
                    ↓
        ┌─────────────────────┐
        │   External APIs     │
        │ Backend (3001) & ROS│
        │   Bridge (8001)     │
        └─────────────────────┘
```

### Flux de données

1. **Pages** affichent les **Composants**
2. **Composants** lisent/écrivent dans les **Stores** (Zustand)
3. **Stores** appellen les **Services** pour les données
4. **Services** utilisent **API Client** (Axios) pour HTTP ou **Providers** pour WebSocket
5. **Providers** gèrent les connexions Socket.IO / ROS Bridge

---

## Installation

### Prérequis

- Node.js 18+
- npm 9+ ou yarn
- npm install -g @vitejs/plugin-react (optionnel)

### Étapes d'installation

#### 1. Accédez au dossier frontend

```bash
cd frontend
```

#### 2. Installez les dépendances

```bash
npm install
```

#### 3. Créez le fichier `.env.local` (optionnel)

```env
# URLs des services
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=http://localhost:3001
VITE_ROS_BRIDGE_URL=http://localhost:8001

# Debug mode
VITE_DEBUG=false
```

#### 4. Démarrez le serveur de développement

```bash
npm run dev
```

Le dashboard sera accessible sur `http://localhost:5173` (ou le port suggéré par Vite).

#### 5. Build pour production

```bash
npm run build
# Génère le dossier 'dist/' avec les fichiers optimisés
```

---

## Configuration

### Variables d'environnement (.env.local)

| Variable              | Défaut                      | Description                  |
| --------------------- | --------------------------- | ---------------------------- |
| `VITE_API_URL`        | `http://localhost:3001/api` | URL de base de l'API Backend |
| `VITE_SOCKET_URL`     | `http://localhost:3001`     | URL pour Socket.IO           |
| `VITE_ROS_BRIDGE_URL` | `http://localhost:8001`     | URL du ROS Bridge            |
| `VITE_DEBUG`          | `false`                     | Active les logs de debug     |

### Configuration Vite (`vite.config.ts`)

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: true,
  },
});
```

### Configuration Tailwind CSS 4 (`tailwind.config.js`)

```javascript
export default {
  theme: {
    extend: {
      colors: {
        'cyber-cyan': '#00d9ff',
        'cyber-purple': '#8b00ff',
      },
      fontFamily: {
        display: ['Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
};
```

---

## Structure des fichiers

```
frontend/
├── src/
│   ├── main.tsx              # Point d'entrée React
│   ├── App.tsx               # Routage et layout principal
│   ├── index.css             # Styles globaux
│   │
│   ├── pages/                # Pages principales
│   │   ├── LoginPage.tsx     # Authentification
│   │   ├── ArtworksPage.tsx  # Gestion artworks
│   │   ├── ToursPage.tsx     # Gestion trajectoires
│   │   ├── RobotPage.tsx     # Contrôle robot
│   │   └── SlamPage.tsx      # Gestion SLAM
│   │
│   ├── components/           # Composants réutilisables
│   │   ├── ui/
│   │   │   ├── Button.tsx    # Bouton customisé
│   │   │   └── Input.tsx     # Input customisé
│   │   ├── Auth/
│   │   │   └── AuthGuard.tsx # Vérification auth
│   │   ├── Map/
│   │   │   └── Blueprint2D.tsx # Carte 2D interactive
│   │   └── Interactions/
│   │       └── InteractionFeed.tsx # Feed d'événements
│   │
│   ├── layouts/
│   │   └── DashboardLayout.tsx # Layout avec sidebar
│   │
│   ├── providers/            # Context Providers
│   │   ├── SocketProvider.tsx # Socket.IO provider
│   │   └── RosbridgeProvider.tsx # ROS Bridge provider
│   │
│   ├── services/             # API Services
│   │   ├── api-client.ts     # Axios config + interceptors
│   │   ├── auth.service.ts   # Auth endpoints
│   │   ├── artworks.service.ts # Artworks CRUD
│   │   ├── robot.service.ts  # Robot control
│   │   └── trajectories.service.ts # Trajectories CRUD
│   │
│   ├── stores/               # Zustand stores
│   │   ├── useAuth.ts        # Auth store
│   │   ├── useArtworks.ts    # Artworks store
│   │   └── useTrajectories.ts # Trajectories store
│   │
│   ├── hooks/                # Custom React Hooks
│   │   └── (À créer)
│   │
│   └── assets/               # Images, fonts, etc.
│
├── public/                   # Fichiers statiques
├── index.html                # HTML entry point
├── package.json
├── vite.config.ts            # Configuration Vite
├── tsconfig.json             # Configuration TypeScript
├── tailwind.config.js        # Configuration Tailwind
└── .env.local                # Variables d'env locales
```

---

## Composants clés

### Button.tsx

Composant bouton réutilisable avec variantes :

```typescript
interface ButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  className?: string;
}

export function Button({
  onClick,
  children,
  variant = 'primary',
  disabled = false
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'px-4 py-2 rounded font-semibold transition',
        variant === 'primary' && 'bg-cyber-cyan text-black',
        variant === 'secondary' && 'bg-slate-700 text-white',
        variant === 'danger' && 'bg-red-600 text-white'
      )}
    >
      {children}
    </button>
  );
}
```

**Utilisation** :

```tsx
<Button variant="primary" onClick={handleClick}>
  Action
</Button>
```

### Blueprint2D.tsx

Carte 2D interactive pour visualiser les positions et trajectoires :

```typescript
interface Position {
  x: number;
  y: number;
}

export function Blueprint2D({
  robotPositions,
  trajectories
}: {
  robotPositions: Map<string, Position>;
  trajectories: Trajectory[];
}) {
  // Render canvas/SVG avec positions robots et trajectoires
  return (
    <canvas ref={canvasRef} width={800} height={600} />
  );
}
```

### InteractionFeed.tsx

Feed temps réel des événements robots :

```typescript
export function InteractionFeed() {
  const { interactions } = useSocket();

  return (
    <div className="space-y-2 max-h-64 overflow-y-auto">
      {interactions.map(event => (
        <div key={event.id} className="p-2 bg-slate-900 rounded">
          <p className="text-xs text-slate-400">{event.timestamp}</p>
          <p className="text-sm text-white">{event.message}</p>
        </div>
      ))}
    </div>
  );
}
```

### AuthGuard.tsx

Composant HOC pour protéger les routes :

```typescript
interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <LoadingScreen />;

  return isAuthenticated ? <>{children}</> : <LoginPage />;
}
```

**Utilisation** :

```tsx
<AuthGuard>
  <DashboardPage />
</AuthGuard>
```

---

### Flux d'architecture

**Tous les composants respectent le flux API → Service → Store → UI** :

```
Pages/Composants
     ↓ (utilisent via hooks)
Zustand Stores (useRobot, useArtworks, useAuth, etc.)
     ↓ (appelent)
Services (robot.service, artworks.service, etc.)
     ↓ (utilisent)
API Client (Axios avec intercepteurs)
     ↓ (envoient requêtes)
Backend Express.js (:3001) + Server FastAPI (:8001)
```

**Point important** : Les composants ne font JAMAIS d'appels API directs. Tout passe par le store.

Voir [ARCHITECTURE.md](../ARCHITECTURE.md) pour détails complets.

### useAuth.ts

Store d'authentification :

```typescript
interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

export const useAuth = create<AuthStore>(set => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await authService.login(email, password);
      localStorage.setItem('accessToken', response.accessToken);
      set({
        user: response.user,
        accessToken: response.accessToken,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    set({ user: null, accessToken: null });
  },

  get isAuthenticated() {
    return this.user !== null;
  },
}));
```

**Utilisation** :

```tsx
function LoginComponent() {
  const { login, isLoading } = useAuth();

  const handleSubmit = async (email, password) => {
    await login(email, password);
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

### useArtworks.ts

Store pour les artworks :

```typescript
interface ArtworksStore {
  artworks: Artwork[];
  isLoading: boolean;
  fetchArtworks: () => Promise<void>;
  createArtwork: (data: CreateArtworkDTO) => Promise<void>;
  updateArtwork: (id: string, data: UpdateArtworkDTO) => Promise<void>;
  deleteArtwork: (id: string) => Promise<void>;
}

export const useArtworks = create<ArtworksStore>(set => ({
  artworks: [],
  isLoading: false,

  fetchArtworks: async () => {
    set({ isLoading: true });
    try {
      const data = await artworksService.getAll();
      set({ artworks: data });
    } finally {
      set({ isLoading: false });
    }
  },

  // ... autres méthodes
}));
```

### useTrajectories.ts

Store pour les trajectoires :

```typescript
interface TrajectoriesStore {
  trajectories: Trajectory[];
  isLoading: boolean;
  fetchTrajectories: () => Promise<void>;
  // ... CRUD methods
}

export const useTrajectories = create<TrajectoriesStore>(set => ({
  // Implémentation similaire à useArtworks
}));
```

---

## Services & API

### api-client.ts

Configuration Axios centralisée :

```typescript
import axios from 'axios';
import { useAuth } from '../stores/useAuth';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Intercepteur pour ajouter le token JWT
apiClient.interceptors.request.use(config => {
  const token = useAuth.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Gestion erreur 401
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      useAuth.getState().logout();
    }
    return Promise.reject(error);
  }
);

export const rosClient = axios.create({
  baseURL: import.meta.env.VITE_ROS_BRIDGE_URL,
});
```

### auth.service.ts

Endpoints d'authentification :

```typescript
interface LoginResponse {
  user: User;
  accessToken: string;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await apiClient.post('/auth/login', {
      email,
      password,
    });
    return data.data;
  },

  async register(email: string, password: string, name: string): Promise<LoginResponse> {
    const { data } = await apiClient.post('/auth/register', {
      email,
      password,
      name,
    });
    return data.data;
  },
};
```

### artworks.service.ts

CRUD pour les artworks :

```typescript
export const artworksService = {
  async getAll(): Promise<Artwork[]> {
    const { data } = await apiClient.get('/artworks');
    return data.data;
  },

  async getById(id: string): Promise<Artwork> {
    const { data } = await apiClient.get(`/artworks/${id}`);
    return data.data;
  },

  async create(artwork: CreateArtworkDTO): Promise<Artwork> {
    const { data } = await apiClient.post('/artworks', artwork);
    return data.data;
  },

  async update(id: string, updates: UpdateArtworkDTO): Promise<Artwork> {
    const { data } = await apiClient.put(`/artworks/${id}`, updates);
    return data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/artworks/${id}`);
  },
};
```

### robot.service.ts

Contrôle du robot via ROS Bridge :

```typescript
export const robotService = {
  async move(linearX: number, angularZ: number): Promise<void> {
    await rosClient.post('/robot/move', { linear_x: linearX, angular_z: angularZ });
  },

  async stop(): Promise<void> {
    await rosClient.post('/robot/stop');
  },

  async startSlam(): Promise<void> {
    await rosClient.post('/slam/start');
  },

  async stopSlam(): Promise<void> {
    await rosClient.post('/slam/stop');
  },

  async saveMap(): Promise<{ mapName: string; path: string }> {
    const { data } = await rosClient.post('/slam/save');
    return data.data;
  },
};
```

---

## Providers (WebSockets, ROS)

### SocketProvider.tsx

Gestion de la connexion Socket.IO :

```typescript
interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  emit: (event: string, data: any) => void;
  on: (event: string, callback: (data: any) => void) => void;
}

const SocketContext = createContext<SocketContextType | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { accessToken } = useAuth();

  useEffect(() => {
    const socketIo = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token: accessToken },
      autoConnect: false,
    });

    socketIo.on('connect', () => {
      console.log('✅ Socket.IO Connected');
      setIsConnected(true);
      socketIo.emit('subscribe:dashboard');
    });

    socketIo.on('disconnect', () => {
      setIsConnected(false);
    });

    if (accessToken) {
      socketIo.connect();
      setSocket(socketIo);
    }

    return () => {
      socketIo.disconnect();
    };
  }, [accessToken]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used within SocketProvider');
  return context;
}
```

### RosbridgeProvider.tsx

Gestion de la connexion ROS Bridge :

```typescript
interface RosbridgeContextType {
  isConnected: boolean;
  battery: number; // Pourcentage batterie
  odom: { x: number; y: number; theta: number };
  move: (linearX: number, angularZ: number) => Promise<void>;
}

export function RosbridgeProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [battery, setBattery] = useState(100);
  const [odom, setOdom] = useState({ x: 0, y: 0, theta: 0 });

  useEffect(() => {
    // Établir la connexion avec ROS Bridge
    // Lire l'odométrie et la batterie via endpoints REST
    // Ou WebSocket si disponible
  }, []);

  return (
    <RosbridgeContext.Provider value={{ isConnected, battery, odom }}>
      {children}
    </RosbridgeContext.Provider>
  );
}

export function useRosbridge() {
  const context = useContext(RosbridgeContext);
  if (!context) throw new Error('useRosbridge must be used within RosbridgeProvider');
  return context;
}
```

---

## Styles & Tailwind CSS 4

### Configuration Tailwind

Tailwind CSS 4 est intégré avec la fonction Vite plugin :

```typescript
// vite.config.ts
import tailwindcss from 'tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

### Couleurs personnalisées

```javascript
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        'cyber-cyan': '#00d9ff',
        'cyber-purple': '#8b00ff',
        'cyber-dark': '#0a0e27',
      },
    },
  },
};
```

### Utilisation

```tsx
<div className="bg-cyber-dark text-cyber-cyan rounded-lg p-4">
  <h2 className="text-2xl font-bold uppercase tracking-wider">Dashboard</h2>
</div>
```

### Classes utiles pour l'UI futuriste

```tsx
// Glassmorphism
<div className="glass backdrop-blur-md bg-white/10 rounded-lg p-4">

// Cyber style
<div className="bg-black border-2 border-cyber-cyan text-cyber-cyan">

// Animations fluides
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
```

---

## Développement

### Scripts npm

```bash
# Démarrer le serveur Vite
npm run dev

# Build pour production
npm run build

# Preview du build
npm run preview

# Linting (À implémenter)
npm run lint

# Formatage (À implémenter)
npm run format
```

### Hot Module Replacement (HMR)

Vite supporte le HMR nativement. Les changements sont appliqués **instantanément** sans rechargement de page complet.

### Debugging

**Console du navigateur** (F12) :

```javascript
// Accéder à une store Zustand
import { useAuth } from './stores/useAuth';
const authStore = useAuth.getState();
console.log(authStore.user);
```

**React DevTools** :

- Installez l'extension [React DevTools](https://react-devtools-tutorial.vercel.app/)
- Inspectez les composants, props, state

### Ajouter un nouveau composant

```typescript
// src/components/MyComponent.tsx
interface MyComponentProps {
  title: string;
  onAction?: () => void;
}

export function MyComponent({ title, onAction }: MyComponentProps) {
  return (
    <div className="p-4 bg-slate-900 rounded">
      <h3 className="text-lg font-bold text-white">{title}</h3>
      {onAction && (
        <button onClick={onAction} className="mt-2 px-4 py-2 bg-cyber-cyan">
          Action
        </button>
      )}
    </div>
  );
}
```

### Ajouter une nouvelle page

```typescript
// src/pages/NewPage.tsx
export default function NewPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">New Page</h1>
      {/* Contenu */}
    </div>
  );
}

// src/App.tsx
import NewPage from './pages/NewPage'

// Dans le Router
<Route path="/new" element={<AuthGuard><NewPage /></AuthGuard>} />
```

### Ajouter un nouveau store Zustand

```typescript
// src/stores/useMyStore.ts
import { create } from 'zustand'

interface MyStore {
  value: string;
  setValue: (val: string) => void;
}

export const useMyStore = create<MyStore>((set) => ({
  value: '',
  setValue: (val) => set({ value: val }),
}));

// Utilisation
function MyComponent() {
  const { value, setValue } = useMyStore();
  return <input value={value} onChange={(e) => setValue(e.target.value)} />;
}
```

---

## Build & Production

### Build optimisé

```bash
npm run build
```

Génère :

- Minification du JavaScript/CSS
- Tree-shaking des dépendances inutilisées
- Code splitting automatique
- Assets hachés pour cache busting

Résultat dans le dossier `dist/`.

### Déploiement

#### Vercel (Recommandé pour React/Vite)

```bash
npm install -g vercel
vercel
# Suivez les instructions
```

#### Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

#### Docker

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Variables d'environnement en production

Mettez à jour `.env.local` :

```env
VITE_API_URL=https://api.yourdomain.com
VITE_SOCKET_URL=https://api.yourdomain.com
VITE_ROS_BRIDGE_URL=https://ros-bridge.yourdomain.com
VITE_DEBUG=false
```

---

## Performance

### Code splitting

React Router supporte automatiquement le code splitting :

```typescript
const ArtworksPage = lazy(() => import('./pages/ArtworksPage'))
const RobotPage = lazy(() => import('./pages/RobotPage'))

<Suspense fallback={<Loading />}>
  <Routes>
    <Route path="/artworks" element={<ArtworksPage />} />
    <Route path="/robot" element={<RobotPage />} />
  </Routes>
</Suspense>
```

### Image optimization

Utilisez `<img>` avec lazy loading :

```tsx
<img src="/artwork.jpg" alt="Artwork" loading="lazy" width={400} height={300} />
```

---

## Ressources

- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Socket.IO Client](https://socket.io/docs/v4/client-api/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Framer Motion](https://www.framer.com/motion/)

---

**Dernière mise à jour** : 2026-06-13
**Version** : 1.0.0-MVP
