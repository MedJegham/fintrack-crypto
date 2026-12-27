# Questions possibles du jury

Entraînez-vous à répondre sans lire, en montrant le fichier indiqué.

## Architecture

**Pourquoi séparer routes, contrôleurs et modèles ?**
Chaque fichier a un seul rôle : la route choisit la fonction, le contrôleur applique la logique, le modèle décrit les données. C'est plus facile à lire et à corriger.

**Que se passe-t-il quand j'ouvre le tableau de bord ?**
`Dashboard.jsx` appelle `/dashboard`, l'intercepteur ajoute le jeton, `protect` le vérifie, le contrôleur calcule et répond en JSON, `setData` affiche le résultat.

**Qu'est-ce qu'un middleware ?**
Une fonction exécutée entre la requête et le contrôleur. Elle appelle `next()` pour continuer, ou répond elle-même. Exemple : `authMiddleware.js`.

## Base de données

**Où est la relation N:N ?**
Dans `portfolioModel.js` : `assets` est un tableau de références. Un portefeuille contient plusieurs cryptos, et une crypto peut être dans plusieurs portefeuilles.

**Comment la relation 1:1 est-elle garantie ?**
`Profile.user` est `unique` : MongoDB refuse un deuxième profil pour le même utilisateur.

**Que fait `populate()` ?**
Il remplace un id par le document correspondant, grâce à `ref`.

**Pourquoi ne pas enregistrer la quantité détenue ?**
Elle se déduit des transactions. L'enregistrer créerait deux sources qui pourraient se contredire.

**Pourquoi un prix dans Transaction et un autre dans Asset ?**
Le premier est le prix payé, fixe. Le second est le prix actuel, qui sert à calculer la valeur.

**Pourquoi interdire de supprimer une crypto utilisée ?**
Les portefeuilles et les transactions garderaient une référence vers un document qui n'existe plus.

## Sécurité

**Différence entre hacher et chiffrer ?**
Un hachage ne s'inverse pas. À la connexion, `bcrypt.compare` hache le mot de passe saisi et compare.

**À quoi sert le sel ?**
Deux mots de passe identiques donnent deux hash différents.

**Que contient le jeton ?**
L'id de l'utilisateur et la date d'expiration. Il est signé, pas chiffré : on peut le lire, mais pas le modifier sans `JWT_SECRET`.

**Différence entre 401 et 403 ?**
401 : je ne sais pas qui vous êtes. 403 : je le sais, mais vous n'avez pas le droit.

**Peut-on s'inscrire comme administrateur ?**
Non. `register` écrit toujours `role: 'user'`, même si la requête contient autre chose.

**Peut-on lire le portefeuille d'un autre ?**
Non. La recherche utilise l'id et le propriétaire : la réponse est 404.

**`AdminRoute` suffit-il à protéger la page ?**
Non, c'est de l'affichage. La vraie protection est `adminOnly` sur le serveur.

**Pourquoi vérifier la longueur du mot de passe dans le contrôleur ?**
Le modèle ne reçoit que le hash, qui fait toujours 60 caractères. Un `minlength` dans le schéma ne détecterait rien.

## React

**Différence entre props et state ?**
Les props viennent du parent et ne se modifient pas. Le state appartient au composant ; le changer relance l'affichage.

**Que veut dire `[]` dans `useEffect` ?**
L'effet s'exécute une fois, à l'ouverture. Avec `[id]`, il s'exécute aussi quand `id` change.

**Qu'est-ce qu'un formulaire contrôlé ?**
La valeur du champ vient du state, et `onChange` met le state à jour.

**Pourquoi Redux et Context ?**
Redux gère la session, lue par plusieurs composants et par Axios. Context suffit pour le thème, une seule valeur simple.

**Pourquoi `key` dans une liste ?**
React reconnaît ainsi chaque élément quand la liste change.

**Pourquoi l'utilisateur reste-t-il connecté après F5 ?**
`authSlice` relit `localStorage` au démarrage.

## Transactions

**Comment empêcher de vendre trop ?**
`createTransaction` calcule la quantité détenue avec `calculateQuantity` et répond 400 si la vente la dépasse.

**Pourquoi refuser parfois une suppression ?**
Supprimer un achat déjà revendu donnerait une quantité négative.

**Pourquoi `toFixed(8)` ?**
`0.7 + 0.1` donne `0.7999999999999999`. L'arrondi corrige l'erreur ; 8 décimales correspondent à la précision du Bitcoin.

## Déploiement

**Qu'est-ce que CORS ?**
Le navigateur bloque une page qui appelle un autre domaine, sauf si l'API l'autorise. `CORS_ORIGINS` contient l'adresse Vercel.

**Pourquoi `.env` n'est-il pas sur GitHub ?**
Il contient le mot de passe de la base et le secret JWT. Les valeurs sont saisies dans Render.

**À quoi sert `vercel.json` ?**
Toutes les adresses renvoient `index.html`. Sinon, F5 sur `/portfolios` donnerait une erreur 404.

## Modifications en direct à préparer

- Passer la durée du jeton à 2 heures : `expiresIn` dans `authController.js`.
- Afficher 10 transactions récentes au lieu de 5 : `dashboardController.js`.
- Exiger 8 caractères pour le mot de passe : `authController.js` et `Register.jsx`.
- Ajouter un champ à une crypto : `assetModel.js`, `assetController.js`, `AdminDashboard.jsx`.
