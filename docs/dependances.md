# Vérifier les dépendances

Utiliser Node.js 24 LTS (voir `.nvmrc`) et npm. Exécuter chaque étape sur une copie de travail propre, avec des données de test.

## Lots du ticket 32

1. Retirer cinq dépendances directes sans import ni usage dans la configuration. Les composables viennent de `@vueuse/core` et `@vueuse/firebase`, ce qui permet de retirer `vue-use` et `vuefire`. L’application utilise `crypto.randomUUID()`, la configuration des polices de Vite et aucun import de polyfills `core-js`. Retirer aussi `uuid`, `roboto-fontface` et `core-js` des dépendances directes. Les dépendances transitives restent gérées par npm.
2. Passer de Vite 5.4.11 à 5.4.21 dans la même branche de maintenance. Conserver les versions de Vue, Vuetify, Firebase et du plugin PWA. La configuration des outils de test correspond à celle des autres PR.

L’outil de développement `@vite-pwa/assets-generator` reste disponible pour la génération manuelle d’icônes. Aucun script du dépôt ne l’appelle. Vérifier son usage avant de le retirer dans un autre lot.

## Contrôles pour chaque lot

```sh
npm ci
npm ls --depth=0
npm test
npm exec -- eslint . --ignore-path .gitignore --ext .js,.vue
npm run build
```

Le test de compatibilité vérifie la commande du bandeau de mise à jour et la lecture d’une sortie fictive sans coordonnées ni identifiants individuels. Comparer les fichiers `dist/manifest.webmanifest`, `dist/sw.js` et les ressources précachées avec le lot précédent.

En préproduction, ouvrir une ancienne version installée avec un compte de test et conserver une sortie fictive. Après mise à disposition d’une version modifiée, accepter le bandeau, vérifier l’historique puis relancer hors connexion. Un service worker identique ne déclenche pas de nouveau bandeau.

Si une régression apparaît, revenir au dernier lot validé en restaurant ensemble le manifeste npm et son verrou, puis relancer les contrôles. Évaluer les montées de versions majeures séparément.
