# FinTrack Crypto

Application web de gestion financière et de suivi des investissements en cryptomonnaies.
Mini-projet MERN (MongoDB, Express, React, Node.js).

- **Application (Vercel)** : https://fintrack-crypto.vercel.app
- **API (Render)** : https://fintrack-crypto.onrender.com/api/health
- **Auteur** : Mohamed Jegham

![Tableau de bord](docs/captures/03-tableau-de-bord.png)

## Fonctionnalités

**Utilisateur**
- Inscription, connexion, déconnexion
- Tableau de bord : valeur totale, cryptos détenues, transactions récentes
- Plusieurs portefeuilles : créer, renommer, supprimer, ajouter ou retirer des cryptos
- Achats et ventes, historique, suppression d'une transaction
- Profil (téléphone, pays, bio), thème clair ou sombre

**Administrateur**
- Liste des utilisateurs
- Ajout, modification du prix et suppression des cryptomonnaies

Les prix sont saisis par l'administrateur : l'application n'utilise aucune API externe.

## Technologies

| Partie | Outils |
|---|---|
| Back-end | Node.js, Express, Mongoose, jsonwebtoken, bcryptjs, cors, dotenv |
| Base de données | MongoDB Atlas |
| Front-end | React, Vite, React Router, Redux Toolkit, Context API, Axios, CSS |
| Déploiement | Render (API), Vercel (interface) |

## Installation

Prérequis : Node.js 20.19 ou plus récent, et une base MongoDB Atlas.

**1. Back-end**

```bash
cd backend
npm install
```

Copier `.env.example` sous le nom `.env`, puis remplir les valeurs :

| Variable | Rôle |
|---|---|
| `PORT` | Port de l'API (5000) |
| `MONGO_URI` | Adresse de la base Atlas, avec `/fintrack` après le nom du serveur |
| `JWT_SECRET` | Longue phrase aléatoire qui signe les jetons |
| `CORS_ORIGINS` | Adresses du front-end autorisées, séparées par des virgules |

Pour générer un `JWT_SECRET` :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

```bash
npm run dev
```

**2. Front-end** (dans un deuxième terminal)

```bash
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:5173. Sans fichier `.env`, le front-end appelle `http://localhost:5000/api`.

**3. Premier administrateur**

L'inscription crée toujours un compte `user`. Pour obtenir un administrateur :

1. S'inscrire dans l'application.
2. Dans Atlas, ouvrir la collection `users` et remplacer `role: "user"` par `role: "admin"`.
3. Se déconnecter puis se reconnecter : le menu « Administration » apparaît.
4. Ajouter quelques cryptomonnaies.

## Architecture

```
React (Vercel)  --HTTP + JSON + JWT-->  Express (Render)  --Mongoose-->  MongoDB Atlas
```

```
backend/src/
  server.js        démarrage, CORS, montage des routes
  config/          connexion à MongoDB
  models/          5 schémas Mongoose
  routes/          URL -> middlewares -> contrôleur
  middlewares/     protect (jeton) et adminOnly (rôle)
  controllers/     logique de chaque route
  utils/           calcul des quantités, gestion des erreurs, validation
frontend/src/
  main.jsx, App.jsx   démarrage et routes de l'application
  pages/              un composant par page
  components/         éléments réutilisables
  layouts/            menu + page courante
  redux/              session de connexion
  context/            thème clair ou sombre
  services/api.js     instance Axios et intercepteurs
```

## Relations de la base de données

```mermaid
erDiagram
  USER ||--|| PROFILE : "1:1"
  USER ||--o{ PORTFOLIO : "1:N"
  USER ||--o{ TRANSACTION : "1:N"
  PORTFOLIO }o--o{ ASSET : "N:N"
  PORTFOLIO ||--o{ TRANSACTION : "1:N"
  ASSET ||--o{ TRANSACTION : "1:N"
```

- **1:1** : `Profile.user` est une référence `unique`.
- **1:N** : la référence est du côté « plusieurs » (`Portfolio.user`, `Transaction.user`...).
- **N:N** : `Portfolio.assets` est un tableau d'`ObjectId` vers `Asset`.

Les quantités détenues ne sont pas enregistrées. Elles sont calculées à partir des transactions : achats moins ventes.

## Routes de l'API

Toutes les routes commencent par `/api`. Sauf mention « public », il faut l'en-tête `Authorization: Bearer <jeton>`.

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| GET | `/health` | public | Vérifier que l'API fonctionne |
| POST | `/auth/register` | public | Inscription (`name, email, password`) |
| POST | `/auth/login` | public | Connexion (`email, password`) |
| GET | `/users` | admin | Liste des utilisateurs |
| GET, PUT | `/profile` | connecté | Lire, modifier son profil (`phone, country, bio`) |
| GET | `/assets`, `/assets/:id` | connecté | Lire les cryptomonnaies |
| POST | `/assets` | admin | Ajouter (`name, symbol, currentPrice, description`) |
| PUT, DELETE | `/assets/:id` | admin | Modifier, supprimer |
| GET, POST | `/portfolios` | connecté | Lister, créer (`name`) |
| GET, PUT, DELETE | `/portfolios/:id` | propriétaire | Détail avec valeurs, renommer, supprimer |
| POST | `/portfolios/:id/assets` | propriétaire | Ajouter une crypto (`assetId`) |
| DELETE | `/portfolios/:id/assets/:assetId` | propriétaire | Retirer une crypto |
| GET, POST | `/transactions` | connecté | Historique, achat ou vente (`portfolioId, assetId, type, quantity, price`) |
| GET, DELETE | `/transactions/:id` | propriétaire | Lire, supprimer |
| GET | `/dashboard` | connecté | Résumé du tableau de bord |

Codes utilisés : 200, 201 (créé), 400 (donnée invalide), 401 (non connecté), 403 (pas administrateur), 404 (introuvable), 409 (existe déjà), 500 (erreur serveur). Une erreur a toujours la forme `{ "message": "..." }`.

## Déploiement

**MongoDB Atlas** : créer un cluster gratuit, un utilisateur de base de données, et autoriser `0.0.0.0/0` dans *Network Access* (Render n'a pas d'adresse IP fixe en offre gratuite).

**Render (API)** : *New > Web Service*, choisir le dépôt GitHub.

| Réglage | Valeur |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Variables | `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGINS` |

**Vercel (interface)** : *Add New > Project*, choisir le même dépôt.

| Réglage | Valeur |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Variable | `VITE_API_URL` = `https://<service>.onrender.com/api` |

Ensuite, mettre l'adresse Vercel (sans `/` à la fin) dans `CORS_ORIGINS` sur Render.

Vite lit `VITE_API_URL` pendant la compilation : après l'avoir changée, il faut redéployer sur Vercel.

## Documentation

- [Explication du code](docs/EXPLICATION_CODE.md)
- [Questions possibles du jury](docs/QUESTIONS_JURY.md)
- [Rapport synthétique](docs/Rapport_FinTrack_Crypto.docx)
