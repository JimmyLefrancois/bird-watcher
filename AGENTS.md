# Contribuer à Plumes en vue

## Préparer le changement

- Lire le ticket et ses critères de validation. Vérifier les branches et les pull requests ouvertes avant de commencer. Préserver les modifications locales.
- Partir de la dernière version de `develop` et créer une branche par ticket, par exemple `fix/42-commentaire-oiseau`. Limiter la pull request au changement, à ses tests et à sa documentation.
- Rédiger les tickets et les pull requests en français. Décrire le problème avec un exemple reproductible et des données fictives.

## Préserver les données

- Garder les identifiants des espèces et des individus. Vérifier la lecture des anciens documents Firestore et des copies locales en attente. Si le modèle évolue, documenter la transition et le retour arrière.
- Tester séparément la saisie d’une sortie en cours et la modification d’une sortie terminée. Vérifier qu’un changement de compte ne laisse aucune donnée du compte précédent à l’écran.
- Pour une correction, reproduire le problème et ajouter un test de régression. Pour une écriture distante, couvrir aussi les refus et les coupures réseau. Utiliser des données fictives, des doubles ou l’émulateur. Garder les données de production hors des tests.

## Vérifier et livrer

Suivre les [contrôles locaux](docs/developpement.md#contrôles-avant-une-pull-request). Pour une modification des accès ou de la synchronisation, exécuter les [tests Firestore](rules/README.md). La commande `npm run lint` modifie les fichiers. Relire le diff avant de conserver ses corrections.

Ouvrir la pull request vers `develop`. Indiquer le ticket, le comportement avant et après le changement et les étapes de vérification en préproduction. Distinguer les tests réussis, les échecs et les contrôles omis en précisant pourquoi.

Laisser la décision de fusion à Jimmy. Chaque envoi sur `develop` publie en préproduction et chaque envoi sur `main` publie en production. Attendre son accord explicite avant de fusionner ou de déployer en production. Les règles Firestore suivent une [procédure séparée](rules/README.md).
