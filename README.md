# essentials

## Project setup

```
# yarn
yarn

# npm
npm install

# pnpm
pnpm install

# bun
bun install
```

### Compiles and hot-reloads for development

```
# yarn
yarn dev

# npm
npm run dev

# pnpm
pnpm dev

# bun
bun run dev
```

### Compiles and minifies for production

```
# yarn
yarn build

# npm
npm run build

# pnpm
pnpm build

# bun
bun run build
```

### Lints and fixes files

```
# yarn
yarn lint

# npm
npm run lint

# pnpm
pnpm lint

# bun
bun run lint
```

### Customize configuration

See [Configuration Reference](https://vitejs.dev/config/).

## Vérifier une pull request

Avec Node.js 24 et npm, depuis la racine du dépôt, exécuter les mêmes étapes que GitHub Actions.

```sh
npm ci
npm test
npm exec -- eslint . --ignore-path .gitignore --ext .js,.vue
npm run build
```

Vitest découvre les tests dans le dépôt. Utiliser uniquement des données fictives, des doubles ou des émulateurs locaux. Ces contrôles ne nécessitent aucune clé Firebase. La commande ESLint ci-dessus laisse les fichiers intacts, tandis que `npm run lint` applique les corrections.

Le workflow de contrôle s’exécute pour les PR vers `develop`. Il ne publie rien. Les workflows de déploiement restent séparés.
