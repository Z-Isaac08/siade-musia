# 🚀 Guide de Configuration et Démarrage - MUSIA PGC

**Plateforme de Gestion et de Contrôle** - Documentation d'installation et de lancement complète.

## 📋 Table des matières

1. [Architecture générale](#architecture-générale)
2. [Prérequis système](#prérequis-système)
3. [Installation du Backend](#installation-du-backend)
4. [Installation du Frontend](#installation-du-frontend)
5. [Installation du Server (ROS Bridge)](#installation-du-server-ros-bridge)
6. [Configuration des variables d'environnement](#configuration-des-variables-denvironnement)
7. [Démarrage du projet](#démarrage-du-projet)
8. [Vérification de la connectivité](#vérification-de-la-connectivité)
9. [Dépannage](#dépannage)

---

## Architecture générale

Le projet MUSIA PGC est une architecture **3-tiers distribuée** :

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)                   │
│              Dashboard de médiation & surveillance            │
│                      http://localhost:3000                    │
└────────────────────┬──────────────────────────────────────────┘
                     │
          ┌──────────┴──────────┐
          │                     │
          ▼                     ▼
   ┌──────────────┐      ┌──────────────┐
   │   Backend    │      │    Server    │
   │ (Express +   │      │   (FastAPI + │
   │  Prisma)     │      │   ROS Bridge)│
   │ :3001        │      │   :8001      │
   └──────────────┘      └──────────────┘
          │                     │
          └──────────┬──────────┘
                     │
          ┌──────────┴──────────┐
          │                     │
          ▼                     ▼
    ┌──────────────┐     ┌──────────────┐
    │   SQLite DB  │     │   Robots ROS │
    │ (Prisma ORM) │     │     Network  │
    └──────────────┘     └──────────────┘
```

### Composants :

- **Frontend** : Interface React avec Vite, Tailwind CSS 4
- **Backend** : API REST Express.js + WebSockets Socket.IO avec Prisma ORM
- **Server** : Bridge ROS/FastAPI pour communication avec la flotte de robots
- **Base de données** : SQLite via Prisma

---

## Prérequis système

### ⚠️ ATTENTION - Mode dégradé sans ROS

**Le projet FONCTIONNE sans ROS 2 installé** ✅

- Si ROS n'est pas disponible, le serveur s'exécute en **mode dégradé**
- Les endpoints `/robot/*` et `/slam/*` retournent une erreur explicite
- Les fonctionnalités frontend (Artworks, Trajectoires) fonctionnent normalement
- Idéal pour développement sans robot physique

**Pour le développement complet (avec contrôle robot)**, installez ROS 2.

### Requis pour tous les composants

- **Node.js** : v18+ ([https://nodejs.org/](https://nodejs.org/))
- **npm** ou **yarn** : Gestionnaire de paquets Node
- **Python** : v3.10+ ([https://www.python.org/](https://www.python.org/))
- **pip** : Gestionnaire de paquets Python

### Optionnel (pour ROS Bridge & Contrôle Robot)

- **ROS 2** : Distribution Humble ou ultérieure ([https://docs.ros.org/en/humble/Installation.html](https://docs.ros.org/en/humble/Installation.html))
- **rclpy** : Client ROS Python (installé via `sudo apt install python3-rclpy`)
- **geometry_msgs** : Messages ROS (installé via `sudo apt install python3-geometry-msgs`)

**Si ROS n'est pas disponible** : Le serveur fonctionne sans, mais les endpoints robot seront désactivés (voir section Dépannage).

### Outils recommandés

- **VSCode** : Éditeur de code
- **Postman** ou **Insomnia** : Tester les endpoints API
- **Git** : Contrôle de version

---

## Installation du Backend

### Étape 1 : Accédez au dossier backend

```bash
cd backend
```

### Étape 2 : Installez les dépendances Node

```bash
npm install
```

### Étape 3 : Configurez la base de données Prisma

```bash
# Générez le client Prisma
npx prisma generate

# Exécutez les migrations (crée la base de données SQLite)
npx prisma migrate deploy

# (Optionnel) Peuplez la base de données avec des données de test
npx prisma db seed
```

### Étape 4 : Créez le fichier `.env`

Créez un fichier `.env` à la racine du dossier `backend/` :

```env
# Configuration Backend
PORT=3001
NODE_ENV=development

# JWT Secret (changez en production!)
JWT_SECRET=musia-super-secret-key-for-mvp

# URL de la base de données (SQLite relatif)
DATABASE_URL="file:./prisma/dev.db"

# URL du Server ROS Bridge (optionnel)
ROS_BRIDGE_URL=http://localhost:8001

# Configuration CORS (À adapter selon vos besoins)
CORS_ORIGIN=*
```

### Étape 5 : Vérifiez l'installation

```bash
npm run dev
```

Le serveur devrait démarrer sur `http://localhost:3001` avec recharge à chaud via nodemon.

---

## Installation du Frontend

### Étape 1 : Accédez au dossier frontend

```bash
cd frontend
```

### Étape 2 : Installez les dépendances Node

```bash
npm install
```

### Étape 3 : Créez le fichier `.env` (optionnel)

Créez un fichier `.env.local` si vous avez besoin de configurations personnalisées :

```env
# Configuration Frontend
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=http://localhost:3001
VITE_ROS_BRIDGE_URL=http://localhost:8001
```

### Étape 4 : Démarrez le serveur de développement

```bash
npm run dev
```

Le dashboard sera accessible sur `http://localhost:5173` (ou le port sugéré par Vite).

### Étape 5 : (Build pour production)

```bash
npm run build
# Les fichiers optimisés seront dans le dossier 'dist/'
```

---

## Installation du Server (ROS Bridge)

### Étape 1 : Accédez au dossier server

```bash
cd server
```

### Étape 2 : Créez un environnement virtuel Python

```bash
# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### Étape 3 : Installez les dépendances Python

```bash
pip install -r requirements.txt
```

### Étape 4 : Créez le fichier `.env`

Créez un fichier `.env` à la racine du dossier `server/` :

```env
# Configuration Server/ROS Bridge
HOST=0.0.0.0
PORT=8001
ENVIRONMENT=development

# Configuration ROS (optionnel si ROS n'est pas disponible)
# ROS_DOMAIN_ID=0

# Chemins de stockage des cartes
MAPS_DIRECTORY=./maps
```

### Étape 5 : Vérifiez l'installation

```bash
# Assurez-vous que venv est activé
python main.py
```

Le serveur FastAPI sera accessible sur `http://localhost:8001` avec la documentation interactive à `http://localhost:8001/docs`.

**Note** : Si ROS n'est pas installé sur votre machine, le serveur fonctionnera en "mode dégradé" (certains endpoints retourneront une erreur ROS indisponible).

---

## Configuration des variables d'environnement

### Backend (.env)

| Variable       | Valeur par défaut                | Description                                           |
| -------------- | -------------------------------- | ----------------------------------------------------- |
| `PORT`         | `3001`                           | Port du serveur Express                               |
| `NODE_ENV`     | `development`                    | Mode d'exécution (development/production)             |
| `JWT_SECRET`   | `musia-super-secret-key-for-mvp` | Clé secrète pour les tokens JWT ⚠️ À changer en prod! |
| `DATABASE_URL` | `file:./prisma/dev.db`           | URL de connexion SQLite                               |
| `CORS_ORIGIN`  | `*`                              | Origines CORS autorisées                              |

### Frontend (.env.local)

| Variable              | Valeur par défaut           | Description          |
| --------------------- | --------------------------- | -------------------- |
| `VITE_API_URL`        | `http://localhost:3001/api` | URL de base de l'API |
| `VITE_SOCKET_URL`     | `http://localhost:3001`     | URL pour Socket.IO   |
| `VITE_ROS_BRIDGE_URL` | `http://localhost:8001`     | URL du ROS Bridge    |

### Server (.env)

| Variable         | Valeur par défaut | Description                    |
| ---------------- | ----------------- | ------------------------------ |
| `HOST`           | `0.0.0.0`         | Adresse d'écoute               |
| `PORT`           | `8001`            | Port du serveur FastAPI        |
| `ENVIRONMENT`    | `development`     | Mode d'exécution               |
| `MAPS_DIRECTORY` | `./maps`          | Dossier de stockage des cartes |

---

## Démarrage du projet

### Approche 1 : Trois terminaux distincts (Recommandé pour le développement)

**Terminal 1 - Backend** :

```bash
cd backend
npm install  # Si pas déjà fait
npm run dev
# Écoute sur http://localhost:3001
```

**Terminal 2 - Frontend** :

```bash
cd frontend
npm install  # Si pas déjà fait
npm run dev
# Disponible sur http://localhost:5173
```

**Terminal 3 - Server/ROS Bridge** :

```bash
cd server
source venv/bin/activate  # ou .\venv\Scripts\Activate.ps1 sur Windows
python main.py
# Écoute sur http://localhost:8001
```

### Approche 2 : Via script bash/PowerShell (Optionnel)

Vous pouvez créer un script pour lancer les trois services en parallèle :

**Windows (PowerShell) - `start-all.ps1`** :

```powershell
# Backend
Start-Process -NoNewWindow -FilePath "powershell" -ArgumentList "cd backend; npm run dev"

# Frontend
Start-Process -NoNewWindow -FilePath "powershell" -ArgumentList "cd frontend; npm run dev"

# Server
Start-Process -NoNewWindow -FilePath "powershell" -ArgumentList "cd server; .\venv\Scripts\Activate.ps1; python main.py"
```

**macOS/Linux - `start-all.sh`** :

```bash
#!/bin/bash

cd backend && npm run dev &
cd ../frontend && npm run dev &
cd ../server && source venv/bin/activate && python main.py &

echo "✅ Tous les services sont en cours de démarrage..."
```

---

## Vérification de la connectivité

### Checklist de démarrage

Une fois tous les services lancés, vérifiez :

#### 1️⃣ Backend API

```bash
curl http://localhost:3001/health
# Résultat attendu:
# {"status":"ok","service":"MUSIA API Métier"}
```

#### 2️⃣ Server/ROS Bridge

```bash
curl http://localhost:8001/docs
# Devrait ouvrir la documentation Swagger de FastAPI
```

#### 3️⃣ Frontend

- Ouvrez un navigateur et allez à `http://localhost:5173`
- Vous devriez voir la page de login
- Les websockets et connexion Socket.IO doivent être établies (vérifiez la console du navigateur)

#### 4️⃣ Vérifiez les connexions WebSocket

Dans la console du navigateur (F12) :

```javascript
// Devrait afficher des messages de connexion réussis:
// ✅ [Socket.IO] Connected to Express Backend
// ✅ [Rosbridge] Connected to ROS Bridge (si ROS est disponible)
```

---

## Dépannage

### ❌ Port déjà en utilisation

**Symptôme** : `EADDRINUSE: address already in use :::3001`

**Solution** :

```bash
# Trouvez le processus utilisant le port
# Windows
netstat -ano | findstr :3001

# macOS/Linux
lsof -i :3001

# Terminez le processus (remplacez PID par l'ID du processus)
# Windows
taskkill /PID <PID> /F

# macOS/Linux
kill -9 <PID>
```

### ❌ Module non trouvé (Frontend/Backend)

**Symptôme** : `Cannot find module '@prisma/client'`

**Solution** :

```bash
# Réinstallez les dépendances
npm install

# Regénérez les fichiers Prisma
npx prisma generate
```

### ❌ Erreur de base de données

**Symptôme** : `SQLITE_CANTOPEN: unable to open database file`

**Solution** :

```bash
# Créez le dossier prisma s'il n'existe pas
mkdir -p prisma

# Réexécutez les migrations
npx prisma migrate deploy

# Ou réinitialisez complètement (⚠️ supprime les données)
npx prisma migrate reset
```

### ❌ ROS Bridge indisponible

**Symptôme** : `Error: ECONNREFUSED 127.0.0.1:8001`

**Solution** :

- Si ROS n'est pas installé, le server fonctionne sans (mode dégradé)
- Les endpoints ROS retourneront une erreur explicite
- Continuez avec les autres fonctionnalités (artworks, trajectoires, etc.)

### ❌ CORS erreur

**Symptôme** : `Access to XMLHttpRequest has been blocked by CORS`

**Solution** :

- Vérifiez que le backend a `CORS_ORIGIN=*` dans son `.env`
- Redémarrez le backend
- Videz le cache du navigateur (Ctrl+Shift+Delete)

### ❌ Prisma Studio ne s'ouvre pas

**Solution** :

```bash
cd backend
npx prisma studio
# Devrait ouvrir http://localhost:5555
```

---

## 📚 Documentation supplémentaire

- [Backend - README complet](./backend/README.md)
- [Frontend - README complet](./frontend/README.md)
- [Server/ROS Bridge - README complet](./server/README.md)
- [API & WebSockets](./api_et_websockets.md)

---

## 📞 Support et Contact

Pour toute question ou problème :

1. Consultez les READMEs spécifiques à chaque composant
2. Vérifiez les logs des terminaux pour les erreurs
3. Consultez la documentation officielle :
   - [Express.js](https://expressjs.com/)
   - [Prisma](https://www.prisma.io/docs/)
   - [React](https://react.dev/)
   - [FastAPI](https://fastapi.tiangolo.com/)

---

**Dernière mise à jour** : 2026-06-13
**Version** : 1.0.0-MVP
