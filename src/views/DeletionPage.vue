<template>
  <article class="paper pa-4 deletion">
    <h2>Quitter Plumes en vue</h2>
    <p>La suppression concerne votre accès, vos sorties, vos lieux même archivés, vos notes et les positions associées. Elle est définitive une fois exécutée.</p>
    <h3>1. Garder une copie</h3>
    <p>Vérifiez que vos sorties sont synchronisées. Vous pouvez d’abord <a href="mailto:contact@plumesenvue.fr?subject=Copie%20du%20carnet">demander une copie de votre carnet</a>. En invité, restez connecté sur votre appareil.</p>
    <h3>2. Envoyer une demande</h3>
    <p>Écrivez à contact@plumesenvue.fr, même si vous avez désinstallé l’application. Si possible, utilisez l’adresse du compte. En invité, précisez simplement votre situation. N’envoyez aucun mot de passe, lien de connexion ni position.</p>
    <a
      class="request"
      href="mailto:contact@plumesenvue.fr?subject=Demande%20de%20suppression%20Plumes%20en%20vue"
    >Préparer le courriel de suppression</a>
    <p>Envoyez le courriel depuis votre messagerie. Nous vérifierons votre identité avant de confirmer la demande et son échéance par écrit. Ouvrir ce lien ne lance aucune suppression.</p>
    <h3>3. Changer d’avis</h3>
    <p>Vous avez sept jours après confirmation pour annuler. Répondez à notre confirmation ou <a href="mailto:contact@plumesenvue.fr?subject=Annulation%20de%20suppression">demandez l’annulation</a> avec la référence reçue. Nous vous confirmerons le résultat après vérification.</p>
    <p>Après ce délai, nous procédons manuellement à l’effacement et vous informons de sa fin. Les journaux techniques et sauvegardes peuvent subsister jusqu’à leur rotation. Nous vous préciserons les délais applicables et les éventuelles obligations légales. Les copies sur vos appareils et les exports restent à effacer localement.</p>
    <router-link to="/">
      Retour à l’application
    </router-link>
  </article>
</template>
<style scoped>
.deletion h3 { margin-top: 20px; }
.deletion p { margin: 10px 0; line-height: 1.55; }
.deletion a { color: #435726; }
.deletion .request { display: block; padding: 12px; background: #edf1e2; border-radius: 10px; }
</style>
