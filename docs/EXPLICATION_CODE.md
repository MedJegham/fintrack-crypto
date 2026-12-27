# Explication du code

Guide de révision pour la soutenance. Ordre conseillé : lire d'abord les trois parcours, puis chaque fichier avec le code ouvert à côté. S1 à S9 désignent les séances du cours.

## 1. Trois parcours à savoir raconter

### Connexion
1. `Login.jsx` : `handleSubmit` envoie `POST /auth/login` avec Axios.
2. `authRoutes.js` appelle `login` dans `authController.js`.
3. `login` cherche l'utilisateur, puis `bcrypt.compare` compare le mot de passe au hash.
4. `generateToken` signe un JWT valable 1 jour. L'API répond `{ token, user }`.
5. `dispatch(loginSuccess(...))` range la session dans Redux et dans `localStorage`.
6. `navigate('/')` ouvre le tableau de bord.

### Requête protégée
1. L'intercepteur de requête (`api.js`) ajoute `Authorization: Bearer <jeton>`.
2. `protect` vérifie le jeton, relit l'utilisateur en base et le place dans `req.user`.
3. Le contrôleur cherche seulement les données de `req.user._id`.
4. Si le jeton est faux ou expiré, l'API répond 401. L'intercepteur de réponse vide la session et `ProtectedRoute` affiche `/login`.

### Vente d'une crypto
1. `Transactions.jsx` envoie `POST /transactions` avec `type: 'SELL'`.
2. `createTransaction` vérifie dans l'ordre : nombres positifs, portefeuille à moi, crypto présente dans le portefeuille, quantité suffisante.
3. `calculateQuantity` calcule la quantité détenue : achats moins ventes.
4. Si la vente dépasse cette quantité : 400. Sinon la transaction est créée : 201.
5. La page relit la liste avec `loadData()`.

## 2. Back-end

### `src/server.js` (S1, S2, S9)
Point d'entrée. Charge `.env`, active `cors` et `express.json()`, monte les routes, se connecte à MongoDB, puis écoute. Si la connexion échoue, `process.exit(1)` arrête le programme : une API sans base ne sert à rien.
L'ordre compte : `express.json()` est placé avant les routes, sinon `req.body` serait vide.

### `src/config/db.js` (S3)
`connectDB(uri)` : ouvre la connexion avec `mongoose.connect`. `await` car le réseau prend du temps.

### `src/models/` (S3)

| Modèle | Points à retenir |
|---|---|
| `userModel` | `email` unique et en minuscules, `role` limité par `enum`, `password` contient le hash |
| `profileModel` | `user` unique : c'est ce qui fait la relation 1:1 |
| `portfolioModel` | `user` pour 1:N, `assets: [{ type: ObjectId, ref: 'Asset' }]` pour N:N |
| `assetModel` | `symbol` unique et en majuscules, `currentPrice` positif |
| `transactionModel` | références vers `user`, `portfolio`, `asset` ; `type` vaut BUY ou SELL ; `price` est le prix du jour de l'opération |

Pourquoi deux prix ? `Transaction.price` est le prix payé, il ne change plus. `Asset.currentPrice` est le prix d'aujourd'hui, il sert à calculer la valeur.

### `src/middlewares/authMiddleware.js` (S4)
- `protect` : lit l'en-tête, extrait le jeton avec `split(' ')[1]`, le vérifie avec `jwt.verify`, relit l'utilisateur sans son mot de passe (`select('-password')`), appelle `next()`.
- `adminOnly` : laisse passer si `req.user.role === 'admin'`, sinon 403. Toujours placé après `protect`.

### `src/utils/`
- `holdings.js`, le cœur du calcul :
  - `calculateQuantity` : `filter` garde les transactions de la crypto, `reduce` additionne les achats et soustrait les ventes.
  - `calculateHoldings` : pour chaque crypto, renvoie `{ asset, quantity, value }`.
  - `calculateTotal` : additionne les valeurs.
  - `roundQuantity` : garde 8 décimales, car `0.7 + 0.1` donne `0.7999999999999999` en JavaScript. Sans cela, vendre 0.8 serait refusé.
- `errorHandler.js` : transforme une erreur Mongoose en code HTTP (400, 409 ou 500).
- `validators.js` : `isNotEmpty` vérifie que la valeur est un texte non vide. Cela bloque aussi un objet comme `{ "$ne": null }` envoyé à la place de l'email.

