# QR-Maintenance Universitaire — Frontend

Application web de gestion de la maintenance des équipements universitaires par QR code :
inventaire centralisé, génération et scan de QR codes, déclaration de pannes et suivi des interventions.

Ce dépôt contient **uniquement le frontend** (Next.js + TypeScript + Tailwind CSS).
Le backend est développé séparément avec **Django + Django REST Framework** et **PostgreSQL** ;
le frontend communique avec lui via une API REST JSON (couche API dans `src/lib/api/`).

## Rôles et accès

| Rôle | Accès |
| --- | --- |
| `admin` | Accès total : équipements, salles, catégories, pannes, interventions, utilisateurs, statistiques |
| `responsable_salle` | Équipements et pannes de sa salle, QR codes, scan |
| `technicien` | Ses interventions affectées (statut, diagnostic, compte-rendu), scan |
| `utilisateur` | Scan, fiche équipement, ses propres déclarations de panne |
| visiteur (sans compte) | Pages publiques : `/scan`, `/equipement/[id]`, `/equipement/[id]/signaler-panne` |

Il n'existe **pas de page d'inscription** : les comptes sont créés par l'administrateur.
La page « mot de passe oublié » (`/mot-de-passe-oublie`) est une interface prête à être
branchée sur l'API Django.

### Comptes de démonstration

Mot de passe commun : `demo1234` (cliquez sur un compte pour remplir le formulaire de connexion).

| E-mail | Rôle |
| --- | --- |
| `aicha.diallo@univ.fr` | Administratrice |
| `fatou.bah@univ.fr` | Responsable de salle |
| `moussa.traore@univ.fr` | Technicien |
| `ibrahima.keita@univ.fr` | Utilisateur |


## Prérequis

- **Node.js** ≥ 20 (recommandé 22 LTS)
- **npm** ≥ 10
- Une caméra accessible dans le navigateur (pour le scan QR, optionnel en démo)
- L'API Django n'est pas nécessaire pour la démonstration (mode données fictives activé par défaut)

## Installation

> Recréer le projet à partir de zéro (facultatif) :
>
> ```bash
> npx create-next-app@latest qr-maintenance-frontend --typescript --tailwind --eslint --app --src-dir --import-alias '"@/*"'
> cd qr-maintenance-frontend
> npm install axios @tanstack/react-query @tanstack/react-table react-hook-form zod @hookform/resolvers framer-motion lucide-react recharts html5-qrcode sonner date-fns clsx tailwind-merge qrcode
> npx shadcn@latest init
> ```

Installer les dépendances du dépôt :

```bash
npm install
```

## Lancement

```bash
# développement
npm run dev

# build de production
npm run build
npm run start

# vérification statique (TypeScript + ESLint)
npx tsc --noEmit
npm run lint
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000).

## Packages utilisés

| Catégorie | Paquets |
| --- | --- |
| Cadre | `next` (App Router), `react`, `react-dom`, `typescript` |
| Styles | `tailwindcss` v4, `clsx`, `tailwind-merge`, `class-variance-authority` |
| Composants UI | `shadcn/ui` (composants dans `src/components/ui/`), `@radix-ui/react-dialog`, `@radix-ui/react-select`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-avatar`, `@radix-ui/react-scroll-area`, `@radix-ui/react-slot`, `@radix-ui/react-label` |
| Icônes / animations | `lucide-react`, `framer-motion` |
| Formulaires | `react-hook-form`, `zod`, `@hookform/resolvers` |
| Données / API | `@tanstack/react-query`, `axios`, `@tanstack/react-table` |
| Graphiques | `recharts` |
| QR code | `html5-qrcode`, `qrcode` |
| Divers | `sonner` (notifications), `date-fns` (dates) |

## Structure du projet

