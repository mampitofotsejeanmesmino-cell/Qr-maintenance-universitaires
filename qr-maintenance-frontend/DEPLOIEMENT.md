# Déploiement — front Next.js sur Vercel, backend Django local

Le backend reste sur la machine locale (`http://127.0.0.1:8000`). Seul le front Next.js est déployé sur Vercel.

> **Point clé** : une page déployée sur Vercel s'exécute dans le navigateur du visiteur. `http://127.0.0.1:8000` désigne donc **la machine du visiteur**, pas la tienne. Un front Vercel ne peut pas joindre ton Django local sans un tunnel public (ou sans données fictives).

## Choisir un mode

| Mode | Front | Backend | Données | Usage |
|---|---|---|---|---|
| A — Local | `npm run dev` | local | réelles | Démo / soutenance, tout fonctionne |
| B — Vercel + mock | Vercel | inutile | fictives | Vitrine statique, sans notifications |
| C — Vercel + tunnel | Vercel | local via tunnel HTTPS | réelles | Démo à distance, tunnel à maintenir |

Pour une soutenance classique, le **mode A** est le plus sûr. Pour montrer une URL Vercel, utilise le **mode C** (tunnel) ou le **mode B** (mock).

## 1. Préparer le dépôt Git

Le dossier n'est pas encore un dépôt Git : c'est indispensable pour Vercel.

```powershell
git init
git add .
git status --ignored
```

Vérifier que `backend/.env`, `backend/.venv/`, `backend/db.sqlite3`, `.env.local` et `node_modules/` **ne sont pas** dans les fichiers suivis. Les fichiers `.vercelignore` et `.gitignore` ajoutés s'en chargent.

```powershell
git commit -m "Initial commit"
git branch -M main
git remote add origin <url-du-depot>
git push -u origin main
```

## 2. Déployer le front sur Vercel

1. Importer le dépôt dans Vercel.
2. Framework preset : **Next.js**. Root Directory : `.` (la racine).
3. Build Command : `npm run build`. Output : `.next` (par défaut).
4. Variables d'environnement (Settings → Environment Variables) :

| Variable | Mode B (mock) | Mode C (tunnel) |
|---|---|---|
| `NEXT_PUBLIC_USE_MOCK` | `true` | `false` |
| `NEXT_PUBLIC_API_URL` | inutile | `https://<tunnel>/api` |
| `NEXT_PUBLIC_APP_NAME` | `QR-Maintenance Universitaire` | idem |

> `NEXT_PUBLIC_*` est intégré au build : **redéployer** après tout changement de variable.

## 3. Mode C — exposer le backend local par un tunnel

Utiliser de préférence `cloudflared` (pas de page d'avertissement, contrairement à ngrok gratuit) :

```powershell
cloudflared tunnel --url http://localhost:8000
```

Ou avec ngrok :

```powershell
ngrok http 8000
```

Récupérer l'URL HTTPS fournie, par exemple `https://abc-def.trycloudflare.com`, puis :

1. Dans Vercel : `NEXT_PUBLIC_API_URL=https://abc-def.trycloudflare.com/api`, puis redéployer.
2. Dans `backend/.env`, autoriser ce domaine et le front Vercel :

```dotenv
ALLOWED_HOSTS=localhost,127.0.0.1,abc-def.trycloudflare.com
CORS_ALLOWED_ORIGINS=https://<projet>.vercel.app
CSRF_TRUSTED_ORIGINS=https://<projet>.vercel.app
FRONTEND_URL=https://<projet>.vercel.app
```

3. Redémarrer Django après modification du `.env`.
4. Garder le tunnel et Django démarrés pendant la démo.

> Le backend doit être lancé sur `127.0.0.1:8000` (ou `0.0.0.0:8000`) et PostgreSQL doit tourner.
> Une URL `trycloudflare.com` change à chaque lancement : il faut alors mettre à jour `NEXT_PUBLIC_API_URL` + `ALLOWED_HOSTS` et redéployer. Pour une URL stable, utiliser un tunnel nommé cloudflared ou un domaine ngrok réservé.

## 4. Points de vigilance

- **CORS / ALLOWED_HOSTS** : chaque URL de prévisualisation Vercel (`https://xxx-git-branche.vercel.app`) est un domaine différent. Soit ajouter chaque domaine, soit configurer `CORS_ALLOWED_ORIGIN_REGEXES` côté Django pour `*.vercel.app`.
- **QR codes** : `FRONTEND_URL` du backend doit pointer vers l'URL Vercel, sinon les QR imprimés renvoient vers `localhost`.
- **Rapports PDF/Excel** : la route `src/app/api/rapports/[format]/route.ts` relaie vers `NEXT_PUBLIC_API_URL` ; sans tunnel joignable, le téléchargement échoue.
- **Médias** : les photos de pannes sont stockées dans `backend/media` (local). En mode C elles restent locales, donc visibles uniquement tant que le backend tourne.
- **Sécurité** : ne jamais committer `backend/.env` (mot de passe Gmail). Un tunnel expose publiquement le backend : le fermer après la démo.
- **Temps réel** : les notifications restent en polling (30 s), aucune WebSocket.

## 5. Checklist avant démo

- [ ] `git status` : aucun `.env`, `.venv`, `db.sqlite3` suivi
- [ ] Django + PostgreSQL démarrés
- [ ] Tunnel actif (mode C) et URL reportée dans Vercel
- [ ] `NEXT_PUBLIC_API_URL` et `NEXT_PUBLIC_USE_MOCK` corrects, puis redéploiement effectué
- [ ] `ALLOWED_HOSTS` / `CORS_ALLOWED_ORIGINS` / `FRONTEND_URL` à jour côté Django
- [ ] Connexion testée depuis l'URL Vercel (et non depuis localhost)
- [ ] Tunnel et backend arrêtés après la démo
