# Fin de la mesure GA4

Le HTML commun ne charge plus la balise. La configuration Firebase ignore les anciens identifiants de mesure. App Check reste actif.

Tester une installation neuve puis une installation actualisée après fermeture des anciens onglets. Dans Réseau et Stockage, vérifier la connexion, la création de compte, le mode invité et /gestion-de-mon-compte?mode=resetPassword&oobCode=FAUX. Aucune requête GA4 ou Tag Manager, aucun nouveau cookie _ga, aucun paramètre de réinitialisation envoyé à un outil de mesure. Un code de test peut produire une erreur Firebase attendue.

Les anciens cookies et rapports ne disparaissent pas par cette modification. Dans les deux propriétés, contrôler en privé les flux, l’historique des URL sensibles, les accès, l’association Firebase, les durées et les possibilités de suppression ciblée. Documenter les décisions et évaluer tout incident avéré avant action. Ne jamais copier de lien réel dans un ticket.
