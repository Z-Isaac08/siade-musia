# Installation du Frontend - Plateforme de Gestion et de Contrôle (PGC)

Ce guide détaille la procédure d'installation manuelle du frontend (React, Vite, Tailwind CSS) pour la PGC.

## Prérequis

- Node.js (version 20+ recommandée)
- npm (installé automatiquement avec Node.js)

## Étapes d'installation

1. **Accéder au répertoire du frontend**
   Depuis la racine du projet, naviguez dans le dossier de l'interface :
   ```bash
   cd frontend
   ```

2. **Installer les dépendances**
   Exécutez la commande suivante pour récupérer les bibliothèques nécessaires à l'application :
   ```bash
   npm install
   ```

3. **Environnement**
   Vérifiez s'il y a un fichier `.env.example` dans ce dossier. Si oui, copiez-le en le renommant `.env` pour pouvoir paramétrer l'URL du Backend (par exemple l'URL des WebSockets).

4. **Lancer le serveur de développement**
   Une fois l'installation achevée, démarrez Vite :
   ```bash
   npm run dev
   ```

5. **Accéder à l'application**
   Ouvrez un navigateur web et rendez-vous à l'adresse indiquée en sortie de commande (le plus souvent `http://localhost:5173`).

## Commandes NPM Utiles

- `npm run dev` : Lance l'environnement local de dev.
- `npm run build` : Compile le code TypeScript vers une version de production.
- `npm run preview` : Lance un serveur local pour vérifier le build.
- `npm run lint` : Lance l'analyse de styles de code avec ESLint.
