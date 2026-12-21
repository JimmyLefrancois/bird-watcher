# Indicateurs privés sur trente jours

Aucune collecte supplémentaire dans l’application. Le module admin/statistiques.mjs calcule à la demande sur un inventaire minimal en mémoire. Un compte actif désigne un UID avec au moins une sortie terminée et synchronisée dans les 30 derniers jours. Les simples visites ne sont pas mesurées. Un invité converti conserve son UID. Deux comptes de la même personne peuvent compter deux fois.

Avant tout calcul réel, documenter la mise en balance de l’intérêt légitime, mettre à jour l’information, traiter les oppositions et vérifier les quotas. Ne pas collecter l’historique de navigation. Uniquement dans une session d’administration autorisée, vérifier le projet et estimer le volume maximal de lectures, y compris les index et la pagination. Soustraire les lectures déjà utilisées et réserver une marge pour le carnet. Si le coût est inconnu ou excessif, renoncer. Aucun droit supplémentaire côté application. Le plafond de lignes du module protège le calcul, pas une extraction déjà réalisée.

Utiliser une seule photo logique des comptes autorisés avec le statut invité actuel et une seule ligne par sortie terminée. Ne pas passer de noms, de notes, de coordonnées, de jetons, d’e-mails ou de clés privées. Convertir les fins en millisecondes selon un fuseau documenté, les anciens horaires locaux pouvant être ambigus. Exemple fictif :

```js
import {rapport} from './admin/statistiques.mjs'
const projet = 'demo-plumes'
const au = Date.now()
const comptes = [{uid:'exemple', projet, invite:true}]
const sorties = [{uid:'exemple', projet, id:'s1', fin:au, nombre:2}]
console.log(rapport({projet, comptes, sorties, au, plafond:2}))
```

Détruire les entrées après calcul. Conserver uniquement les totaux mensuels internes utiles à la décision, à réexaminer après douze mois. Une valeur null est masquée, pas nulle. Le seuil de cinq n’est pas une garantie d’anonymat. Éviter les croisements et comparaisons révélant un individu. Aucun classement d’espèces rares ou localisées. Un futur classement global nécessiterait au minimum un seuil par observateur distinct et une nouvelle évaluation de confidentialité.
