# Plateforme de Gestion et de Contrôle (PGC) 🤖

Bienvenue sur le dépôt de la Plateforme de Gestion et de Contrôle, un tableau de bord haute performance conçu pour la supervision centralisée d'une flotte de robots de surveillance (orientée Datacenters, locaux industriels, etc.).

Le système permet de collecter en temps réel la télémétrie des robots (positions, batterie, statut) et d'afficher les alertes critiques (anomalies thermiques, intrusions, défaillances) sur une interface moderne et réactive.

---

## 🏗️ Architecture du Projet

Le projet est divisé en deux micro-services principaux :

1. **/frontend** : Le tableau de bord utilisateur (Dashboard). Construit avec **React**, **Vite**, **TypeScript** et **Tailwind CSS 4**. Il s'abonne aux WebSockets pour refléter la donnée en direct.
2. **/server** : Le Backend & l'API. Construit avec **Python 3.10+**, **FastAPI**, **SQLAlchemy** et **Alembic** (pour gérer les bases de données PostgreSQL). Il gère l'historique étendu et pousse les données live via le `ConnectionManager` WSS.

---

## 📚 Documentation Technique

Toute la documentation d'architecture et de lancement se trouve dans le sous-dossier `docs/`. Nous vous invitons à les lire dans cet ordre pour démarrer le projet :

1. [**Architecture et API** (`docs/api_et_websockets.md`)](docs/api_et_websockets.md) : Comprendre comment le Web et le Backend communiquent en double-flux (REST HTTP + WebSockets).
2. [**Installation de l'API / Base de données** (`docs/install_backend.md`)](docs/install_backend.md) : Guide pas à pas pour créer l'environnement virtuel Python, installer les librairies et initialiser le serveur.
3. [**Installation du Tableau de Bord** (`docs/install_frontend.md`)](docs/install_frontend.md) : Guide rapide pour la dépendance de nœuds (Node/npm), le lancement de Vite et l'accès à l'interface.

---

## 🚀 Démarrage Rapide (Checklist)

Si vous clônez ce dépôt pour la première fois, assurez vous de :
- Ne pas commiter les environnements virtuels ou les dépendances (`node_modules/`, `venv/`). Le fichier `.gitignore` inclus gère cela.
- Demander ou créer les fichiers `.env` contenant les configurations locales (depuis les templates `.env.example`).
- Démarrer le projet sous forme de 2 terminaux distincts : 
  - Terminal 1 : `./server` -> `uvicorn main:app --reload`
  - Terminal 2 : `./frontend` -> `npm run dev`

---
*Projet propulsé et maintenu pour le suivi robotique de haute sensibilité.*
