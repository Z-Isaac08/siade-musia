# 🔧 Backend - API MUSIA PGC

**API REST + WebSockets** - Cœur métier de la plateforme de gestion des artworks et trajectoires.

## 📋 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture technique](#architecture-technique)
3. [Installation](#installation)
4. [Configuration](#configuration)
5. [Structure des fichiers](#structure-des-fichiers)
6. [Base de données (Prisma)](#base-de-données-prisma)
7. [API Endpoints](#api-endpoints)
8. [WebSockets & Real-time](#websockets--real-time)
9. [Authentication](#authentication)
10. [Développement](#développement)
11. [Déploiement](#déploiement)

---

## Vue d'ensemble

Le backend MUSIA PGC est une **API REST moderne** construite avec :

- **Express.js** : Framework web minimaliste et flexible
- **Prisma ORM** : Gestion de base de données type-safe
- **Socket.IO** : Communication WebSocket bi-directionnelle
- **TypeScript** : Typage statique pour la robustesse
- **JWT** : Authentification sécurisée
- **SQLite** : Base de données légère (facilement migrée vers PostgreSQL)

**Responsabilités principales** :

- Gestion des authentifications utilisateurs
- CRUD des artworks (tableaux/sculptures)
- Gestion des trajectoires et étapes de visite
- Relay WebSocket pour la télémétrie robots
- Sérialisation/désérialisation des données

---

## Architecture technique

### Stack Technologique

```
┌─────────────────────────────────────────┐
│         Express.js Server (3001)        │
├─────────────────────────────────────────┤
│  Routes (Auth, Artworks, Trajectories)  │
│         Controllers & Middleware        │
├─────────────────────────────────────────┤
│       Prisma Client (ORM)               │
│   (Query Builder Type-Safe)             │
├─────────────────────────────────────────┤
│         SQLite Database                 │
│    (Schéma Prisma définit la structure) │
└─────────────────────────────────────────┘
         ┌─────────────────────┐
         │   Socket.IO (4.x)   │
         │ (Websockets bi-dir) │
         └─────────────────────┘
```

### Dépendances principales

```json
{
  "dependencies": {
    "express": "^5.2.1",
    "@prisma/client": "^7.8.0",
    "socket.io": "^4.8.3",
    "jsonwebtoken": "^9.0.3",
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "zod": "^4.4.3"
  },
  "devDependencies": {
    "typescript": "^6.0.3",
    "nodemon": "^3.1.14",
    "ts-node": "^10.9.2",
    "@types/express": "^5.0.6"
  }
}
```

---

## Installation

### Prérequis

- Node.js 18+
- npm 9+ ou yarn
- (Optionnel) PostgreSQL si migration depuis SQLite

### Étapes d'installation

#### 1. Clonez et accédez au dossier

```bash
cd backend
```

#### 2. Installez les dépendances

```bash
npm install
```

#### 3. Initialiser Prisma et la BD

```bash
# Générez le client Prisma
npx prisma generate

# Créez/migrez la base de données
npx prisma migrate deploy

# (Optionnel) Peuplez avec des données de test
npx prisma db seed
```

#### 4. Créez le fichier `.env`

```env
# Server
PORT=3001
NODE_ENV=development

# JWT
JWT_SECRET=musia-super-secret-key-for-mvp

# Database
DATABASE_URL="file:./prisma/dev.db"

# CORS
CORS_ORIGIN=*
```

#### 5. Démarrez le serveur

```bash
npm run dev
```

Le serveur sera disponible sur `http://localhost:3001`.

---

## Configuration

### Variables d'environnement

| Variable       | Type     | Défaut                           | Description                                               |
| -------------- | -------- | -------------------------------- | --------------------------------------------------------- |
| `PORT`         | `number` | `3001`                           | Port d'écoute du serveur                                  |
| `NODE_ENV`     | `string` | `development`                    | Environnement (development/production)                    |
| `JWT_SECRET`   | `string` | `musia-super-secret-key-for-mvp` | Clé secrète pour les tokens JWT ⚠️ **À changer en prod!** |
| `DATABASE_URL` | `string` | `file:./prisma/dev.db`           | Connexion SQLite (ou PostgreSQL)                          |
| `CORS_ORIGIN`  | `string` | `*`                              | Origines CORS autorisées                                  |

### Mode développement vs production

**Développement** :

- Recharge à chaud via `nodemon`
- Logs verbeux
- CORS permissif

**Production** :

- `NODE_ENV=production`
- Minification/optimisation
- JWT secret complexe
- Authentification renforcée

---

## Structure des fichiers

```
backend/
├── src/
│   ├── app.ts              # Point d'entrée, configuration Express
│   ├── lib/
│   │   └── prisma.ts       # Client Prisma singleton
│   └── routes/
│       ├── auth.ts         # Endpoints /api/auth (login, register)
│       ├── artworks.ts     # Endpoints /api/artworks (CRUD)
│       └── trajectories.ts # Endpoints /api/trajectories (CRUD)
├── prisma/
│   ├── schema.prisma       # Définition du schéma BD (Models)
│   ├── seed.ts             # Script de peuplement (test data)
│   └── migrations/         # Historique des migrations
├── generated/
│   └── prisma/             # Code généré par Prisma (auto)
├── package.json
├── tsconfig.json
├── .env                    # Variables d'environnement
└── .gitignore

```

### Fichiers clés

#### `src/app.ts`

Configuration Express et Socket.IO :

```typescript
// Middleware CORS
// Routes REST
// Event WebSocket (Socket.IO)
// Écoute sur PORT
```

#### `prisma/schema.prisma`

Définit les modèles :

- `User` : Utilisateurs avec authentification
- `Artwork` : Tableaux/sculptures
- `Trajectory` : Parcours de visite
- `TrajectoryStep` : Étapes du parcours

#### `src/lib/prisma.ts`

Export du client Prisma singleton pour éviter les connexions multiples.

---

## Base de données (Prisma)

### Schéma Prisma

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String
  passwordHash String
  role         String   @default("ADMIN")
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Artwork {
  id          String           @id @default(cuid())
  title       String
  artist      String?
  year        String?
  collection  String?
  room        String?
  positionX   Float?
  positionY   Float?
  description String?
  imageUrl    String?
  audioUrl    String?
  steps       TrajectoryStep[]
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
}

model Trajectory {
  id                String           @id @default(cuid())
  name              String
  description       String?
  estimatedDuration Int              @default(0)
  steps             TrajectoryStep[]
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt
}

model TrajectoryStep {
  id           String     @id @default(cuid())
  trajectoryId String
  trajectory   Trajectory @relation(fields: [trajectoryId], references: [id], onDelete: Cascade)
  artworkId    String
  artwork      Artwork    @relation(fields: [artworkId], references: [id], onDelete: Cascade)
  stepOrder    Int
  stopDuration Int
}
```

### Commandes Prisma courantes

```bash
# Afficher la BD dans UI graphique
npx prisma studio

# Créer une migration après modification du schéma
npx prisma migrate dev --name "description_changement"

# Appliquer les migrations existantes
npx prisma migrate deploy

# Réinitialiser complètement la BD (⚠️ supprime les données!)
npx prisma migrate reset

# Valider le schéma Prisma
npx prisma validate
```

---

## API Endpoints

### Health Check

```http
GET /health
```

**Response** :

```json
{
  "status": "ok",
  "service": "MUSIA API Métier"
}
```

### Authentication

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password"
}
```

**Response (200 OK)** :

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "cuid123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "ADMIN"
    },
    "accessToken": "eyJhbGc.eyJpZCI6.SflKxwR"
  }
}
```

**Response (401 Unauthorized)** :

```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

#### Register (À implémenter)

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "name": "Jane Doe"
}
```

### Artworks

#### Lister tous les artworks

```http
GET /api/artworks
Authorization: Bearer <token>
```

**Response** :

```json
{
  "success": true,
  "data": [
    {
      "id": "artwork_1",
      "title": "La Nuit Étoilée",
      "artist": "Vincent van Gogh",
      "year": "1889",
      "collection": "Impressionnistes",
      "room": "Aile Ouest",
      "positionX": 100.5,
      "positionY": 200.3,
      "description": "...",
      "imageUrl": "https://...",
      "audioUrl": "https://..."
    }
  ]
}
```

#### Créer un artwork

```http
POST /api/artworks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "La Persistance de la Mémoire",
  "artist": "Salvador Dalí",
  "year": "1931",
  "collection": "Surréalisme",
  "room": "Salle 3",
  "positionX": 150.0,
  "positionY": 250.0,
  "description": "Œuvre surréaliste emblématique",
  "imageUrl": "https://...",
  "audioUrl": "https://..."
}
```

**Response** :

```json
{
  "success": true,
  "data": {
    "id": "new_artwork_id",
    "title": "La Persistance de la Mémoire",
    ...
  }
}
```

#### Récupérer un artwork

```http
GET /api/artworks/:id
Authorization: Bearer <token>
```

#### Modifier un artwork

```http
PUT /api/artworks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Titre modifié",
  "description": "Nouvelle description"
}
```

#### Supprimer un artwork

```http
DELETE /api/artworks/:id
Authorization: Bearer <token>
```

### Trajectories

#### Lister les trajectoires

```http
GET /api/trajectories
Authorization: Bearer <token>
```

**Response** :

```json
{
  "success": true,
  "data": [
    {
      "id": "traj_1",
      "name": "Parcours Impressionnistes",
      "description": "Tour des collections impressionnistes",
      "estimatedDuration": 45,
      "steps": [
        {
          "id": "step_1",
          "artworkId": "artwork_1",
          "stepOrder": 1,
          "stopDuration": 10
        }
      ]
    }
  ]
}
```

#### Créer une trajectoire

```http
POST /api/trajectories
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Nouvelle Trajectoire",
  "description": "Description détaillée",
  "estimatedDuration": 60,
  "steps": [
    {
      "artworkId": "artwork_id_1",
      "stepOrder": 1,
      "stopDuration": 15
    },
    {
      "artworkId": "artwork_id_2",
      "stepOrder": 2,
      "stopDuration": 20
    }
  ]
}
```

#### Récupérer une trajectoire

```http
GET /api/trajectories/:id
Authorization: Bearer <token>
```

#### Modifier une trajectoire

```http
PUT /api/trajectories/:id
Authorization: Bearer <token>
Content-Type: application/json
```

#### Supprimer une trajectoire

```http
DELETE /api/trajectories/:id
Authorization: Bearer <token>
```

---

## WebSockets & Real-time

### Configuration Socket.IO

Le backend expose Socket.IO sur le même port (3001). Les clients frontend se connectent et s'abonnent à des événements.

#### Client-side (Frontend)

```typescript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001', {
  auth: { token: accessToken },
});

