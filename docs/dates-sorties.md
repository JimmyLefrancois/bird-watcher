# Dates des sorties terminées

Le début et la fin restent des heures locales à la minute, sans conversion UTC. Une sortie peut durer moins d’une minute ou passer minuit. Il faut renseigner les deux dates avant d’enregistrer.

Un oiseau ajouté après la sortie reçoit un nouvel identifiant et une date `null`, affichée « Heure inconnue ». La correction ne renseigne aucune position. Les relevés précédents gardent leur heure, leur position et leurs identifiants. Aucune migration n’est nécessaire.

En cas de retour à une ancienne version, conserver les valeurs nulles et garder le traitement « Heure inconnue » dans les vues de détail. Sans cette précaution, JavaScript interprète la valeur nulle comme le début de 1970. Les dates déjà faussées ne sont pas corrigées automatiquement.
