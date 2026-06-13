# 🔄 Architecture des Données - Flux Applicatif

## Flux API → Service → Store → UI

La plateforme suit une architecture en couches stricte pour une maintenabilité et scalabilité optimales.

```
┌───────────────────────────────────────────────────────────────┐
│                     Pages & Composants                        │
│         (RobotPage, ArtworksPage, Blueprint2D, etc.)         │
└──────────────────────┬──────────────────────────────────────┘
                       │ Consomment
                       ▼
┌───────────────────────────────────────────────────────────────┐
│              Zustand Stores (État Global)                     │
│  useRobot, useArtworks, useTrajectories, useAuth             │
│  - Actions asynchrones                                       │
│  - Gestion erreurs/loading                                   │
│  - Transformation données                                    │
└──────────────────────┬──────────────────────────────────────┘
                       │ Appelent
                       ▼
┌───────────────────────────────────────────────────────────────┐
│              Services (Business Logic)                        │
│  robotService, artworksService, authService, etc.            │
│  - Appels HTTP/Axios                                         │
│  - Validation des réponses                                   │
│  - Transformation DTO → modèles                              │
└──────────────────────┬──────────────────────────────────────┘
                       │ Utilisent
                       ▼
┌───────────────────────────────────────────────────────────────┐
│              API Client (Axios Config)                        │
│  apiClient, rosClient                                        │
│  - Intercepteurs JWT                                         │
│  - CORS                                                      │
│  - Configuration URLs                                        │
└──────────────────────┬──────────────────────────────────────┘
                       │ Envoient requêtes à
                       ▼
┌───────────────────────────────────────────────────────────────┐
│              Backend APIs (3001, 8001)                        │
│  Express.js (3001) + FastAPI (8001)                          │
│  /api/robot, /api/artworks, /api/trajectories, etc.         │
└───────────────────────────────────────────────────────────────┘
```

---

## 📋 Exemples pratiques

### Exemple 1 : Afficher les robots sur une carte

**Séquence d'exécution :**

```
1️⃣ User navigate vers /robot
   └─ RobotPage.tsx se monte

2️⃣ useEffect() dans RobotPage appelle :
   └─ const { fetchRobotStatus } = useRobot()
   └─ fetchRobotStatus('musia_001')

3️⃣ Store (useRobot) exécute fetchRobotStatus() :
   └─ Appelle robotService.getStatus()
   └─ Met loading = true
   └─ Reçoit réponse
   └─ Stocke dans robots Map
   └─ Notifie composants (mise à jour réactive)

4️⃣ RobotPage re-render avec les nouvelles données :
   └─ const robots = getAllRobots()
   └─ Passe robots à <Blueprint2D robots={robots} />

5️⃣ Blueprint2D affiche les robots SVG
```

### Exemple 2 : Contrôler le robot (mouvement)

**Séquence d'exécution :**

```
1️⃣ User clique sur bouton "Avancer"
   └─ onClick dans RobotPage

2️⃣ RobotPage appelle store :
   └─ const { moveRobot } = useRobot()
   └─ moveRobot(0.5, 0)  // linear_x, angular_z

3️⃣ Store exécute moveRobot() :
   └─ Met isLoading = true
   └─ Appelle robotService.move({ linear_x: 0.5, angular_z: 0 })
   └─ Met isMoving = true localement
   └─ Catch erreur → setError()
   └─ Notifie RobotPage du changement

4️⃣ RobotPage reçoit mise à jour :
   └─ Affiche spinner isLoading
   └─ Désactive boutons si erreur
   └─ Affiche notification d'erreur si besoin
```

---

## 🗂️ Structure des fichiers

### Services (`frontend/src/services/`)

Chaque service expose une API simple :