socket.on('connect', () => {
  console.log('Connected to backend');
  socket.emit('subscribe:dashboard'); // S'abonne au flux dashboard
});

socket.on('disconnect', () => {
  console.log('Disconnected');
});
```

#### Events disponibles

- `subscribe:dashboard` : S'abonne aux mises à jour du dashboard
- `telemetry:update` : Recevoir les données de télémétrie robots
- `alert:critical` : Alertes critiques (anomalies thermiques, etc.)

### Relay depuis ROS Bridge

Les données du serveur ROS (http://localhost:8001) peuvent être relayées via Socket.IO :

```typescript
// À implémenter dans src/app.ts
io.on('connection', socket => {
  socket.on('subscribe:dashboard', () => {
    socket.join('dashboard');
  });

  // Exemple: relayer une mise à jour de position
  socket.emit('robot:position', {
    robotId: 'robot_1',
    x: 100.5,
    y: 200.3,
    timestamp: Date.now(),
  });
});
```

---

## Authentication

### Stratégie JWT

1. **Login** : Utilisateur envoie email/password
2. **Validation** : Vérification hash password avec bcryptjs
3. **Token** : Génération JWT signée avec `JWT_SECRET`
4. **Client** : Token stocké en localStorage/sessionStorage
5. **Requêtes** : Header `Authorization: Bearer <token>`

### Middleware d'authentification

À implémenter :

```typescript
// middleware/auth.ts
import jwt from 'jsonwebtoken';