```
qr-maintenance-frontend/
├── .env.example              # modèle de configuration
├── next.config.ts
├── package.json
├── tsconfig.json
└── src/
    ├── app/
    │   ├── (app)/             # espace connecté (protégé par AuthGuard)
    │   │   ├── dashboard/     # tableau de bord adaptatif selon le rôle
    │   │   ├── equipements/   # liste, nouveau, [id], modifier, qr
    │   │   ├── pannes/        # liste, nouvelle, [id]
    │   │   ├── interventions/ # liste, [id]
    │   │   ├── utilisateurs/  # liste, nouveau (admin)
    │   │   ├── mes-pannes/    # déclarations de l'utilisateur connecté
    │   │   ├── mes-interventions/ # interventions du technicien connecté
    │   │   ├── salles/
    │   │   ├── categories/
    │   │   ├── statistiques/
    │   │   ├── profil/
    │   │   ├── parametres/
    │   │   └── layout.tsx
    │   ├── scan/              # scan QR PUBLIC (visiteur ou connecté)
    │   ├── equipement/        # fiche publique [id] + signaler-panne
    │   ├── login/             # page de connexion
    │   ├── mot-de-passe-oublie/ # interface de réinitialisation
    │   ├── acces-refuse/      # page 403
    │   ├── not-found.tsx      # page 404
    │   ├── layout.tsx         # layout racine (polices, métadonnées)
    │   ├── page.tsx           # page d'accueil publique (landing)
    │   ├── providers.tsx      # React Query + Auth + notifications
    │   └── globals.css        # thème Tailwind v4 / shadcn (palette bleue)
    ├── components/
    │   ├── charts/            # graphiques Recharts
    │   ├── dashboard/         # vues par rôle (admin, responsable, technicien, utilisateur)
    │   ├── forms/             # formulaires (équipement, panne, dialogs…)
    │   ├── landing/           # sections de la page d'accueil
    │   ├── layout/            # sidebar, header, shell public, garde d'auth
    │   ├── qr/                # scanner QR et carte QR
    │   ├── shared/            # états, tableaux, badges, modales…
    │   └── ui/                # composants shadcn/ui
    └── lib/
        ├── api/              # couche API (axios, services REST)
        ├── auth/             # contexte d'authentification (JWT-ready)
        ├── hooks/            # hooks React Query
        ├── mock/             # données fictives réalistes (français)
        ├── constants.ts      # libellés, statuts, rôles
        ├── validation.ts     # schémas Zod
        ├── types.ts          # types TypeScript partagés
        └── utils.ts, format.ts, permissions.ts, qr.ts, query-keys.ts
```

## Configuration de `.env.local`

Copiez le modèle puis ajustez les valeurs :

```bash
cp .env.example .env.local
```

```dotenv
# URL de base de l'API Django REST Framework
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Nom de l'application affiché dans l'interface
NEXT_PUBLIC_APP_NAME=QR-Maintenance Universitaire

# true  -> données fictives (mode démonstration, API Django absente)
# false -> appels directs vers l'API Django
NEXT_PUBLIC_USE_MOCK=true
```

## Passer des données fictives à l'API Django

1. **Démarrez le backend Django** sur le port 8000 avec CORS autorisant ce frontend.
2. Dans `.env.local`, mettez :
   ```dotenv
   NEXT_PUBLIC_USE_MOCK=false
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```
3. **Endpoints attendus** (déjà définis dans `src/lib/api/config.ts`) :
   `/auth/login/`, `/equipements/`, `/pannes/`, `/interventions/`, `/salles/`,
   `/categories/`, `/utilisateurs/`, `/statistiques/`…
4. **Authentification JWT** : `src/lib/api/client.ts` ajoute automatiquement
   `Authorization: Bearer <access_token>` et gère le rafraîchissement du token.
   Le endpoint `POST /auth/login/` doit renvoyer `{ access, refresh, user }`.
5. Les appels API sont regroupés par service (`src/lib/api/equipements.ts`,
   `pannes.ts`, `interventions.ts`…) avec repli automatique sur les données
   fictives si l'API est injoignable (voir `withFallback` dans
   `src/lib/api/request.ts`).

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement (Turbopack) |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run lint` | ESLint |
