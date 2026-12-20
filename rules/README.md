# Règles d’accès à Firestore

Les [règles du dépôt](../firestore.rules) utilisent le champ `user` pour rattacher chaque document des collections `observations` et `places` à un compte Firebase. Un invité possède lui aussi un identifiant. Une personne sans session ne peut ni lire ni écrire.

| Opération | Condition |
| --- | --- |
| Créer | Le champ `user` du nouveau document correspond à `request.auth.uid`. |
| Lire ou supprimer | Le document appartient au compte connecté. |
| Modifier | Le compte possède le document avant et après la modification. |

Les [requêtes de liste](../src/composables/useUserCollection.js) incluent `where('user', '==', owner)`. Firestore refuse une requête qui pourrait renvoyer les documents d’un autre compte. Il ne filtre pas les résultats à la place du client.

Un document ancien sans propriétaire valide reste inaccessible depuis l’application. Le champ `isPublic` ne donne aucun droit de lecture. Les autres collections et les sous-collections sont fermées. Ces règles contrôlent la propriété des documents, sans valider le détail de chaque observation.

## Lancer les tests avec l’émulateur

Utilisez Node.js 24, npm et Java 21. Vérifiez que le port `8180` est libre, puis lancez ces commandes à la racine du dépôt.

```sh
npm ci
npm ci --prefix rules
npx --yes firebase-tools@14.27.0 emulators:exec --config firebase.rules.json --project demo-plumes --only firestore "npm --prefix rules test && npm test"
```

Le premier lancement peut télécharger Firebase CLI et l’émulateur. La commande démarre Firestore sur `127.0.0.1:8180` avec le projet fictif `demo-plumes`. La [suite d’isolation](isolation.mjs) réinitialise les données de cet émulateur, puis vérifie les accès entre comptes, y compris les refus. Des traces `PERMISSION_DENIED` sont donc attendues. Vérifiez le bilan final des tests.

Une fois les règles vérifiées, Vitest exécute les tests de l’application, dont le scénario de reconnexion. Pour ne vérifier que les règles, remplacez la commande entre guillemets par `"npm --prefix rules test"`. La [configuration de l’émulateur](../firebase.rules.json) ne change pas la connexion de l’application lancée par `npm run dev`.

## Publier une modification des règles

Les déploiements du site concernent uniquement Firebase Hosting. Une modification de `firestore.rules` sur GitHub ne change donc pas les droits en ligne.

1. Comparez le fichier avec les règles actives de chaque projet et conservez une copie datée de ces dernières. Vérifiez l’effet de la modification sur les anciens documents et les autres clients éventuels.
2. Exécutez les tests locaux. Faites valider les changements avant publication.
3. Dans [Firebase en préproduction](https://console.firebase.google.com/project/preprod-bird-watcher/firestore/databases/-default-/security/rules), ouvrez **Firestore Database**, puis **Règles**. Vérifiez le projet et la base avant de publier le jeu complet de règles. Les autorisations se cumulent. Une ancienne règle trop large peut encore donner accès aux données d’un autre compte.
4. Avec des comptes de test, vérifiez les anciennes observations, la création d’un lieu, la saisie hors ligne et le retour du réseau. Vérifiez aussi le compte invité.
5. Après validation, appliquez les mêmes règles en [production](https://console.firebase.google.com/project/bird-watcher-85fb3/firestore/databases/-default-/security/rules). Comparez le contenu publié au fichier validé. En cas de problème, revenez à une version dont les restrictions d’accès ont été vérifiées.

Sur téléphone, activez la version pour ordinateur du navigateur si l’onglet **Règles** est masqué.

[Retour au README](../README.md)
