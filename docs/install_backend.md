# Installation du Backend - Plateforme de Gestion et de Contrôle (PGC)

Ce guide détaille la configuration et l'installation manuelle de l'API / serveur WebSockets pour la PGC. Le Backend est construit avec FastAPI et repose sur Python.

## Prérequis

- Python (version 3.10 ou hérite)
- PostgreSQL (pour le système de base de données, à installer et exécuter)

## Étapes d'installation

1. **Accéder au répertoire du Backend**
   À la racine de la structure du projet, placez-vous dans le répertoire serveur :
   ```bash
   cd server
   ```

2. **Créer l'environnement virtuel (`venv`)**
   Pour ne pas interférer avec l'OS, il faut isoler les bibliothèques et librairies Python :
   ```bash
   python -m venv venv
   ```

3. **Activer l'environnement Python**
   Il faut sourcer l'environnement chaque fois que l'on travaille sur le micro-service Backend.
   - **Sur OS Windows :**
     ```powershell
     .\venv\Scripts\activate
     ```
   - **Sur macOS ou Linux :**
     ```bash
     source venv/bin/activate
     ```

4. **Installer les dépendances globales du projet**
   (Votre CLI devrait maintenant afficher le tag `(venv)` sur la ligne de commande)
   ```bash
   pip install -r requirements.txt
   ```

5. **Paramétrer le fichier de configuration local**
   Un fichier d'exemple est déjà présent. Copiez et renommez le pour adapter les valeurs :
   ```powershell
   copy .env.example .env
   # Puis modifiez DB_URL et autres configurations secrètes
   ```

6. **Migrations Alembic (Base de données)**
   Si vous souhaitez structurer votre BDD, appliquez les migrations existantes :
   ```bash
   alembic upgrade head
   ```

7. **Génération des données de test (Seed)**
   Pour initialiser la base avec des robots, des alertes de test et les comptes par défaut (Admin / Opérateur), lancez le script de *seeding* :
   ```bash
   python db/seed.py
   ```
   *(Identifiants crées : `admin` / `admin_pgc_2026` & `operator1` / `op_pgc_2026`)*

8. **Démarrage de l'API (FastAPI)**
   Tout est prêt. Démarrez l'API locale en utilisant Uvicorn :
   ```bash
   uvicorn main:app --reload
   ```

L'API est désormais fonctionnelle sur `http://localhost:8000`.
La documentation Swagger interactive pour vérifier les endpoints REST se trouve à l'URL : `http://localhost:8000/docs`.
