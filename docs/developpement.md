# Développer et publier Plumes en vue

Les commandes se lancent à la racine du dépôt avec Node.js 24 et npm. Si vous utilisez nvm, `nvm use` lit la version indiquée dans [`.nvmrc`](../.nvmrc). Installez les dépendances avec `npm ci`.

## Lancer l’application en local

Utilisez un projet Firebase de test pour saisir des observations dans le navigateur. Si vous souhaitez uniquement lancer les tests ou compiler le projet, passez aux [contrôles](#contrôles-avant-une-pull-request).

1. Enregistrez une application Web dans le projet de test et créez la base Firestore par défaut. Appliquez les [règles d’accès](../rules/README.md) avant de saisir des données.
2. Dans Firebase Authentication, activez les connexions par adresse e-mail et mot de passe ainsi que les comptes anonymes. Vérifiez que `localhost` figure parmi les domaines autorisés.
3. Dans les paramètres du projet, ouvrez la configuration de l’application Web. Recopiez les valeurs correspondantes dans un fichier `.env.local` à la racine. Git ignore ce fichier.

```dotenv
VITE_API_KEY=apiKey
VITE_AUTH_DOMAIN=authDomain
VITE_PROJECT_ID=projectId
VITE_STORAGE_BUCKET=storageBucket
VITE_MESSAGING_SENDER_ID=messagingSenderId
VITE_APP_ID=appId
VITE_MEASUREMENT_ID=measurementId
```

Les noms à droite du signe `=` désignent les champs à remplacer. Vite intègre les variables `VITE_` au code envoyé au navigateur. N’y placez jamais de clé privée ni de compte de service.

[La configuration Firebase](../src/conf/firebase.js) initialise aussi App Check avec une clé de site reCAPTCHA v3 inscrite dans le code. Pour un autre projet, adaptez cette clé localement et vérifiez les domaines autorisés. Si App Check est obligatoire, suivez la [procédure de débogage Firebase](https://firebase.google.com/docs/app-check/web/debug-provider?hl=fr) sur votre poste. Gardez le jeton de débogage privé.

```sh
npm run dev
```

Ouvrez l’adresse indiquée par Vite, généralement [http://localhost:3000](http://localhost:3000). Relancez le serveur après avoir modifié `.env.local`. Le navigateur communique avec le projet choisi dans ce fichier, même si l’émulateur de test tourne sur votre machine.

## Contrôles avant une pull request

Le [workflow de contrôle](../.github/workflows/controles-pr.yml) exécute ces commandes pour les pull requests vers `develop`.

```sh
npm ci
npm test
npm exec -- eslint . --ignore-path .gitignore --ext .js,.vue
npm run build
```

Vitest ignore le scénario de reconnexion sans émulateur. Pour inclure ce scénario et les tests d’isolation entre comptes, suivez le [guide Firestore](../rules/README.md). La commande ESLint ci-dessus laisse les fichiers intacts. `npm run lint` applique des corrections.

La compilation produit `dist/`. Lancez `npm run preview` pour examiner cette version dans un navigateur. Pour essayer les fonctions connectées, configurez le projet de test **avant** de compiler.

### Navigation sur téléphone

En mode invité, vérifiez que « (Invité) » figure en plus petit à droite de « Plumes en vue », sur la même ligne, y compris à 320 px de large. Touchez le titre pour ouvrir les informations, puis revenez au comptage. Avec un compte connecté, le titre seul reste centré en hauteur. Vérifiez que le total et les commandes de modification restent visibles sous le bandeau lors du défilement.

Démarrez une promenade fictive. Ouvrez puis fermez « Ajouter une espèce ». Testez Accueil, Comptage et Carnet avec une marge système basse de 0, 24 puis 34 px. Dans Chromium, la commande DevTools `Emulation.setSafeAreaInsetsOverride` accepte par exemple `{"insets":{"bottom":24}}`.

Le fond de l’onglet actif doit atteindre le bas de l’écran et les libellés rester au-dessus des gestes système. Ce contrôle dans la console vérifie que les trois boutons touchent le bord inférieur et que la zone d’ajout reste accolée à la barre.

```js
const nav = document.querySelector('.v-bottom-navigation')
const buttons = [...nav.querySelectorAll('.v-btn')]
console.assert(buttons.length === 3 && buttons.every(b => b.getBoundingClientRect().bottom === innerHeight))
const centre = element => {
  const {top, height} = element.getBoundingClientRect()
  return top + height / 2
}
for (const button of buttons) {
  for (const selector of ['.nav-label', '.v-icon']) {
    console.assert(Math.abs(centre(button.querySelector(selector)) - centre(button)) < 1, selector)
  }
}
const add = document.querySelector('.add-species')
if (add) console.assert(add.getBoundingClientRect().bottom === nav.getBoundingClientRect().top)
```

## Repères dans le code

| Fonctionnalité | Fichiers et dossiers |
| --- | --- |
| Les écrans et la navigation | [Vues](../src/views) et [routes](../src/router/index.js) |
| La recherche et le comptage | [Catalogue des espèces](../src/conf/birds.js), [recherche](../src/helpers/birdTable.js) et [individus](../src/helpers/birdHelpers.js) |
| La sortie en cours et l’édition de l’historique | [État des observations](../src/store/observations.js) et [formulaires](../src/components/Forms) |
| Les lectures et écritures Firestore | [Abonnements par compte](../src/composables/useUserCollection.js) et [requêtes](../src/conf/requests) |
| La reprise après une coupure | [Suivi des écritures](../src/store/observationSync.js) et [messages de synchronisation](../src/components/ObservationSync.vue) |

## Déploiement

Une pull request vers `develop` lance les contrôles sans publier le site. Une fois la fusion effectuée, GitHub Actions compile l’application avec la configuration du projet cible et publie `dist/` sur Firebase Hosting.

| Branche mise à jour | Site | Projet Firebase | Workflow |
| --- | --- | --- | --- |
| `develop` | [Préproduction](https://preprod-bird-watcher.web.app/) | `preprod-bird-watcher` | [Déploiement de test](../.github/workflows/firebase-hosting-dev-merge.yml) |
| `main` | [Production](https://bird-watcher-85fb3.web.app/) | `bird-watcher-85fb3` | [Déploiement public](../.github/workflows/firebase-hosting-merge.yml) |

Tout envoi sur l’une de ces branches déclenche son déploiement, même si seuls des fichiers Markdown ont changé. Les [règles Firestore](../rules/README.md) se publient séparément. Le fichier `.firebaserc` contient une virgule manquante entre les deux projets. Indiquez explicitement le projet à la CLI Firebase.

Avant de livrer sur `main`, vérifiez la version de préproduction avec un compte de test, notamment la [reconnexion](sorties-hors-ligne.md) et la [mise à jour de l’application installée](dependances.md). Après accord, vérifiez le contenu de la fusion puis retrouvez le commit déployé dans [GitHub Actions](https://github.com/JimmyLefrancois/bird-watcher/actions). Contrôlez la page publique et les ressources servies, y compris `sw.js`.

En cas de régression, préparez un correctif ou une annulation du changement concerné et vérifiez la compatibilité avec les données déjà enregistrées. Revenir à une version précédente du site ne restaure ni les données ni les règles Firestore.

[Retour au README](../README.md)
