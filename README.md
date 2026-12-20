# Plumes en vue

[Ouvrir Plumes en vue](https://bird-watcher-85fb3.web.app/)

Plumes en vue est un carnet de terrain pour compter les oiseaux et garder une trace de vos sorties. Vous pouvez retrouver une observation par lieu ou par espèce. Si vous partez dans un coin sans réseau, ouvrez l’application et connectez-vous avant de partir.

## Première sortie

1. Connectez-vous ou choisissez **Continuer en invité**.
2. Ouvrez **Nouvelle observation**. Choisissez **Affût** pour réutiliser un lieu enregistré ou en créer un avec **+**. En **Promenade**, saisissez librement le nom du lieu.
3. Touchez **Créer Observation**, puis cherchez une espèce. Par exemple, tapez « mesange » et sélectionnez « Mésange bleue ». La première est déjà comptée. Si vous en voyez une deuxième, touchez **+** sur la même ligne.
4. Dépliez la ligne pour annoter un individu ou le retirer du décompte. Vous pouvez aussi commenter toute la sortie. La géolocalisation est facultative.
5. Touchez **Finaliser la sortie**, puis **Finaliser**. Vous la retrouverez dans **Mes observations**. Dans **Filtres**, choisissez d’abord le type de sortie pour faire apparaître le champ du lieu.

En mode invité, utilisez **Créer mon compte** depuis la même session pour retrouver vos observations sur un autre appareil. Si l’inscription échoue, restez connecté et réessayez. Vos sorties ne sont pas transférées si vous vous connectez à un compte existant.

## Questions pratiques

- [Comment savoir si ma sortie a bien été enregistrée hors connexion ?](docs/sorties-hors-ligne.md)
- [Comment retirer un affût de la liste sans perdre son nom dans l’historique ?](docs/archivage-affuts.md)

## Développement

Le projet utilise Vue 3, Vuetify, Pinia et Firebase. Avec Node.js 24 et npm, vous pouvez lancer les tests sans configurer Firebase.

```sh
git clone https://github.com/JimmyLefrancois/bird-watcher.git
cd bird-watcher
git switch develop
npm ci
npm test
```

Pour ouvrir l’application en local, [configurez un projet Firebase de test](docs/developpement.md) puis lancez `npm run dev`. Le test de reconnexion et les tests des règles nécessitent [l’émulateur Firestore](rules/README.md).

| Besoin | Guide |
| --- | --- |
| Installer le projet, vérifier une modification ou publier une version | [Développement et déploiement](docs/developpement.md) |
| Comprendre les accès aux données et les tester | [Règles Firestore](rules/README.md) |
| Mettre à jour un paquet ou tester le cache de l’application | [Dépendances et mises à jour](docs/dependances.md) |
| Préparer une contribution | [Conventions du dépôt](AGENTS.md) |
