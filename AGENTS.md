# Contribuer à Plumes en vue

Cette application Vue 3 utilise Pinia, Vuetify et Firebase. Les observations et les lieux doivent rester lisibles sur les appareils qui ont déjà des données en cache.

## Du ticket à la pull request

- Lire le ticket et ses critères de validation. Vérifier les branches et les PR existantes pour éviter les doublons.
- Pour chaque ticket, partir de la dernière version de `develop` et créer une branche dédiée, par exemple `fix/42-commentaire-oiseau`. Préserver les modifications locales en cours.
- Limiter chaque PR à un changement indépendant, à ses tests et à sa documentation. Rédiger les tickets et les PR en français.
- Ouvrir la PR vers `develop`. Indiquer le numéro du ticket, le comportement avant et après correction, les vérifications effectuées et les étapes pour reproduire le scénario en préproduction.
- Laisser la décision de fusion à Jimmy. Un push sur `develop` déclenche le déploiement en préproduction. Un push sur `main` déclenche le déploiement en production. Attendre une validation explicite avant de fusionner ou de déployer en production.

## Données et tests

- Préserver les identifiants des espèces et des individus ainsi que la compatibilité avec les anciens documents Firestore. Pour une évolution du modèle, expliquer la transition et la marche à suivre en cas de régression.
- Pour chaque correction, reproduire le problème, ajouter un test de régression et vérifier le comportement attendu après correction. Utiliser des données fictives, des doubles de test ou les émulateurs Firebase. Ne jamais utiliser les données de production pour les tests.
- Pour les changements liés à la saisie, vérifier séparément la sortie en cours et l’édition d’une sortie terminée. Pour les écritures distantes, vérifier aussi les refus et les interruptions réseau.

## Vérifications locales

Installer les dépendances avec `npm ci`. Lancer les tests disponibles avec `npm run test --if-present`, puis `npx eslint . --ignore-path .gitignore --ext .js,.vue` et `npm run build`. La commande `npm run lint` applique des corrections automatiques. Vérifier le diff avant de conserver ces changements.

Si une vérification ne peut pas être exécutée, le préciser dans la PR avec sa raison. Ne jamais présenter une vérification ignorée comme réussie.
