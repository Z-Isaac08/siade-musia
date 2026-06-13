# Cahier des charges — Fonctionnalités (MVP Démo)
## Robot Guide MUSIA

**Version** : MVP 1.0  
**Objectif** : Démo fonctionnelle complète — un seul utilisateur Admin  
**Date** : 2025

---

## Périmètre MVP

Un seul rôle : **Admin**. Pas de gestion multi-utilisateurs.  
Pas de récurrence, pas d'export, pas de multi-langues, pas de multi-étages.  
Tout ce qui est listé ici doit fonctionner le jour de la démo.

---

## MODULE 1 — Authentification ✅ Critique

- Page `/login` : email + mot de passe
- Compte admin unique, créé en seed de base de données
- JWT en mémoire (access 24h pour la démo, pas de refresh complexe)
- Redirection automatique vers `/dashboard` après connexion
- Bouton déconnexion dans le header
- Protection de toutes les routes : redirect `/login` si non connecté

**Hors scope MVP :** reset password, "se souvenir de moi", timeout inactivité, logs connexion

---

## MODULE 2 — Dashboard ✅ Critique

Première page après connexion. Doit impressionner en démo.

**Widgets :**

1. **Statut Robot** — données temps réel via roslibjs
   - État : Connecté / Déconnecté (selon rosbridge)
   - Batterie : barre de progression + % (topic `/battery`)
   - Indicateur rosbridge : vert/rouge

2. **Position Robot** — plan statique PNG du musée
   - Point animé depuis `/odom`
   - Flèche d'orientation

3. **4 compteurs** — données mockées ou réelles selon avancement
   - Visites aujourd'hui
   - Interactions
   - Œuvres dans la base
   - Trajets définis

4. **Interactions récentes** — 5 dernières depuis la base de données

5. **Alertes** — batterie faible si < 20%

**Refresh :** Socket.IO pour état robot, polling 10s pour les compteurs

**Hors scope MVP :** graphique 7 jours, export PDF, filtres date

---

## MODULE 3 — Gestion des Œuvres ✅ Critique

**Vue liste :**
- Tableau : image miniature, titre, artiste, salle, actions
- Recherche par titre ou artiste
- Pagination (20/page)
- Boutons : Éditer, Supprimer (avec confirmation)
- Bouton `+ Ajouter une œuvre`

**Formulaire (une seule page, pas d'onglets) :**
- Titre ✱, artiste ✱, année
- Collection (Permanent / Temporaire)
- Salle (texte libre)
- Position X/Y en mètres (coordonnées ROS)
- Description (textarea simple)
- Upload image (1 seul fichier, preview)
- 1 narratif audio : version standard, français uniquement
  - Textarea texte
  - Upload fichier MP3
- Bouton Enregistrer / Annuler

**Hors scope MVP :** multi-langues, versions Enfants/Expert, FAQ, onglets, dupliquer, export CSV

---

## MODULE 4 — Gestion des Trajets ✅ Critique

**Vue liste :**
- Cartes : nom, durée estimée, nombre d'étapes, badge Défaut
- Boutons : Éditer, Supprimer, Définir comme défaut

**Éditeur de trajet :**
- Nom ✱, description, durée estimée (minutes)
- Liste d'étapes ordonnées par drag & drop
  - Sélection d'une œuvre (liste déroulante)
  - Durée d'arrêt à cette œuvre (secondes)
- Calcul automatique durée totale
- Prévisualisation simple sur plan du musée (points numérotés)
- Bouton Enregistrer

**Hors scope MVP :** thématique, difficulté, max visiteurs, simulation animée, validation narratifs

---

## MODULE 5 — Contrôle Robot ✅ Critique pour la démo

Page dédiée `/robot` — pièce maîtresse de la démo.

**Affichage :**
- Plan musée PNG + position robot animée (roslibjs `/odom`)
- Points lidar `/scan` superposés (Canvas)
- Indicateurs topics : `/scan` ✅/❌, `/odom` ✅/❌, `/imu` ✅/❌
- Niveau batterie

**Téléopération :**
- 5 boutons : ↑ ↓ ← → STOP
- Raccourcis clavier : Z/Q/S/D + Espace (STOP)
- Slider vitesse (0.1 / 0.2 / 0.3 m/s)
- Publie sur `/cmd_vel` via roslibjs directement
- Bannière rouge + désactivation si rosbridge déconnecté

**Hors scope MVP :** logs temps réel, joystick analogique, export logs

---

## MODULE 6 — Cartographie SLAM ✅ Critique pour la démo

Page dédiée `/robot/slam`.

**Actions :**
- `▶ Démarrer SLAM` → POST FastAPI `/slam/start`
- `⏹ Arrêter` → POST FastAPI `/slam/stop`
- `💾 Sauvegarder` → POST FastAPI `/slam/save` → confirmation avec nom auto

**Visualisation temps réel :**
- Canvas HTML5 abonné à `/map` via roslibjs
- Blanc = libre, noir = obstacle, gris = inexploré
- Scan lidar superposé (points rouges)
- Position robot (point bleu + orientation)
- Zoom/pan basique (scroll + drag)

**Téléopération :** même joystick que `/robot`

**Hors scope MVP :** historique cartes, activation carte depuis l'UI, indicateurs qualité carte

---

## MODULE 7 — Paramètres ⚡ Minimal

Page `/settings` — une seule page simple.

- URL rosbridge (ws://IP:9090) — modifiable et sauvegardée en base
- URL FastAPI ROS bridge — modifiable
- Vitesse maximale téléopération
- Volume audio (pour les narratifs)
- Bouton Enregistrer

**Hors scope MVP :** gestion utilisateurs, notifications email, seuils configurables

---

## Ce qui est volontairement absent du MVP

| Fonctionnalité | Raison |
|---|---|
| Multi-rôles (Manager, Operator, Viewer) | Complexité auth inutile pour la démo |
| Reset mot de passe par email | Nécessite config SMTP |
| Programmation des visites (Schedule) | Non critique pour démo technique |
| Rapports & exports | Non critique pour démo |
| Multi-langues narratifs | Contenu démo en français suffit |
| Gestion des zones cartographiques | Complexité UI élevée, faible impact démo |
| Duplication de trajets | Confort, pas critique |
| Simulation animée du trajet | Effort élevé pour effet moyen |

---

## Critères de recette démo

| Test | Condition de succès |
|---|---|
| Login | Admin se connecte, voit le dashboard |
| Dashboard | Statut robot affiché, position se met à jour |
| Ajouter une œuvre | Formulaire soumis, œuvre visible dans la liste |
| Créer un trajet | 3 étapes drag & drop, durée calculée |
| Téléopération | Robot avance/tourne depuis l'interface |
| SLAM | Carte se construit en temps réel, sauvegarde OK |
| Déconnexion rosbridge | Bannière rouge, téléop désactivée |

---

## Planning MVP (4 semaines)

| Semaine | Livrable |
|---|---|
| S1 | Auth + layout + CRUD œuvres |
| S2 | CRUD trajets + drag & drop |
| S3 | Dashboard + Socket.IO + page Robot (téléop) |
| S4 | Page SLAM + Canvas + FastAPI + intégration finale |
