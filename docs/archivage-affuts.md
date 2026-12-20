# Archiver un affût

Une fois en ligne, ouvrez **Mes lieux d'observations**, touchez l’icône d’archive du lieu, puis confirmez avec **Archiver**.

Le lieu disparaît de cette liste et des choix proposés pour une nouvelle sortie. Pour retrouver les anciennes sorties, ouvrez **Mes observations**, puis **Filtres**. Choisissez **Affût** et sélectionnez le lieu archivé. Si vous modifiez une de ces sorties, vous pouvez conserver son ancien lieu.

## Deux lieux portent le même nom

Le formulaire vérifie les doublons parmi les lieux actifs du compte. Il ignore les majuscules et les espaces en début et en fin de saisie. Vous pouvez donc réutiliser le nom d’un lieu archivé. Le nouveau lieu aura son propre identifiant et son historique restera distinct. Pour les reconnaître dans les filtres, donnez-leur des noms différents.

## Conservation des données

L’[archivage](../src/conf/requests/places.js) ajoute `archived: true` au document de la collection `places`. Les lieux sans ce champ restent actifs. L’application retrouve le nom grâce à `existingLocation` dans chaque sortie de type affût. Il n’y a aucune observation à réécrire.

Si une ancienne version a supprimé le document, l’application affiche le texte du champ `location` s’il existe. Sinon, elle indique « Affût indisponible ». Sans texte ni sauvegarde, elle ne peut pas retrouver le nom d’origine.

L’interface ne propose pas de restauration. Pour réactiver un lieu, vérifiez le propriétaire et les éventuels homonymes, puis rétablissez `archived: false` sur le document d’origine. Un ancien client qui ignore ce champ peut encore proposer ou supprimer le lieu. Mettez-le à jour avant de vérifier le résultat.

[Retour au README](../README.md)
