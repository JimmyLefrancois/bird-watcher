# Retrait des affûts

Archiver un lieu écrit uniquement `archived: true` sur son document dans `places`. Les documents sans ce champ restent actifs. L’application exclut les archives des nouvelles sorties et de la gestion des lieux. Le filtre historique et les anciennes sorties continuent de résoudre le nom par identifiant. Aucune réécriture des observations ni migration préalable ne sont nécessaires.

Un affût déjà supprimé utilise le texte de la sortie s’il existe, puis le libellé « Affût indisponible ». Le nom original ne peut pas être reconstitué sans sauvegarde.

Pour réactiver un lieu, rétablir `archived: false` sur le document concerné après avoir vérifié les éventuels homonymes. Une ancienne version de l’application ignore ce champ et rend de nouveau tous les lieux sélectionnables. Elle peut encore les supprimer définitivement. Actualiser les anciens clients avant de tester.