export const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

### Sécurité

- JWT Secret **doit être robuste en production** (min 32 caractères)
- Tokens avec expiration (`expiresIn: "24h"`)
- Mots de passe hashés avec bcryptjs (salt rounds: 10)
- HTTPS obligatoire en production

---

## Développement

### Scripts npm

```bash
# Démarrer avec recharge à chaud
npm run dev

# Tester (À implémenter)
npm test

# Linter (À implémenter)
npm run lint
```

### Ajouter une nouvelle route

1. Créez un fichier `src/routes/newfeature.ts`
2. Définissez vos endpoints Express
3. Importez-le dans `src/app.ts`
4. Ajoutez `app.use('/api/newfeature', newfeatureRoutes)`

Exemple :

```typescript
// src/routes/newfeature.ts
import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({ message: 'Hello from new feature' });
});

export default router;
```

### Ajouter un nouveau modèle Prisma

1. Modifiez `prisma/schema.prisma`
2. Exécutez `npx prisma migrate dev --name "add_model_name"`
3. Le client Prisma se régénère automatiquement
4. Utilisez dans votre code : `prisma.modelname.findMany()`

### Debugging

#### Logs verbeux

```typescript
// src/app.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
prisma.$on('query', e => {
  console.log('Query: ' + e.query);
  console.log('Duration: ' + e.duration + 'ms');
});
```

#### Prisma Studio

```bash
npx prisma studio
# Ouvre http://localhost:5555
```

#### Vérifier les types TypeScript

```bash
npx tsc --noEmit
```

---

## Déploiement

### Migration vers PostgreSQL (Recommandé pour prod)

1. Mettez à jour `prisma/schema.prisma` :

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Mettez à jour `.env` :

```env
DATABASE_URL="postgresql://user:password@localhost:5432/musia_pgc?schema=public"
```

3. Exécutez les migrations :

```bash
npx prisma migrate deploy
```

### Déploiement Heroku / Railway / Fly.io

```bash
# Exemple Heroku
heroku create musia-backend
heroku config:set JWT_SECRET="your-super-secret-key"
git push heroku main
```

### Docker (À implémenter)

Créez un `Dockerfile` :

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate
EXPOSE 3001
CMD ["npm", "run", "dev"]
```

### Variables d'environnement en production

⚠️ **À changer absolument** :

- `JWT_SECRET` : Générez une clé robuste (min 32 caractères)
- `CORS_ORIGIN` : Spécifiez les domaines autorisés
- `NODE_ENV` : `production`
- `DATABASE_URL` : Pointez vers PostgreSQL

---

## Ressources

- [Express.js Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Socket.IO Documentation](https://socket.io/docs/)
- [JWT vs Sessions](https://www.npmjs.com/package/jsonwebtoken)

---

**Dernière mise à jour** : 2026-06-13
**Version** : 1.0.0-MVP
