# Conserver son carnet

Dans Accueil, ouvre « Exporter mon carnet ». Pour un PDF, choisis « Imprimer / PDF » puis « Enregistrer au format PDF » si ton appareil le propose. Avant de partager, relis les lieux et les notes. Les coordonnées sont exclues par défaut. Si tu les inclus, leur précision reste celle de la saisie.

Une demande en ligne relit les deux collections du compte (lectures Firestore décomptées du quota). Ces lectures successives ne constituent pas une sauvegarde transactionnelle. Hors ligne ou en cas d’échec, seuls le cache chargé et les copies locales disponibles sont exportés. Attends la fin de la synchronisation et vérifie le résultat avant de supprimer un compte.

Le JSON version 1 contient les tableaux lieux et sorties. Chaque sortie conserve son identifiant, son type (1 pour affût, 2 pour promenade), le lieu libre ou la référence lieuId, les dates locales, les notes et les individus. Les heures inconnues restent absentes ou nulles. Le champ gps indique le choix d’inclusion. Le champ incomplet signale une vérification nécessaire. Une copie locale différente du serveur peut porter le même identifiant. Compare les sources avant de compter les individus.

Le CSV UTF-8 utilise le point-virgule et une ligne par lieu, individu ou sortie vide. Les cellules de texte ressemblant à des formules reçoivent une apostrophe. Utilise le JSON pour retrouver le texte brut.
