# Mettre à jour les dépendances

Utilisez Node.js 24 et npm. Le [manifeste](../package.json) indique les versions acceptées et [package-lock.json](../package-lock.json) fixe celles que `npm ci` installe. Les tests de règles ont leur [propre manifeste](../rules/package.json) et leur propre verrou dans `rules/`.

## Préparer une mise à jour

1. Partez d’une copie de travail propre. Exécutez `npm ci` puis `npm ls --depth=0` pour relever les versions installées.
2. Traitez les changements de version majeure séparément. Relisez les modifications du manifeste et du verrou, y compris celles des dépendances indirectes.
3. Rejouez les [contrôles de la pull request](developpement.md#contrôles-avant-une-pull-request). Si Firebase change, ajoutez les [tests avec l’émulateur](../rules/README.md).
4. Comparez `dist/manifest.webmanifest`, `dist/sw.js` et les ressources mises en cache avec la version précédente. Vérifiez en particulier que les écrans nécessaires à la saisie restent disponibles hors ligne.

Le [test de compatibilité](../tests/compatibilite.test.js) couvre la commande de mise à jour et la lecture d’une ancienne sortie sans coordonnées ni identifiants individuels.

## Vérifier la mise à jour sur téléphone

Avant le déploiement de préproduction, ouvrez la version installée avec un compte de test et enregistrez une sortie fictive. Après le déploiement, rouvrez l’application en ligne. Si le message « Une nouvelle version de Plumes en vue est disponible. » apparaît, touchez **Actualiser**. Si le service worker reste identique, aucun bandeau ne s’affiche.

Retrouvez la sortie dans l’historique. Passez en mode avion, fermez puis rouvrez l’application et vérifiez la saisie. Rétablissez le réseau pour contrôler la synchronisation.

En cas de régression, restaurez ensemble le manifeste et son verrou à la dernière version validée, puis rejouez les contrôles.

## Choix de maintenance

La [mise à jour de Vite vers 5.4.21](https://github.com/JimmyLefrancois/bird-watcher/pull/45) a aussi retiré cinq dépendances directes. Les fonctions utilisées viennent de `@vueuse/core` et `@vueuse/firebase`. Le navigateur fournit `crypto.randomUUID()` et Vite configure les polices. Le code n’importe plus directement `vue-use`, `vuefire`, `uuid`, `roboto-fontface` ou `core-js`. Certaines peuvent encore apparaître comme dépendances indirectes.

`@vite-pwa/assets-generator` sert à la génération manuelle d’icônes. Aucun script npm du dépôt ne l’appelle.

[Retour au README](../README.md)
