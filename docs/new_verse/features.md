# Cahier des charges — Fonctionnalités
## Robot Guide MUSIA — Spécification complète

**Version** : 2.0  
**Date** : 2025  
**Robot** : MUSIA — robot guide physique opérationnel

---

## 1. Contexte & objectifs

MUSIA est un robot guide de musée physique équipé de :
- **Navigation autonome** : Lidar LD19, IMU MPU-6050, SLAM (slam_toolbox)
- **Communication** : Arduino bridge ROS 2, rosbridge WebSocket
- **Vision** : Computer vision (détection personnes, reconnaissance visages)
- **Audio** : Synthèse vocale, narratifs multi-langues

L'interface d'administration permet au personnel du musée de gérer l'ensemble du système sans accès direct à la ligne de commande ROS.

---

## 2. Utilisateurs & rôles

| Rôle | Profil | Accès |
|---|---|---|
| **Admin** | Responsable technique | Accès complet |
| **Manager** | Responsable musée / curateur | Contenu + planification + rapports |
| **Operator** | Agent d'accueil / guide | Supervision + téléopération |
| **Viewer** | Directeur / consultant | Lecture seule dashboard |

---

## 3. Fonctionnalités par module

---

### MODULE 1 — Authentification

**Priorité : Critique**

**Connexion :**
- Formulaire email + mot de passe
- Validation côté client (Zod) et serveur
- JWT access token (15 min) + refresh token httpOnly cookie (7 jours)
- Option "Se souvenir de moi" (étend la durée du refresh)
- Messages d'erreur explicites sans révéler si l'email existe

**Sécurité de session :**
- Déconnexion automatique après 30 min d'inactivité
- Refresh automatique du token en arrière-plan (intercepteur Axios)
- Déconnexion multi-onglets synchronisée
- Log des connexions (IP, horodatage, succès/échec)

**Réinitialisation mot de passe :**
- Envoi lien temporaire (1h) par email
- Formulaire nouveau mot de passe avec confirmation
- Invalidation de toutes les sessions actives après réinitialisation

---

### MODULE 2 — Dashboard

**Priorité : Haute**

Vue d'ensemble accessible dès la connexion, actualisée en temps réel.

**Widget Statut Robot** (Socket.IO + roslibjs) :
- État : En visite / En attente / En cartographie / Erreur / Déconnecté
- Batterie : barre de progression + pourcentage (depuis `/battery` ROS)
- Qualité connexion rosbridge : Excellente / Dégradée / Perdue
- Visite en cours : nom du trajet, nombre de visiteurs, temps restant
- Dernière position connue