### `src/controllers/`
Tous ont la même forme : `try`, lire la requête, vérifier, agir, répondre ; `catch` appelle `handleError`.

- `authController` (S4) : `register` hache le mot de passe (`genSalt(10)` puis `hash`), crée l'utilisateur et son profil vide. `login` est décrit plus haut.
- `userController` : liste des utilisateurs sans mot de passe.
- `profileController` : lit et modifie le profil de l'utilisateur connecté.
- `assetController` (S2, S3) : CRUD. `deleteAsset` refuse si la crypto est utilisée.
- `portfolioController` : `findMyPortfolio` cherche par id **et** par propriétaire. `addAsset` utilise `push`, `removeAsset` utilise `filter`.
- `transactionController` : `createTransaction` et `deleteTransaction` protègent la règle « jamais de quantité négative ».
- `dashboardController` : rassemble tout pour éviter plusieurs appels depuis React.

### `populate()` (S3)
La base contient seulement l'id de la crypto. `populate('assets')` remplace chaque id par le document complet. `populate('asset', 'name symbol')` ne prend que deux champs.

### `src/routes/` (S2)
Associent une URL à une fonction. On y lit la sécurité : `router.post('/', protect, adminOnly, createAsset)`.

## 3. Front-end

### `src/main.jsx` et `src/App.jsx` (S6, S7)
`main.jsx` entoure l'application de `Provider` (Redux), `ThemeProvider` et `BrowserRouter`. `App.jsx` contient les routes. Les pages privées sont dans une route parente protégée ; elles s'affichent à la place de `<Outlet />`.

### `src/services/api.js` (S7, S8)
Une instance Axios avec l'adresse de l'API, deux intercepteurs, et `getErrorMessage` qui choisit le texte à afficher.

### `src/redux/` (S6, S8)
`authSlice` contient `{ token, user }` et deux actions : `loginSuccess` et `logout`. On lit avec `useSelector`, on modifie avec `dispatch`.

### `src/context/ThemeContext.jsx` (S6)
Garde `light` ou `dark`. `useEffect` met la classe sur `body`, et le CSS change les couleurs.

### Composants (S5)

| Composant | Rôle |
|---|---|
| `Sidebar` | Menu ; le lien Administration apparaît seulement pour un admin |
| `ProtectedRoute`, `AdminRoute` (S8) | Redirigent si pas de session ou pas admin |
| `StatCard`, `Message` | Affichages simples pilotés par les props |
| `HoldingsTable`, `TransactionTable` | Tableaux réutilisés ; le bouton n'apparaît que si `onRemove` ou `onDelete` est donné |

### Pages (S5, S7)
Elles suivent le même modèle : `useState` pour les données, `useEffect` pour charger à l'ouverture, un formulaire contrôlé, puis un rechargement après chaque changement.

- `Dashboard` : un seul appel à `/dashboard`.
- `Portfolios` : liste, création, suppression.
- `PortfolioDetail` : `useParams` lit l'id de l'URL.
- `Cryptos` : recherche avec `filter`.
- `Transactions` : la liste des cryptos dépend du portefeuille choisi ; le prix actuel est proposé.
- `Profile` : formulaire du profil.
- `AdminDashboard` : un formulaire pour ajouter et modifier ; `editingId` indique le mode.

## 4. Ce qui n'est pas dans le cours

| Élément | Explication simple |
|---|---|
| `.sort({ date: -1 })` | Trie du plus récent au plus ancien ; `1` ferait l'inverse |
| `toFixed(8)`, `toFixed(2)` | Garde 8 ou 2 décimales ; renvoie un texte, d'où `Number(...)` |
| `Date`, `default: Date.now` | Type date de Mongoose, rempli au moment de la création |
| CSS `grid`, `@media`, variables `--bg` | Cartes en colonnes, affichage mobile, couleurs du thème |

## 5. Limites connues

- Les prix sont saisis à la main : ils ne suivent pas le marché.
- Le jeton est dans `localStorage`, comme dans le cours. Un script malveillant injecté dans la page pourrait le lire.
- Deux ventes envoyées exactement au même instant pourraient toutes les deux passer la vérification. Une transaction MongoDB réglerait ce cas, mais elle dépasse le programme.
