Rapport d'Analyse Détaillé : Projet PGC / Protocole MUSIA-V1
1. Vue d'Ensemble du Projet
La Plateforme de Gestion et de Contrôle (PGC), conçue sous le nom de code Protocole MUSIA-V1, est une console de supervision et de contrôle temps réel pour une flotte de robots guides et de sécurité autonomes opérant dans un espace muséal (ex. Musée des Civilisations).

Le système assure la médiation culturelle interactive auprès des visiteurs (interactions vocales/textuelles assistées par IA) tout en garantissant la surveillance du site (télémétrie en direct, gestion d'alertes de sécurité et de santé des unités).

2. Architecture Technique
Le projet adopte une architecture découplée et orientée événements :

mermaid
graph TD
    subgraph Client [Console Frontend React]
        WSC[useWebSocket.ts] --> Zustand[Stores Zustand]
        Zustand --> UI[Interface Utilisateur]
        UI --> Map[Blueprint2D SVG]
    end
    subgraph Backend [Serveur FastAPI]
        Router[API REST Routers]
        WSH[WS Hub / ConnectionManager]
        Sim[Digital Twin Simulator]
        DB[(Base de données SQLite/PG)]
    end
    WSC <-->|Liaison WebSocket Persistante| WSH
    UI <-->|Appels REST HTTP /api/v1| Router
    Sim -->|Position & Batterie 1Hz| WSH
    Sim -->|Écritures Télémétrie| DB
    Router <-->|ORM SQLAlchemy| DB
Backend : FastAPI (Python), SQLAlchemy (ORM), Alembic (Migrations de schéma de base de données).
Frontend : React (TypeScript), Vite (Build tool), Tailwind CSS (Mise en page), Zustand (Gestion de l'état), Framer Motion (Micro-animations de transition), Lucide-React (Système d'icônes).
3. Analyse Détaillée des Composants
A. Documentation & Déploiement (docs/)
Les spécifications et manuels d'installation guident la configuration de l'infrastructure :



api_et_websockets.md
 : Définit le périmètre complet des API REST et de la communication bidirectionnelle en WebSockets (ws://localhost:8000/api/v1/realtime/ws/{client_id}).


install_backend.md
 : Détaille l'initialisation du backend (gestion de l'environnement virtuel, installation des dépendances du fichier requirements.txt, migrations de base de données, seeding initial).


install_frontend.md
 : Procédure d'installation et d'exécution du serveur de développement Vite (npm run dev) pour l'interface.
B. Serveur Backend (server/)
1. Point d'Entrée et Middlewares
Le fichier 

main.py
 orchestre le démarrage du serveur FastAPI et met en place des middlewares de sécurité et d'audit définis dans 

middlewares.py
 :

GlobalExceptionMiddleware : Capture les exceptions système pour éviter les pannes fatales et renvoie des erreurs JSON normalisées.
CSRFMiddleware : Sécurité contre le cross-site request forgery via une double soumission de cookie et d'en-tête HTTP.
AuditMiddleware : Enregistre automatiquement les traces de requêtes d'accès HTTP dans le journal de la base de données.
2. Modèles de Base de Données
Le fichier 

models.py
 contient la structure relationnelle de l'application :

User : Gestion des comptes (administrateurs et opérateurs).
Robot : État général des unités (Nom, Modèle, Statuts : idle, active, charging, maintenance, Batterie).
Telemetry : Coordonnées cartographiques 3D (pos_x, pos_y, pos_z) et ressources matérielles (CPU, RAM).
Alert : Journal d'incidents catégorisés (HEALTH ou SECURITY) et gradés par gravité.
Artwork & Narration : Catalogue d'œuvres géolocalisées avec versions d'explications configurables (STANDARD, KIDS, EXPERT, FAST).
Tour : Itinéraires regroupant des œuvres dans un ordre de visite défini.
Interaction : Historique des échanges de questions-réponses des visiteurs.
3. Jumeau Numérique et Simulation Temps Réel
La simulation dans 

simulator.py
 reproduit le comportement physique de la flotte à une fréquence de 1Hz :

Calcul des Trajectoires : Les robots se déplacent de façon déterministe entre plusieurs points de passage (Waypoints) définissant les galeries d'exposition.
Évitement de Collision : Implémente des bulles de sécurité spatiale (SAFETY_RADIUS = 0.8). En cas d'intersection de trajectoires futures, l'unité de priorité inférieure s'arrête temporairement (Halt).
Injection d'Alertes Aléatoires : Simule 3% de chances à chaque cycle de déclencher une défaillance matérielle (Lidar dégradé, surchauffe batterie) ou une alerte de sécurité du site (intrusion de personnel non autorisé, coupure réseau).
Seeding de Données : Le fichier 

seed.py
 préconfigure les guides culturels (CIV-01 "Guide Ebrie", CIV-02 "Guide Baoule", CIV-03 "Guide Senoufo") et les œuvres associées (ex. Masque Zaouli, Statue Akwaba, Pagne Kita).
4. Hub de WebSockets (WSS)
Défini dans 

websocket.py
, la classe ConnectionManager stocke les sockets clients actifs et diffuse (méthode broadcast()) les trames asynchrones d'événements (ROBOT_MOVE et ALERT) vers l'ensemble des consoles connectées.

C. Console Opérateur (frontend/)
Le frontend propose une interface immersive de style "cyber-industriel" en mode sombre avec des accents cyan et rouge :

Moteur de Synchronisation (

useWebSocket.ts
) : Établit la liaison WebSocket au démarrage, capture les flux JSON entrants et déclenche les mutations des stores globaux Zustand.
Plan d'Étage Interactif 2D (

Blueprint2D.tsx
) :
Affiche un plan de masse vectoriel (SVG) structuré par secteurs d'exposition (Secteur Masques et Statues, Secteur Histoire et Archéologie).
Les robots y glissent de manière fluide avec des effets de halo lumineux pulsés et des couleurs signalétiques selon leur statut (cyan pour actif, jaune pour charge, gris pour maintenance).
Les œuvres d'art sont représentées par des repères colorés selon leur nature matérielle (bois/masques en marron, textiles en vert).
Tableau de Bord Principal (

App.tsx
) : Structure la console en divisant l'écran entre la cartographie SVG interactive, la fiche détaillée de l'unité sélectionnée et le flux de discussion des visiteurs (

InteractionFeed.tsx
).
Gestion d'Incidents (