**Widget Position Robot** :
- Plan du musée (PNG) avec position live depuis `/odom` ROS
- Mise à jour en temps réel (10 Hz)
- Indicateur de direction (flèche d'orientation)

**Widget Statistiques du jour** :
- Nombre de visites complétées
- Nombre d'interactions NLP
- Temps actif robot
- Nombre d'œuvres présentées

**Widget Graphique 7 jours** (Recharts) :
- Visites par jour
- Filtres : cette semaine, ce mois, personnalisé

**Widget Interactions récentes** :
- 5 dernières questions posées au chatbot
- Horodatage, œuvre concernée
- Lien vers le détail

**Widget Alertes** :
- Batterie faible (seuil configurable, défaut 20%)
- Robot déconnecté de ROS
- Maintenance programmée
- Erreur SLAM

---

### MODULE 3 — Gestion des Œuvres

**Priorité : Haute**

**Vue liste :**
- Affichage en grille (cartes) ou tableau
- Recherche full-text : titre, artiste, code, description
- Filtres cumulables : collection, période, salle, étage, statut
- Tri : alphabétique, date d'ajout, dernière modification
- Pagination : 20 œuvres par page
- Actions rapides : éditer, dupliquer, supprimer (avec confirmation)
- Export CSV de la liste filtrée

**Formulaire œuvre — Onglet Informations :**
- Code unique (format ART-AAAA-NNN, auto-incrémenté)
- Titre (obligatoire)
- Artiste (obligatoire)
- Année / période de création
- Collection : Permanent / Temporaire / Prêt
- Période artistique (Renaissance, Baroque, etc.)
- Style, technique, dimensions
- Description longue (éditeur texte riche)
- Upload image : drag & drop, preview, recadrage basique

**Formulaire œuvre — Onglet Contenus narratifs :**
- 4 versions : Standard (2 min), Détaillé (5 min), Enfants, Expert
- 4 langues : Français, Anglais, Espagnol, Allemand
- Par version/langue : éditeur texte + upload fichier audio MP3
- Lecteur audio inline pour prévisualiser
- Durée auto-détectée depuis le fichier audio
- Section FAQ : liste de questions/réponses, réordonnables, CRUD inline

**Formulaire œuvre — Onglet Localisation :**
- Salle (liste déroulante depuis les zones de la carte active)
- Étage
- Position X/Y en mètres (coordonnées map frame ROS)
- Orientation en degrés (0–360)
- Prévisualisation : point sur le plan miniature du musée
- Bouton "Pointer sur la carte" : clic sur la carte pour définir la position

---

### MODULE 4 — Gestion des Trajets

**Priorité : Haute**

**Vue liste :**
- Cartes de trajet : nom, durée, nombre d'œuvres, difficulté, statut
- Badge "Défaut" sur le trajet par défaut
- Actions : Démarrer immédiatement, Éditer, Dupliquer, Supprimer, Définir défaut
- Filtres : actif/inactif, thématique, durée

**Éditeur de trajet :**

*Informations générales :*
- Nom (obligatoire)
- Description, thématique
- Durée estimée (calculée automatiquement)
- Niveau de difficulté : Tous publics / Enfants / Expert
- Nombre max de visiteurs
- Langue principale

*Étapes (drag & drop) :*
- Recherche et ajout d'œuvres
- Réordonnancement par glisser-déposer (dnd-kit)
- Par étape : durée d'arrêt, version narrative, notes pour l'opérateur
- Calcul automatique : durée totale, distance parcourue
- Validation : alerte si œuvre sans narratif dans la langue choisie

*Prévisualisation carte :*
- Affichage du trajet sur le plan du musée
- Numérotation des étapes
- Flèches de déplacement entre étapes
- Bouton "Simuler" : animation du parcours

---

### MODULE 5 — Cartographie SLAM

**Priorité : Haute** (robot physique opérationnel)

**Objectif** : Permettre la création et la mise à jour de la carte du musée directement depuis l'interface, sans ligne de commande.

**Page dédiée `/robot/slam` :**

*Lancement de session :*
- Bouton `▶ Démarrer session SLAM` → appelle `POST /slam/start` sur FastAPI
- Lance `slam_toolbox online_async_launch.py`
- Indicateur de statut : En attente / Démarrage / Actif / Erreur

*Visualisation temps réel :*
- Canvas HTML5 s'abonnant à `/map` (OccupancyGrid via roslibjs)
- Rendu : blanc = libre, noir = obstacle, gris = inexploré
- Superposition scan lidar (`/scan`) en points rouges semi-transparents
- Position robot (`/odom`) en point bleu avec flèche d'orientation
- Zoom / pan sur la carte
- Résolution et dimensions affichées

*Téléopération pendant le SLAM :*
- Joystick virtuel identique à la page Robot
- Slider de vitesse (0.1 → 0.3 m/s, réduit pour le SLAM)
- Bouton STOP toujours visible

*Sauvegarde :*
- Bouton `💾 Sauvegarder la carte` → appelle `POST /slam/save`
- Nommage automatique : `map_AAAA-MM-JJ_HHMMSS`
- Possibilité de renommer
- Confirmation avant d'activer comme carte principale

*Historique des cartes :*
- Liste des cartes sauvegardées avec prévisualisation miniature
- Bouton "Activer" pour définir la carte utilisée en production
- Téléchargement des fichiers `.pgm` + `.yaml`

**Critères de qualité de carte :**
- Indicateurs live : nombre de cellules explorées, cohérence (pas de zones dupliquées)
- Alerte si dérive excessive détectée (déformation visible)
- Recommandation : faire un tour complet avant de sauvegarder

---

### MODULE 6 — Contrôle Robot

**Priorité : Haute**

**Page `/robot` — Vue opérateur :**

*Plan temps réel :*
- Plan du musée PNG (depuis carte active) avec Leaflet CRS.Simple
- Position robot live depuis `/odom` (point animé)
- Orientation (flèche)
- Points lidar `/scan` superposés (optionnel, activable)
- Clic sur une œuvre pour afficher ses infos

*Téléopération :*
- Boutons directionnels : avant / arrière / gauche / droite / stop
- Raccourcis clavier : Z/Q/S/D ou flèches, Espace = STOP
- Slider vitesse avec étiquette (lent / normal)
- Indicateur de latence (temps de réponse rosbridge)
- **Bouton STOP d'urgence** : prominent, rouge, toujours accessible

*Sécurités UI :*
- Bannière rouge si rosbridge déconnecté — téléopération désactivée
- Désactivation automatique des commandes si pas de signal en retour depuis 3s
- Confirmation avant passage en mode automatique
- Log de chaque commande envoyée

*Panneau état :*
- Topics ROS actifs avec indicateur Hz (vert > 5 Hz, orange < 5 Hz, rouge = 0)
- `/scan` : ✅ 9.8 Hz
- `/odom` : ✅ 10.2 Hz
- `/imu` : ✅ 100 Hz
- Batterie (depuis `/battery`)
- Température IMU

*Logs temps réel :*
- Flux des événements robot (connexions, commandes, erreurs)
- Filtres : tous / erreurs / commandes / ROS
- Export des logs sur période

---

### MODULE 7 — Programmation des Visites

**Priorité : Moyenne**

**Calendrier :**
- Vue mensuelle et hebdomadaire
- Code couleur par trajet
- Statuts visuels : Planifié / En cours / Terminé / Annulé

**Création d'une visite :**
- Sélection trajet
- Date + heure de début
- Récurrence optionnelle (iCal RRULE) : quotidien, hebdomadaire, personnalisé
- Nombre de visiteurs attendus

**Validations automatiques :**
- Détection conflit (chevauchement de créneaux)
- Alerte batterie insuffisante (durée trajet > batterie estimée disponible)
- Alerte si trajet contient des œuvres sans narratif dans la langue choisie

---

### MODULE 8 — Rapports & Analytics

**Priorité : Moyenne**

**Filtres :**
- Période : aujourd'hui / semaine / mois / personnalisé
- Trajet, salle, artiste, période artistique

**KPIs affichés :**
- Visites totales & tendance
- Durée moyenne des visites
- Interactions NLP totales
- Questions sans réponse (taux d'échec chatbot)
- Temps actif robot / temps total
- Œuvres les plus présentées (top 10)
- Questions les plus posées (top 10)
- Carte de chaleur des zones visitées

**Exports :**
- CSV : données brutes filtrées
- Excel : rapport mis en forme avec graphiques
- PDF : rapport exécutif avec visualisations

---

### MODULE 9 — Paramètres

**Priorité : Basse (mais nécessaire au lancement)**

**Onglet Robot :**
- Vitesse maximale (m/s) — clampée dans FastAPI indépendamment
- Distance de sécurité (m) — paramètre slam_toolbox
- Volume audio (%)
- Timeout inactivité (minutes)
- URL rosbridge (ws://IP:9090) — modifiable sans redéploiement
- URL FastAPI ROS bridge — modifiable sans redéploiement

**Onglet Utilisateurs (Admin uniquement) :**
- Liste des utilisateurs avec rôle
- Créer / modifier / désactiver un compte
- Réinitialiser le mot de passe d'un utilisateur

**Onglet Notifications :**
- Seuil batterie faible (défaut 20%)
- Email de notification pour alertes critiques
- Activer/désactiver chaque type d'alerte

---

## 4. Intégration ROS — détail technique

### Topics consommés par l'interface

| Topic ROS | Type | Usage interface |
|---|---|---|
| `/scan` | `sensor_msgs/LaserScan` | Superposition lidar sur carte |
| `/odom` | `nav_msgs/Odometry` | Position robot temps réel |
| `/imu` | `sensor_msgs/Imu` | Orientation, panneau état |
| `/map` | `nav_msgs/OccupancyGrid` | Canvas SLAM |
| `/battery` | `std_msgs/Float32` | Indicateur batterie |
| `/ultrasonic_distance` | `std_msgs/Float32` | Proximité obstacles |

### Topics publiés par l'interface

| Topic ROS | Type | Usage |
|---|---|---|
| `/cmd_vel` | `geometry_msgs/Twist` | Téléopération (via roslibjs direct) |

### Processus ROS gérés par FastAPI

| Processus | Commande | Déclenché par |
|---|---|---|
| slam_toolbox | `ros2 launch slam_toolbox online_async_launch.py` | POST /slam/start |
| map_saver | `ros2 run nav2_map_server map_saver_cli -f [path]` | POST /slam/save |
| ldlidar | `ros2 launch ldlidar_stl_ros2 ld19.launch.py` | Optionnel : POST /robot/start-lidar |

---

## 5. Prérequis système

### Côté robot (Raspberry Pi / PC embarqué)

- ROS 2 Humble
- `slam_toolbox`, `nav2_map_server` installés
- `rosbridge_suite` installé et démarré (`ros2 launch rosbridge_server rosbridge_websocket_launch.xml`)
- FastAPI ROS Bridge démarré (`uvicorn main:app --host 0.0.0.0 --port 8001`)
- Robot et serveur sur le même réseau local

### Côté serveur

- Node.js 18+
- Python 3.10+
- PostgreSQL 15+
- Redis 7+
- Accès réseau au robot (IP fixe ou mDNS)

---

## 6. Planning de développement (8 semaines)

### Semaine 1 — Fondations

**Backend :**
- Setup Express + Prisma + PostgreSQL
- Modèles User, Artwork, Trajectory
- Auth complet (login, refresh, logout, reset)
- Middleware JWT + RBAC

**Frontend :**
- Setup Next.js 14 + TailwindCSS + TypeScript
- Pages login + reset-password
- Layout principal + sidebar + routes privées
- Service Axios + intercepteur JWT

**Livrable :** Authentification fonctionnelle end-to-end

---

### Semaine 2 — Œuvres

**Backend :**
- CRUD complet Artwork + NarrativeContent + FAQ
- Upload image (multer)
- Pagination, recherche, filtres

**Frontend :**
- Page liste œuvres + filtres + pagination
- Formulaire ajout/édition (3 onglets)
- Upload image drag & drop
- Gestion narratifs inline

**Livrable :** CRUD œuvres complet

---

### Semaine 3 — Trajets

**Backend :**
- CRUD Trajectory + TrajectoryStep
- Validation, calcul durée, duplication

**Frontend :**
- Page liste trajets
- Éditeur avec drag & drop (dnd-kit)
- Prévisualisation carte statique (Leaflet CRS.Simple + plan PNG)

**Livrable :** Gestion trajets fonctionnelle

---

### Semaine 4 — Dashboard + Socket.IO

**Backend :**
- Routes analytics (KPIs, 7 jours)
- Setup Socket.IO + events robot:status, interaction:new, alert

**Frontend :**
- Dashboard complet (tous les widgets)
- Connexion Socket.IO (SocketProvider)
- Graphiques Recharts

**Livrable :** Dashboard temps réel opérationnel

---

### Semaine 5 — Contrôle Robot + roslibjs

**FastAPI :**
- Setup rclpy + endpoints /robot/move, /robot/stop, /robot/status
- Topics read (/odom, /battery, /scan)

**Frontend :**
- RosbridgeProvider + gestion connexion/reconnexion
- Page /robot : carte + joystick + raccourcis clavier + TopicsMonitor
- Bannière déconnexion + sécurités UI

**Livrable :** Téléopération fonctionnelle

---

### Semaine 6 — SLAM

**FastAPI :**
- Endpoints /slam/start, /slam/stop, /slam/save, /slam/status
- Gestion processus subprocess

**Frontend :**
- Page /robot/slam
- SlamCanvas (Canvas OccupancyGrid temps réel)
- Superposition /scan + /odom
- Contrôles session SLAM
- Historique cartes sauvegardées

**Livrable :** Session cartographie SLAM depuis l'interface

---

### Semaine 7 — Programmation + Rapports

**Backend :**
- CRUD ScheduledVisit + détection conflits
- Routes analytics avancées
- Exports CSV / PDF / Excel

**Frontend :**
- Page Schedule (calendrier + formulaire)
- Page Reports (graphiques + filtres + exports)

**Livrable :** Scheduling et rapports

---

### Semaine 8 — Finalisation

**Backend :**
- Routes settings (users, robot-config, notifications)
- Optimisations, logs, monitoring

**Frontend :**
- Page Settings complète
- Polish UI/UX global
- Gestion d'erreurs globale
- Raccourcis clavier téléopération

**Toute l'équipe :**
- Tests end-to-end (Playwright)
- Tests unitaires services critiques
- Documentation utilisateur
- Guide déploiement

**Livrable :** Interface admin complète et livrée

---

## 7. Périmètre — Ce qui est hors scope (v1)

- Navigation autonome Nav2 (viendra après validation SLAM)
- Reconnaissance faciale automatique (infrastructure CV prête, UI v2)
- Application mobile visiteurs
- Multi-robots
- Streaming vidéo caméra dans l'interface
- Contrôle vocal depuis l'interface admin

---

## 8. Critères de recette

| Critère | Condition |
|---|---|
| Auth | Login + refresh + logout fonctionnels, routes protégées |
| CRUD œuvres | Créer, modifier, supprimer avec upload image + audio |
| CRUD trajets | Créer + drag & drop + prévisualisation carte |
| Dashboard | Toutes les données temps réel affichées, < 2s de latence |
| Téléopération | Robot se déplace depuis l'interface, STOP immédiat |
| SLAM | Carte se construit en temps réel, sauvegarde fonctionnelle |
| Scheduling | Planifier une visite, détection de conflit |
| Rapports | Export CSV et PDF fonctionnels |
| Sécurité | Aucun endpoint accessible sans auth, RBAC respecté |
| Performance | Dashboard < 2s chargement, Canvas SLAM > 1 FPS |
