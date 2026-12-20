# Vérifier les accès Firestore en local

Le client filtre les collections `observations` et `places` avec le champ `user` de la session Firebase. Ces règles proposées autorisent chaque compte, y compris un invité authentifié, à lire et modifier uniquement ses documents. Le changement de propriétaire est interdit. L’application ne propose actuellement aucune consultation publique. Le champ `isPublic` seul ne donne donc aucun accès. Les autres chemins sont fermés.

## Lancer les tests

Utiliser Node.js 24 et Java 21. Depuis la racine du dépôt, lancer les commandes suivantes.

```sh
npm ci --prefix rules
npx --yes firebase-tools@14.27.0 emulators:exec --config firebase.rules.json --project demo-plumes --only firestore "npm --prefix rules test"
```

Le projet fictif `demo-plumes` et l’hôte local sont imposés par la suite. Les données de cet émulateur de test sont réinitialisées. Les refus attendus peuvent générer des traces PERMISSION_DENIED. Vérifier le résultat final des cinq tests. Le fichier historique .firebaserc comporte une virgule manquante. La commande précise le projet explicitement et ne dépend pas de cet alias.

## Avant toute publication

Le dépôt ne fournit pas de copie vérifiable des règles actives. Comparer séparément les règles de chaque environnement avec cette proposition. Vérifier les éventuels autres clients, les usages publics et les anciens documents sans propriétaire. Ceux-ci resteraient inaccessibles. Conserver la version précédente pour permettre un retour arrière. Faire valider les différences avant toute publication indépendante de l’hébergement. Le fichier firebase.rules.json sert uniquement aux tests locaux.