AlertsPage.tsx
) : Permet aux opérateurs de filtrer, d'inspecter et d'acquitter manuellement (résoudre) les alertes d'anomalies remontées par les machines.
Gestion de Flotte et Inventaires (

FleetPage.tsx
, 

ArtworksPage.tsx
, 

ToursPage.tsx
) : Fournit des indicateurs clés (KPIs) de performance énergétique (moyenne de charge de la flotte) et des formulaires d'administration des parcours thématiques ainsi que le catalogage RFID des œuvres.
4. Analyse des Flux Critiques
Flux de Déplacement en Temps Réel
[Simulator Loop 1Hz] -> Enregistre la télémétrie en BDD
                    -> Envoie ROBOT_MOVE au Hub WebSocket (websocket.py)
                    -> Diffusion Broadcast aux clients Web
                    -> Réception par useWebSocket.ts
                    -> Mutation de l'état dans useRobots.ts
                    -> Rendu animé automatique de l'icône dans Blueprint2D.tsx
Flux de Gestion d'Alertes et Auto-Résolution
Une alerte critique est générée par le simulateur ou par appel HTTP POST /api/v1/alerts/.
Le backend pousse instantanément la notification ALERT sur le WebSocket.
L'opérateur la reçoit et l'acquitte via l'interface du journal des incidents, ce qui déclenche une requête PATCH /api/v1/alerts/{id}/resolve (authentifiée par l'utilisateur connecté).
L'opération de résolution est enregistrée de manière immuable dans l'historique d'audit (AuditLog) à des fins de traçabilité.
Auto-résolution intégrée : Si un robot émet un message contenant "OK" ou "RESOLVED", le serveur clôture automatiquement les alertes antérieures de même source.
Summary of Work
I have reviewed the entire project source code and configuration files across the docs, frontend, and server folders to assemble this comprehensive analysis. The report highlights the global architecture, technical stack, core database schemas, the Digital Twin 1Hz movement simulator (with safety bubble collision avoidance), the live WebSocket broadcasting mechanisms, and the high-tech React-based dashboard interface.