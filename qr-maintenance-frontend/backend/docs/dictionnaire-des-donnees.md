# Dictionnaire des données — QR-Maintenance Universitaire

> Document généré à partir des modèles Django (`apps/*/models.py`).
> Base de données : SQLite (`db.sqlite3`) — Engine : `django.db.backends.sqlite3`.

## Sommaire

- [1. accounts_user](#1-accounts_user--utilisateur)
- [2. accounts_invitation_token](#2-accounts_invitation_token--invitation)
- [3. inventory_salle](#3-inventory_salle--salle)
- [4. inventory_categorie](#4-inventory_categorie--catégorie)
- [5. inventory_equipement](#5-inventory_equipement--équipement)
- [6. maintenance_panne](#6-maintenance_panne--panne)
- [7. maintenance_intervention](#7-maintenance_intervention--intervention)
- [8. maintenance_historique](#8-maintenance_historique--historique)
- [9. notifications_notification](#9-notifications_notification--notification)
- [10. reporting_parametre](#10-reporting_parametre--parametre)
- [11. reporting_statistiques](#11-reporting_statistiques--statistiques)
- [12. reporting_exporthistorique](#12-reporting_exporthistorique--exporthistorique)
- [13. common_parametres](#13-common_parametres--parametresapplicatifs)
- [14. Tables annexes](#14-tables-annexes)

---

## 1. `accounts_user` — Utilisateur

Modèle `accounts.User` (hérite de `AbstractBaseUser` + `PermissionsMixin`).
Table de tous les comptes de la plateforme (admin, responsable de salle, technicien, utilisateur).

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK, auto-increment | Identifiant technique |
| `password` | varchar(128) | NOT NULL | Mot de passe hashé (Django) |
| `last_login` | datetime | NULL | Date de dernière connexion |
| `is_superuser` | boolean | NOT NULL, défaut `False` | Superutilisateur Django |
| `username` | varchar(150) | UNIQUE, indexé, NOT NULL | Nom d'utilisateur |
| `email` | varchar(254) | UNIQUE, indexé, NOT NULL, login (`USERNAME_FIELD`) | Adresse e-mail |
| `first_name` | varchar(100) | NOT NULL | Prénom |
| `last_name` | varchar(100) | NOT NULL | Nom |
| `telephone` | varchar(20) | NULL | Numéro de téléphone |
| `role` | varchar(30) | NOT NULL, défaut `utilisateur` | Rôle : `admin`, `responsable_salle`, `technicien`, `utilisateur` |
| `is_active` | boolean | NOT NULL, défaut `True` | Compte actif |
| `is_staff` | boolean | NOT NULL, défaut `False` | Accès admin Django |
| `must_change_password` | boolean | NOT NULL, défaut `True`, indexé | Doit changer le mot de passe à la 1re connexion |
| `date_joined` | datetime | NOT NULL, défaut `now()` | Date de création du compte |
| `updated_at` | datetime | auto_now | Dernière modification |
| `salle_id` | bigint | FK → `inventory_salle(id)`, NULL, `SET_NULL`, `db_constraint=False` | Salle gérée par un responsable de salle |

**Relations sortantes :** `salle_id` → `inventory_salle`.
**Relations entrantes :** `accounts_invitation_token`, `inventory_equipement.created_by`, `maintenance_panne.declarant`/`technicien`, `maintenance_intervention.technicien`/`assigned_by`, `maintenance_historique.acteur`, `notifications_notification.destinataire`.

---

## 2. `accounts_invitation_token` — Invitation

Modèle `accounts.InvitationToken`. Jeton à usage unique pour qu'un invité choisisse son mot de passe.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `user_id` | bigint | FK → `accounts_user(id)`, NOT NULL, `CASCADE` | Utilisateur invité |
| `token` | varchar(64) | UNIQUE, indexé, NOT NULL | Jeton d'invitation |
| `invited_by_id` | bigint | FK → `accounts_user(id)`, NULL, `SET_NULL` | Utilisateur ayant émis l'invitation |
| `created_at` | datetime | NOT NULL, défaut `now()` | Date de création |
| `expires_at` | datetime | NOT NULL | Date d'expiration |
| `used_at` | datetime | NULL | Date d'utilisation (NULL si non utilisé) |

---

## 3. `inventory_salle` — Salle

Modèle `inventory.Salle`.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `nom` | varchar(100) | NOT NULL | Nom de la salle |
| `batiment` | varchar(50) | NOT NULL | Bâtiment |
| `etage` | varchar(20) | NULL | Étage / localisateur |
| `type_salle` | varchar(30) | NOT NULL, défaut `autre` | `informatique`, `laboratoire`, `administrative`, `salle_de_reunion`, `autre` |
| `description` | text | NULL | Description |
| `is_archived` | boolean | NOT NULL, défaut `False` | Archivage (soft delete) |
| `created_at` | datetime | auto_now_add | Date de création |
| `updated_at` | datetime | auto_now | Dernière modification |

**Relations entrantes :** `inventory_equipement.salle_id`, `accounts_user.salle_id`.

---

## 4. `inventory_categorie` — Catégorie

Modèle `inventory.Categorie`.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `nom` | varchar(100) | UNIQUE, NOT NULL | Nom de la catégorie |
| `description` | text | NULL | Description |
| `is_archived` | boolean | NOT NULL, défaut `False` | Archivage (soft delete) |
| `created_at` | datetime | auto_now_add | Date de création |
| `updated_at` | datetime | auto_now | Dernière modification |

**Relations entrantes :** `inventory_equipement.categorie_id`.

---

## 5. `inventory_equipement` — Équipement

Modèle `inventory.Equipement`.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `public_id` | uuid | UNIQUE, indexé, défaut `uuid4()` | Identifiant public stable (QR code) |
| `code_inventaire` | varchar(50) | UNIQUE, indexé, NOT NULL | Code d'inventaire unique |
| `nom` | varchar(200) | NOT NULL | Nom de l'équipement |
| `categorie_id` | bigint | FK → `inventory_categorie(id)`, NOT NULL, `PROTECT` | Catégorie |
| `salle_id` | bigint | FK → `inventory_salle(id)`, NOT NULL, `PROTECT` | Salle |
| `marque` | varchar(100) | NOT NULL | Marque |
| `modele` | varchar(100) | NOT NULL | Modèle |
| `numero_serie` | varchar(100) | UNIQUE, NULL | Numéro de série |
| `date_mise_en_service` | date | NULL | Date de mise en service |
| `description` | text | NULL | Description |
| `photo` | varchar | NULL | Chemin image (`equipements/photos/`) |
| `statut` | varchar(30) | NOT NULL, défaut `en_service` | `en_service`, `en_panne`, `en_maintenance`, `hors_service` |
| `is_archived` | boolean | NOT NULL, défaut `False` | Archivage (soft delete) |
| `created_by_id` | bigint | FK → `accounts_user(id)`, NULL, `SET_NULL`, `db_constraint=False` | Créateur |
| `created_at` | datetime | auto_now_add | Date de création |
| `updated_at` | datetime | auto_now | Dernière modification |

**Relations entrantes :** `maintenance_panne.equipement_id`, `maintenance_historique.equipement_id`.

---

## 6. `maintenance_panne` — Panne

Modèle `maintenance.Panne`.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `reference` | varchar(20) | UNIQUE, indexé, NOT NULL | Référence unique (générée serveur) |
| `equipement_id` | bigint | FK → `inventory_equipement(id)`, NOT NULL, `PROTECT` | Équipement concerné |
| `declarant_id` | bigint | FK → `accounts_user(id)`, NULL, `SET_NULL` | Utilisateur déclarant |
| `nom_declarant_visiteur` | varchar(100) | NULL | Nom si déclarant visiteur |
| `email_declarant_visiteur` | varchar(254) | NULL | E-mail si déclarant visiteur |
| `titre` | varchar(200) | NOT NULL | Titre de la panne |
| `description` | text | NOT NULL | Description détaillée |
| `priorite` | varchar(10) | NOT NULL, défaut `moyenne` | `faible`, `moyenne`, `urgente`, `critique` |
| `statut` | varchar(20) | NOT NULL, défaut `declaree` | `declaree`, `affectee`, `en_cours`, `resolue`, `cloturee` |
| `photo` | varchar | NULL | Chemin image (`pannes/photos/`) |
| `date_constat` | date | NULL | Date du constat |
| `date_declaration` | datetime | auto_now_add | Date de déclaration |
| `resolved_at` | datetime | NULL | Date de résolution |
| `closed_at` | datetime | NULL | Date de clôture |
| `technicien_id` | bigint | FK → `accounts_user(id)`, NULL, `SET_NULL` | Technicien affecté |
| `intervention_principale_id` | bigint | OneToOne → `maintenance_intervention(id)`, NULL, `SET_NULL` | Intervention principale |
| `created_at` | datetime | auto_now_add | Date de création |
| `updated_at` | datetime | auto_now | Dernière modification |

**Relations entrantes :** `maintenance_intervention.panne_id` (OneToOne), `maintenance_historique.panne_id`, `notifications_notification.panne_id`.

---

## 7. `maintenance_intervention` — Intervention

Modèle `maintenance.Intervention`.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `reference` | varchar(20) | UNIQUE, indexé, NOT NULL | Référence unique |
| `panne_id` | bigint | OneToOne → `maintenance_panne(id)`, NOT NULL, `PROTECT` | Panne traitée |
| `technicien_id` | bigint | FK → `accounts_user(id)`, NOT NULL, `PROTECT` (rôle `technicien`, actif) | Technicien |
| `assigned_by_id` | bigint | FK → `accounts_user(id)`, NULL, `SET_NULL` | Auteur de l'affectation |
| `statut` | varchar(20) | NOT NULL, défaut `affectee` | `affectee`, `en_cours`, `en_attente_piece`, `planifiee`, `en_pause`, `terminee`, `annulee` |
| `date_affectation` | datetime | auto_now_add | Date d'affectation |
| `date_debut` | datetime | NULL | Date de début |
| `date_resolution` | datetime | NULL | Date de résolution |
| `diagnostic` | text | NULL | Diagnostic |
| `compte_rendu` | text | NULL | Compte rendu |
| `pieces_remplacees` | text | NULL | Pièces remplacées |
| `cout` | decimal(10,2) | NULL | Coût de l'intervention |
| `created_at` | datetime | auto_now_add | Date de création |
| `updated_at` | datetime | auto_now | Dernière modification |

**Relations entrantes :** `maintenance_panne.intervention_principale_id`, `maintenance_historique.intervention_id`, `notifications_notification.intervention_id`.

---

## 8. `maintenance_historique` — Historique

Modèle `maintenance.Historique` (journal d'audit **immuable** : pas de modification/suppression).

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `equipement_id` | bigint | FK → `inventory_equipement(id)`, NOT NULL, `PROTECT` | Équipement |
| `panne_id` | bigint | FK → `maintenance_panne(id)`, NULL, `SET_NULL` | Panne liée |
| `intervention_id` | bigint | FK → `maintenance_intervention(id)`, NULL, `SET_NULL` | Intervention liée |
| `acteur_id` | bigint | FK → `accounts_user(id)`, NULL, `SET_NULL` | Auteur de l'action |
| `action` | varchar(50) | NOT NULL | Type d'action |
| `ancien_statut` | varchar(30) | NULL | Statut avant |
| `nouveau_statut` | varchar(30) | NULL | Statut après |
| `commentaire` | text | NULL | Commentaire |
| `date_action` | datetime | auto_now_add | Date de l'action |

---

## 9. `notifications_notification` — Notification

Modèle `notifications.Notification`.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `destinataire_id` | bigint | FK → `accounts_user(id)`, NOT NULL, `PROTECT` | Destinataire |
| `type` | varchar(30) | NOT NULL | `nouvelle_panne`, `affectation`, `resolution`, `evenement_salle` |
| `titre` | varchar(200) | NOT NULL | Titre |
| `message` | text | NOT NULL | Contenu |
| `panne_id` | bigint | FK → `maintenance_panne(id)`, NULL, `SET_NULL` | Panne associée (optionnelle) |
| `intervention_id` | bigint | FK → `maintenance_intervention(id)`, NULL, `SET_NULL` | Intervention associée (optionnelle) |
| `read_at` | datetime | NULL | Date de lecture (NULL = non lu) |
| `created_at` | datetime | auto_now_add | Date de création |

**Index :** `(destinataire, -created_at)`, `(destinataire, read_at)`.

---

## 10. `reporting_parametre` — Parametre

Modèle `reporting.Parametre`. Paramètres applicatifs clé/valeur.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `cle` | varchar(100) | UNIQUE, NOT NULL | Clé du paramètre |
| `valeur` | text | NULL | Valeur texte |
| `valeur_booleenne` | boolean | NULL | Valeur booléenne |
| `date_modification` | datetime | auto_now | Dernière modification |

---

## 11. `reporting_statistiques` — Statistiques

Modèle `reporting.Statistiques`. Sauvegarde optionnelle de calculs statistiques.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `date_calcul` | datetime | auto_now_add | Date du calcul |
| `key` | varchar(100) | NOT NULL | Clé de la statistique |
| `value` | json | NOT NULL | Valeur calculée (JSON) |

---

## 12. `reporting_exporthistorique` — ExportHistorique

Modèle `reporting.ExportHistorique`. Historique des exports PDF/Excel.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `nom_fichier` | varchar(255) | NOT NULL | Nom du fichier exporté |
| `type_export` | varchar(20) | NOT NULL | Type (PDF / Excel / ...) |
| `date_export` | datetime | auto_now_add | Date de l'export |
| `url` | varchar(200) | NOT NULL | URL de téléchargement |

---

## 13. `common_parametres` — ParametresAplicatifs

Modèle `common.ParametresAplicatifs`. Configuration globale minimale.

| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BigAutoField | PK | Identifiant |
| `autoriser_declarations_publiques` | boolean | NOT NULL, défaut `True` | Autoriser les déclarations sans compte |
| `nom_etablissement` | varchar(200) | NOT NULL | Nom de l'établissement |

---

## 14. Tables annexes

Tables générées automatiquement par Django (non métier) :

| Table | Rôle |
|---|---|
| `django_migrations` | Suivi des migrations appliquées |
| `django_content_type` | Types de contenu (modèles) |
| `auth_permission` | Permissions par modèle |
| `auth_group` | Groupes de permissions |
| `accounts_user_groups` | M2M `User` ↔ `Group` |
| `accounts_user_user_permissions` | M2M `User` ↔ `Permission` |
| `django_admin_log` | Journal des actions d'administration |
| `django_session` | Sessions |

---

## Résumé des cardinalités (relations principales)

- `inventory_salle` **1 — N** `inventory_equipement` (une salle contient plusieurs équipements)
- `inventory_categorie` **1 — N** `inventory_equipement`
- `accounts_user` **1 — N** `inventory_equipement` (créateur, `created_by`)
- `inventory_equipement` **1 — N** `maintenance_panne`
- `maintenance_panne` **1 — 1** `maintenance_intervention` (intervention principale)
- `accounts_user` (technicien) **1 — N** `maintenance_intervention`
- `maintenance_panne` **1 — N** `maintenance_historique`
- `accounts_user` **1 — N** `notifications_notification` (destinataire)
- `accounts_user` **1 — N** `accounts_invitation_token`
