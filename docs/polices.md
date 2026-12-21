# Vérifier les icônes hors connexion

Le plugin unplugin-fonts parcourait toutes les polices du build pour ajouter des liens de préchargement. La feuille Roboto est locale et importée dans le style principal. La feuille Material Design Icons laisse le navigateur choisir le premier format pris en charge.

## Mesure locale

Dans un profil Chromium vierge, servir la compilation sur localhost et filtrer les requêtes de la page sur materialdesignicons. Comparer les liens de préchargement du HTML, les formats demandés et les tailles dans dist/assets.

| Version | Préchargements HTML de polices | Fichiers distincts demandés par la page | Taille sur disque |
| --- | ---: | --- | ---: |
| develop à 086e3e6 | 4 | WOFF2, WOFF, TTF | 2 298 860 octets |
| Après correction | 0 | WOFF2 | 403 216 octets |

Le WOFF2 apparaissait auparavant avec et sans paramètre de version. On le compte une seule fois. La mesure exclut les requêtes du service worker. Les tailles ne mesurent pas le transfert réseau.

## Test de régression

1. Ouvrir la version précédente et attendre que le service worker contrôle la page.
2. Servir la nouvelle compilation sur la même origine. Demander la mise à jour du service worker, puis choisir « Actualiser » dans l’application.
3. Couper le réseau et recharger. Vérifier la police Material Design Icons dans document.fonts et les pictogrammes du menu. Refaire le test sur une installation neuve puis vérifier le comptage avec un compte fictif.

Workbox conserve le WOFF2 et ignore le paramètre v lors de la recherche dans le précache. Sans cette option, la feuille demande une URL versionnée absente du cache. Le nom du fichier contient déjà une empreinte qui change avec son contenu.

## Provenance et crédits

- Roboto, sous-ensembles latin et latin étendu de @fontsource-variable/roboto 5.3.1, graisses 100 à 900. Voir [SIL OFL 1.1](../public/Roboto-LICENSE.txt). Vérifier « Œil, Étang, mâle » en mode avion et aucune requête de l’application vers Google Fonts.
- Material Design Icons, Pictogrammers, licence du paquet @mdi/font (police Apache 2.0). Vue Datepicker, Vuepic, MIT pour les pictogrammes du sélecteur. Licences distribuées dans /Licences-icones.txt.
- Roselière dans src/assets/roseliere.svg. Conserver la provenance des dessins, du colibri et de ses déclinaisons, des images background.jpg et add-background.jpg ainsi que la source de src/conf/birds.js. Les justificatifs des ressources historiques ne sont pas établis par leur présence dans le dépôt. Obtenir les originaux, crédits et autorisations de redistribution avant le Store ou remplacer ces ressources.
