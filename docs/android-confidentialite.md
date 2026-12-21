# Préparer Google Play sans dépense

La PWA reste disponible sans publication Android. Aucun achat ni ouverture de compte. Vérifier avant toute inscription le tarif, actuellement annoncé à 25 USD en une fois pour un nouveau compte développeur, et les conditions de vérification et de test. Si des frais sont nécessaires, différer la publication.

## Brouillon de la fiche

Plumes en vue est un carnet privé d’observations gratuit, sans publicité. Éditeur personnel établi en France. Utilisation autonome envisagée à partir de 15 ans en France. Les plus jeunes utilisent le compte du parent sous sa supervision. Ce choix ne suffit pas à exclure les enfants du public réel. Évaluer visuels, communication, pays et tranches Play avant de cocher les cases. Si l’audience inclut des enfants, auditer les SDK et les flux avant détermination de l’âge, prévoir si nécessaire un écran neutre et bloquer les traitements incompatibles. Pas de date de naissance complète par défaut. Ne pas déclarer une cible adulte pour éviter les règles Familles.

| Sécurité des données à confirmer sur le binaire signé | Finalité | Facultatif |
|---|---|---|
| E-mail, identifiant Auth, UID invité | Compte et synchronisation | Courriel facultatif pour invité, identifiant nécessaire au carnet |
| Lieux, horaires, espèces et commentaires | Contenu utilisateur privé | Selon saisie |
| Localisation | Ajout GPS au carnet | Oui. Déclarer la précision selon les définitions Play. Même 100 m peut relever de la localisation précise. |
| IP, informations appareil, identifiants techniques, App Check, navigateur et SDK | Sécurité et fonctionnement | À inventorier par flux |
| Usage agrégé éventuel | Statistiques | Vérifier les données sources avant agrégation |

Revoir chaque flux pour collecte, transfert hors appareil, partage et exceptions prestataires, chiffrement en transit, durée et suppression. Ne pas déclarer aucune donnée sur la seule base de l’absence de publicité. Tester le paquet final, y compris les ressources web et les SDK transitifs. Vérifier la classification IARC, les pays, la fiche développeur, le contact public et les accès de revue avec un compte fictif.

## Conditions avant soumission

- Ouvrir /confidentialite et /suppression-compte sur le domaine de production sans session, en HTML public non modifiable, sans restriction géographique. Copier les URL finales dans Play Console. Vérifier nom de l’application et de l’éditeur.
- Tester la demande de suppression depuis l’application et après désinstallation. Vérifier les données associées, le délai de sept jours, l’annulation et les conservations résiduelles.
- Inspecter les permissions du manifeste fusionné. Aucune localisation en arrière-plan. Tester le refus et l’usage sans GPS, la granularité système, le compte parental et l’absence de publicité. Pas de position précise dans une application ciblant exclusivement les enfants.
- Revoir [données utilisateur](https://support.google.com/googleplay/android-developer/answer/10144311?hl=fr), [suppression](https://support.google.com/googleplay/android-developer/answer/13327111?hl=fr), [familles](https://support.google.com/googleplay/android-developer/answer/9893335?hl=fr) et [inscription](https://support.google.com/googleplay/android-developer/answer/6112435?hl=fr) au jour de soumission. Conserver la date, les résultats et les arbitrages en privé.
