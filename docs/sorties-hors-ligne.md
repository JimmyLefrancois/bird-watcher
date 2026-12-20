# Observer sans réseau

Avant de partir, ouvrez Plumes en vue en ligne dans le navigateur que vous utiliserez sur le terrain. Connectez-vous et attendez que vos lieux s’affichent. Passez en mode avion et vérifiez que l’application se rouvre. Évitez la navigation privée pour conserver la session et les données locales.

## Pendant la sortie

Vous pouvez créer un affût, choisir un lieu déjà chargé ou saisir le lieu d’une promenade. Le formulaire sélectionne le nouvel affût dès son enregistrement sur le téléphone. Ajoutez vos oiseaux et vos commentaires comme d’habitude. Vous pouvez finaliser la sortie avant de retrouver du réseau.

Gardez le même appareil pour toute la sortie. Attendez d’être en ligne pour modifier une sortie terminée, archiver un lieu ou supprimer une observation.

## Au retour du réseau

Touchez la ligne de synchronisation en haut de l’écran pour voir le détail. Un nouvel affût et la sortie associée peuvent apparaître séparément.

| Message | Que faire ? |
| --- | --- |
| Enregistré sur cet appareil | Poursuivez la saisie. L’envoi démarrera au retour du réseau. |
| Synchronisation en cours | Laissez l’application ouverte le temps que le serveur confirme l’enregistrement. |
| Synchronisation terminée | Les envois en attente ont été confirmés. Ce message disparaît après quelques secondes. |
| Synchronisation à vérifier | Dépliez la ligne, lisez le motif et touchez **Revérifier** une fois la connexion rétablie. |

**Revérifier** relit la version en ligne sans créer de doublon. Si l’alerte persiste, utilisez **Exporter la copie** pour chaque élément en attente. Comparez les fichiers avec les lieux et sorties en ligne avant de reporter les informations manquantes à la main. L’application ne réimporte pas les fichiers JSON.

Tant qu’un envoi reste en attente, gardez la session ouverte et **n’effacez pas les données du site**. Changer de compte masque les copies locales du compte précédent. Les fichiers exportés peuvent contenir vos commentaires et les coordonnées des oiseaux. Conservez-les dans un endroit privé.

## Comment l’application confirme un envoi

Quand le navigateur se déclare hors ligne, l’application réserve un identifiant par document. Elle réutilise celui de la sortie pour les ajouts et la clôture. Si le navigateur se croit en ligne alors que le réseau est bloqué, une opération peut rester en attente.

Firestore garde sa file d’écritures dans IndexedDB. Le [suivi de la synchronisation](../src/store/observationSync.js) conserve aussi une copie dans `localStorage` par compte et par document. Après un redémarrage, il attend la fin des écritures de Firestore avant de relire le document. Il retire la copie correspondante lorsque le serveur confirme le propriétaire et les champs envoyés.

Deux appareils peuvent enregistrer des modifications sur des champs différents. En revanche, Firestore reçoit la liste `observedBirds` en un seul bloc. Si deux personnes la modifient à la fois sur le même compte, la dernière écriture acceptée peut écraser les ajouts faits sur l’autre appareil. La confirmation ne détecte pas un remplacement ultérieur.

## Reproduire le parcours en préproduction

1. Avec un compte de test, ouvrez l’application en ligne. Passez en mode avion, créez un affût et vérifiez sa sélection. Essayez de créer le même nom une deuxième fois.
2. Démarrez une sortie, ajoutez deux individus et un commentaire. Fermez puis rouvrez l’application hors ligne. Vérifiez le décompte et finalisez la sortie.
3. Rétablissez le réseau. Après confirmation, vérifiez depuis un autre appareil qu’il y a un seul lieu et une seule sortie avec les deux individus.
4. Dans un environnement de test isolé, simulez un refus d’écriture. Vérifiez le message, le contenu de l’export et la disparition de la copie à l’écran quand vous changez de compte.

Le [test de reconnexion](../tests/reconnexion.test.js) reproduit la création et la clôture hors ligne avec [l’émulateur Firestore](../rules/README.md).

[Retour au README](../README.md)
