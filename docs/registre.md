# Registre de Plumes en vue et revue des prestataires

Responsable retenu pour cette revue, Jimmy Lefrançois, éditeur personnel en France. Contact dédié, contact@plumesenvue.fr. Application grand public gratuite sans publicité. Pas de partage public. Revue à refaire avant chaque ajout de SDK ou nouvelle finalité. Conserver les preuves, contrats et relevés dans un espace privé.

| Finalité | Données et destinataire | Base à valider | Conservation et décision |
|---|---|---|---|
| Ouvrir et retrouver le carnet | UID invité ou inscrit, courriel et authentification par Firebase Auth | Exécution du service demandé | Compte actif, puis politique d’inactivité après mise en place. Vérifier les délais résiduels Auth. |
| Tenir le carnet privé | Firestore, lieux même archivés, dates, notes, observations et identifiants | Service demandé | Jusqu’à effacement, clôture ou inactivité selon la procédure retenue. |
| Position facultative | Position liée à chaque ajout, appareil et Firestore | Consentement distinct à documenter | Désactivation pour le futur, traiter aussi les demandes sur l’historique. Vérifier les conditions applicables aux enfants. |
| Reprise hors connexion | Session persistante Auth, cache Firestore, localStorage par UID, cache PWA | Service demandé, nécessité à vérifier par stockage | Copie de secours jusqu’à confirmation ou résolution. Déconnexion sans garantie de purge du cache. |
| Sécuriser et servir les pages | IP, agent utilisateur, jetons, Hosting, App Check et reCAPTCHA v3 | Intérêt légitime à documenter par test de nécessité et mise en balance | Firebase indique quelques semaines pour les IP Auth et quelques mois pour Hosting. Vérifier journaux, jetons, cookies et contrats. |
| Répondre aux droits | Courriel et preuve minimale, éditeur et prestataire de messagerie | Obligation légale | Retirer les justificatifs après vérification. Documenter la durée de preuve proportionnée. |
| Statistiques envisagées | Calcul privé sur données existantes, totaux | Évaluer intérêt légitime et opposition avant activation | Aucun suivi de navigation. Écarter les groupes réidentifiables. |

## Contrôles à effectuer séparément sur les deux projets

| Élément | preprod-bird-watcher | bird-watcher-85fb3 |
|---|---|---|
| Région réelle de chaque base et sauvegardes | À relever | À relever |
| Plan, quotas, compte de facturation et accès IAM | À confirmer | À confirmer |
| Règles déployées, date et comparaison avec firestore.rules | À confirmer | À confirmer |
| App Check, domaines autorisés, application obligatoire et métriques de refus | À confirmer | À confirmer |
| Contrats, entités, sous-traitants, transferts et garanties | À vérifier | À vérifier |

1. Dans Firebase, relever Paramètres du projet, utilisation et facturation, puis Firestore Database et la localisation de chaque base dans la console Google Cloud. Contrôler aussi les sauvegardes et journaux. Ne pas déduire la région du nom du projet. Ne déplacer aucune donnée.
2. Comparer les règles publiées à celles du dépôt. Vérifier le refus entre comptes sur émulateur et l’absence de lecture publique. Restreindre les accès administrateurs, activer la double authentification et contrôler les comptes de service. Ne jamais archiver de clé avec le relevé.
3. Vérifier les engagements sur chaque service dans les [conditions Firebase](https://firebase.google.com/terms) et la [documentation vie privée](https://firebase.google.com/support/privacy). Auth traite aux États-Unis. Vérifier l’entité et le champ effectif du mécanisme applicable, décision d’adéquation pour une entité certifiée ou clauses types et mesures complémentaires si nécessaires. Conserver une copie datée et indiquer comment en obtenir une.
4. App Check démarre dans src/conf/firebase.js et renouvelle ses jetons. Dans un profil neuf, inspecter Réseau, Cookies, IndexedDB et Stockage local avant connexion, en invité, après refus GPS, après déconnexion puis avec un autre compte fictif. Noter domaine, objectif et durée, sans jeton ni URL sensible. Vérifier _GRECAPTCHA, les autres cookies Google et le badge ou la [mention requise](https://developers.google.com/recaptcha/docs/faq). Vérifier que le badge ne masque aucune commande tactile. Un blocage par navigateur ne prouve pas une exemption.
5. Conserver les protections nécessaires. Si des finalités facultatives persistent, suspendre ces traitements avant publication, prévoir refus aussi simple qu’acceptation, retrait et preuve. Si une dépendance obligatoire est incompatible avec les mineurs, changer de solution avant diffusion. Documenter le besoin d’analyse d’impact (enfants, fréquence, localisation, échelle).
6. Vérifier les quotas gratuits et le volume avant toute tâche. En cas de dépassement, suspendre la tâche et prévenir l’opérateur. Aucune activation de facturation.

## Incident simulé

Si un utilisateur fictif voit le lieu d’un autre, suspendre l’exposition, conserver les éléments minimaux, vérifier périmètre, causes, comptes et conséquences, corriger puis tester l’isolation. Inscrire toute violation au registre privé. En cas de risque notifier la CNIL si possible sous 72 heures après en avoir pris connaissance et justifier un retard. En cas de risque élevé informer aussi les personnes sans délai injustifié sauf exception applicable. Consigner la décision même sans notification.