```typescript
// robot.service.ts
export const robotService = {
  getStatus: async (robotId: string): Promise<RobotStatus> => {...},
  getAllStatus: async (): Promise<RobotStatus[]> => {...},
  move: async (cmd: MoveCommand) => {...},
  stop: async () => {...},
};

// artworks.service.ts
export const artworksService = {
  getAll: async (): Promise<Artwork[]> => {...},
  create: async (data: Partial<Artwork>): Promise<Artwork> => {...},
  delete: async (id: string): Promise<void> => {...},
};
```

### Stores (`frontend/src/stores/`)

Chaque store ajoute logique et gestion d'état :

```typescript
// useRobot.ts
export const useRobot = create<RobotStore>((set, get) => ({
  robots: new Map(),
  isLoading: false,
  error: null,

  // Actions asynchrones qui appellent les services
  fetchRobotStatus: async robotId => {
    set({ isLoading: true });
    try {
      const status = await robotService.getStatus(robotId);
      set({ robots: newMap });
    } catch (err) {
      set({ error: err.message });
    }
  },
}));
```

### Pages/Composants (`frontend/src/pages/`, `frontend/src/components/`)

Utilisent les stores via hooks React :

```typescript
// RobotPage.tsx
export default function RobotPage() {
  const { moveRobot, fetchRobotStatus, getAllRobots, error } = useRobot();

  useEffect(() => {
    fetchRobotStatus('musia_001');
  }, []);

  const robots = getAllRobots();
  // ... render
}

// Blueprint2D.tsx
export default function Blueprint2D({ robots, artworks }) {
  // Reçoit données en props
  // Affiche robots et artworks
}
```

---

## ✅ Checklist pour respecter l'architecture

Avant de créer une nouvelle feature :

- [ ] **Service créé** : `feature.service.ts` avec appels API
- [ ] **Store créé** : `useFeature.ts` avec actions asynchrones
- [ ] **Page/Composant utilise store** : Pas d'appel service directement
- [ ] **Loading/Error gérés** : Dans store + UI affiche les états
- [ ] **Types TypeScript** : Interfaces DTO et modèles bien typés
- [ ] **URL API configurée** : Dans `.env.local`

---

## 🔧 Ajouter une nouvelle fonctionnalité (SLAM par exemple)

### Étape 1 : Vérifier le service

```typescript
// frontend/src/services/robot.service.ts
export const robotService = {
  // ...
  startSlam: async () => { ... },
  stopSlam: async () => { ... },
  saveMap: async () => { ... },
};
```

✅ Service existe déjà

### Étape 2 : Vérifier le store

```typescript
// frontend/src/stores/useRobot.ts
export const useRobot = create((set, get) => ({
  // ...
  startSlam: async () => {
    set({ isLoading: true, error: null });
    try {
      await robotService.startSlam();
      set({ isLoading: false });
    } catch (err) {
      set({ error: err.message, isLoading: false });
    }
  },
}));
```

✅ Actions existent

### Étape 3 : Utiliser dans composant

```typescript
// SlamPage.tsx
export default function SlamPage() {
  const { startSlam, stopSlam, isLoading, error } = useRobot();

  return (
    <button onClick={() => startSlam()} disabled={isLoading}>
      Démarrer SLAM
    </button>
  );
}
```

✅ Flux respecté !

---

## 🚀 Avantages de cette architecture

| Bénéfice            | Raison                                           |
| ------------------- | ------------------------------------------------ |
| **Testabilité**     | Chaque couche testable isolément                 |
| **Réutilisabilité** | Store/Service utilisés par plusieurs pages       |
| **Maintenabilité**  | Changement API = modification service uniquement |
| **Scalabilité**     | Ajouter feature = ajouter Service + Store + Page |
| **Type-safety**     | TypeScript sur chaque interface                  |
| **Performance**     | Cache automatique dans les Maps Zustand          |

---

## 📚 Ressources

- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Axios Documentation](https://axios-http.com/)
- [React Hooks Best Practices](https://react.dev/reference/react/hooks)

---

**Version** : 1.0.0-MVP
**Dernière mise à jour** : 2026-06-13
