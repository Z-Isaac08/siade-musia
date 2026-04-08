# Fonctionnement et Récapitulatif : API & WebSockets

Le Backend de la Plateforme de Gestion et de Contrôle (PGC) repose sur une architecture hybride, combinant des requêtes HTTP (REST) pour la gestion d'état et historique, et des connexions WebSockets (WSS) pour le flux de données en temps réel (télémétrie, visualisation en direct).

Ce document résume le périmètre de l'API.

---

## 1. L'API REST (FastAPI)

L'API est documentée de manière interactive (Swagger) à l'adresse locale `http://localhost:8000/docs`. Toutes les routes sont préfixées par `/api/v1`.

### 🛡️ Authentification (`/api/v1/auth`)
- **Méthode d'authentification :** Basée sur des tokens (habituellement JWT/OAuth2).
- Sécurise la plupart des routes de l'application (certains endpoints nécessitent des privilèges Administrateur).

### 🤖 Gestion de la Flotte (`/api/v1/robots`)
Routes permettant le monitoring et la configuration des robots :
- `GET /robots/` : Liste tous les robots. Inclut automatiquement les dernières coordonnées télémétriques (`x` et `y`) pour faciliter l'affichage.
- `GET /robots/{robot_id}` : Récupère les métadonnées et le statut d'un robot précis.
- `POST /robots/` *(Admin)* : Enregistre (provisionne) un nouveau robot sur la plateforme.
- `PATCH /robots/{robot_id}` *(Admin)* : Met à jour les métadonnées d'un robot ou force la création d'un historique de télémétrie si des coordonnées `x`/`y` sont fournies.
- `DELETE /robots/{robot_id}` *(Admin)* : Retire un robot de la plateforme.

### 🚨 Alertes et Sécurité (`/api/v1/alerts`)
Permet de piloter le système de d'alertes généré par les robots ou le simulateur :
- `GET /alerts/` : Liste l'historique des alertes (possibilité de filtrer par `robot_id` ou `is_resolved`).
- `POST /alerts/` : Déclare une nouvelle alerte. *Mécanisme d'auto-résolution intégré* : si l'alerte signale un retour à la normale ("OK" / "RESOLVED"), l'API clôture automatiquement les alertes précédentes associées.
- `PATCH /alerts/{alert_id}/resolve` : Résolution manuelle de l'alerte par l'opérateur (tracée dans les journaux d'audit).

---

## 2. Le Hub WebSockets (WSS)

Les WebSockets gèrent le flux de données critique en direct, permettant au tableau de bord (Dashboard React) d'être mis à jour sans rafraîchir la page ou "poller" le serveur.

### Endpoint Principal
- `ws://localhost:8000/api/v1/realtime/ws/{client_id}` : Le Dashboard du Frontend se connecte sur ce canal pour écouter les données.

### Fonctionnement Interne (`ConnectionManager`)
- Le hub maintient une liste (`active_connections`) pour suivre tous les tableaux de bord connectés.
- Lorsqu'un affichage web s'y connecte, il reçoit un message de bienvenue de type `SYSTEM_WELCOME`.
- C'est un modèle de type "Push". Le serveur utilise la fonction `broadcast()` pour envoyer un flux constant de paquets JSON vers tous les utilisateurs de la PGC. Ce flux est majoritairement alimenté par la tâche de fond du simulateur backend (`movement_simulator`).

### Types d'Événements Renvoyés
Bien que modifiable ou extensible, les événements reçus par le front-end via WebSockets décrivent globalement :
- `ROBOT_TELEMETRY` : Mise à jour en temps réel des coordonnées XY, de l'état de la batterie et du statut (en patrouille, en pause, etc).
- `SYSTEM_ALERT` : Déclenchement instantané d'une notification critique UI.

---

> **Note d'Audit :** L'intégralité des actions (créations, suppressions de robots, résolutions d'alertes manuelle) sont tracées en base de données dans la table `AuditLog`, incluant l'utilisateur qui a validé la commande.
