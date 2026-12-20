# Saisir une sortie en mode avion

Ouvrir d’abord l’application en ligne et conserver la session sur cet appareil. L’application doit déjà être en cache. En mode avion, choisir un lieu existant, créer un affût ou saisir un lieu en texte libre. Un nouvel affût est sélectionné dès son enregistrement local. La modification d’une archive et les suppressions demandent encore une connexion.

## Que signifient les messages ?

Toucher la ligne de synchronisation pour voir les lieux et sorties en attente et exporter une copie JSON.

- **Enregistrée sur cet appareil** indique que la saisie est locale. La sortie peut être poursuivie ou clôturée. Garder les données du navigateur jusqu’à la confirmation.
- **Synchronisation terminée** apparaît après réception de la version serveur, sans écriture en attente, lorsque les champs envoyés correspondent. La copie de secours correspondante est alors retirée.
- **Synchronisation à vérifier** signale un refus, un problème de lecture ou un écart. Appuyer sur **Revérifier** pour relire le document sans le recréer. Si le problème persiste, exporter la copie et la comparer à la version distante avant de reporter les changements manuellement. Aucun import automatique n’est prévu.

La copie de secours est conservée dans le stockage local du navigateur par compte et par document. Elle peut contenir des coordonnées et des commentaires. Une déconnexion masque les copies de ce compte. Effacer les données du site peut supprimer les sorties en attente. Sur un appareil partagé, protéger le profil du navigateur et les fichiers exportés.

## Reconnexion et concurrence

Quand le navigateur signale le mode hors connexion, la création réserve un identifiant Firestore unique. Les changements sur cette sortie utilisent ensuite le même document. Firestore persiste sa file dans IndexedDB et la transmet au retour du réseau. La vérification du document attend la confirmation de la dernière écriture. Après redémarrage, elle attend la fin des écritures en attente du SDK. Cela évite de lire un lieu ou une sortie avant que le serveur ne les ait créés. Une connexion annoncée comme disponible mais bloquée peut encore retarder une opération commencée en ligne.

Firestore applique la dernière écriture acceptée pour chaque champ. Sur deux appareils, un commentaire et une date de fin peuvent coexister. La liste des oiseaux est un seul tableau. Deux modifications concurrentes de cette liste peuvent donc se remplacer. La vérification compare les champs envoyés au moment de la confirmation. Elle ne fusionne pas les individus et ne détecte pas un remplacement ultérieur. Utiliser de préférence un seul appareil par sortie.

## Vérification en préproduction

1. Sur un compte de test, charger la PWA en ligne. Passer en mode avion, créer un lieu depuis le formulaire de sortie, vérifier sa sélection et tenter de saisir à nouveau le même nom. Créer la sortie, saisir deux individus et un commentaire.
2. Fermer puis rouvrir l’application hors ligne. Vérifier la saisie, clôturer et recharger. Vérifier la présence d’une seule sortie dans l’historique.
3. Rétablir le réseau. Attendre la confirmation et vérifier sur un second appareil le nombre d’individus et l’absence de doublon.
4. Sur un environnement de test configuré pour refuser une écriture, vérifier le message d’échec et le contenu du JSON exporté. Changer de compte et vérifier que la copie disparaît de l’écran.

## Reproduire la reconnexion en local

Avec Node 24, Java 21 et les dépendances installées via `npm ci`, lancer cette commande depuis la racine du dépôt.

```sh
npx --yes firebase-tools@14.27.0 emulators:exec --config firebase.rules.json --project demo-plumes --only firestore "npm test"
```

Le test de reconnexion utilise le SDK Firebase avec l’émulateur local sur le port 8180 et un utilisateur fictif. Il est ignoré lorsque l’émulateur est absent.
