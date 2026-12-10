# Intégration Frontend-Backend

## Vue d'ensemble

Ce document décrit l'intégration entre le frontend Next.js existant et le backend Django.

## Routes API utilisées par le frontend

### Authentification
- `POST /api/auth/login/` - Connexion (email + password ou username + password)
- `POST /api/auth/refresh/` - Rafraîchissement du token
- `POST /api/auth/logout/` - Déconnexion
- `GET /api/auth/me/` - Profil utilisateur
- `PATCH /api/auth/me/` - Mise à jour du profil
- `POST /api/auth/change-password/` - Changement de mot de passe

### Équipements
- `GET /api/equipements/` - Liste des équipements
- `POST /api/equipements/` - Création
- `GET /api/equipements/{id}/` - Détail
- `PATCH /api/equipements/{id}/` - Mise à jour
- `GET /api/equipements/{id}/qr-code/` - QR code
- `GET /api/equipements/{id}/etiquette/` - Étiquette PDF
- `GET /api/equipements/{id}/pannes/` - Pannes de l'équipement
- `GET /api/equipements/{id}/interventions/` - Interventions
- `GET /api/equipements/{id}/historique/` - Historique

### Pannes
- `GET /api/pannes/` - Liste des pannes
- `POST /api/pannes/` - Déclaration
- `GET /api/pannes/{id}/` - Détail
- `PATCH /api/pannes/{id}/` - Mise à jour
- `GET /api/pannes/{id}/historique/` - Historique
- `POST /api/pannes/{id}/affecter/` - Affectation
- `POST /api/pannes/{id}/cloturer/` - Clôture

### Interventions
- `GET /api/interventions/` - Liste
- `GET /api/interventions/{id}/` - Détail
- `PATCH /api/interventions/{id}/` - Mise à jour
- `POST /api/interventions/{id}/demarrer/` - Démarrer
- `POST /api/interventions/{id}/mettre-en-attente/` - Mettre en attente
- `POST /api/interventions/{id}/reprendre/` - Reprendre
- `POST /api/interventions/{id}/terminer/` - Terminer
- `POST /api/interventions/{id}/annuler/` - Annuler

### Utilisateurs
- `GET /api/utilisateurs/techniciens/` - Techniciens actifs (admin et responsable de salle)

### Utilisateurs (admin)
- `GET /api/utilisateurs/` - Liste
- `POST /api/utilisateurs/` - Création
- `GET /api/utilisateurs/{id}/` - Détail
- `PATCH /api/utilisateurs/{id}/` - Mise à jour
- `POST /api/utilisateurs/{id}/activer/` - Activer
- `POST /api/utilisateurs/{id}/desactiver/` - Désactiver
- `POST /api/utilisateurs/{id}/reset-password/` - Réinitialiser mot de passe

### Autres
- `GET /api/salles/` - Liste des salles
- `GET /api/categories/` - Liste des catégories
- `GET /api/notifications/` - Notifications
- `GET /api/dashboard/` - Dashboard
- `GET /api/statistiques/` - Statistiques
- `GET /api/rapports/pdf/` - Export PDF
- `GET /api/rapports/excel/` - Export Excel
- `GET /api/parametres/` - Paramètres

### Endpoints publics
- `GET /api/public/configuration/` - Configuration publique
- `GET /api/public/equipements/{public_id}/` - Fiche publique équipement
- `POST /api/public/equipements/{public_id}/pannes/` - Signalement public
- `POST /api/public/resoudre-code/` - Résolution de code QR

## Formats de données

### Dates
- Format ISO 8601 : `2024-01-15T10:30:00Z`
- Dates simples : `2024-01-15`

### Pagination
```json
{
  "count": 42,
  "next": "http://api.example.com/equipements/?page=2",
  "previous": null,
  "results": [...]
}
```

### Rôles
- `admin` : Administrateur
- `responsable_salle` : Responsable de salle
- `technicien` : Technicien
- `utilisateur` : Utilisateur

### Statuts des équipements
- `en_service` : En service
- `en_panne` : En panne
- `en_maintenance` : En maintenance
- `hors_service` : Hors service

### Statuts des pannes
- `declaree` : Déclarée
- `affectee` : Affectée
- `en_cours` : En cours
- `resolue` : Résolue
- `cloturee` : Clôturée

### Statuts des interventions
- `affectee` : Affectée
- `en_cours` : En cours
- `en_attente_piece` : En attente de pièce
- `terminee` : Terminée
- `annulee` : Annulée

## Adaptations nécessaires pour le frontend

1. **Authentification** : Le frontend doit être adapté pour utiliser les cookies HttpOnly pour le refresh token
2. **CORS** : Configurer les origines autorisées dans le backend
3. **Formats de réponse** : Adapter les composants si nécessaire
4. **Uploads** : Utiliser multipart/form-data pour les photos
5. **Téléchargements** : Gérer les fichiers binaires (PDF, Excel, QR)

## Documentation

- Swagger UI : http://localhost:8000/api/docs/
- OpenAPI Schema : http://localhost:8000/api/schema/
- ReDoc : http://localhost:8000/api/redoc/
