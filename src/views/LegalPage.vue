<template>
  <article class="paper legal">
    <p>Plumes en vue · Version 1 · Décembre 2026</p>
    <template v-if="route.name === 'confidentialite'">
      <h2>Qui voit mon carnet ?</h2>
      <p>Votre carnet est privé. Jimmy Lefrançois, éditeur en France, est responsable du traitement. Le service est gratuit et sans publicité. Vous pouvez nous écrire à l’adresse ci-dessous.</p>
      <h2>Ce qu’il faut pour utiliser le carnet</h2>
      <p>Pour fournir le service demandé, Firebase crée un identifiant même en mode invité. Pour retrouver votre carnet avec un compte, vous fournissez aussi une adresse e-mail et un mot de passe à Firebase Authentication. Sans adresse, vous pouvez utiliser le mode invité. Créer un compte depuis cette session conserve son historique.</p>
      <p>Pour enregistrer et synchroniser vos sorties, nous associons à cet identifiant vos lieux, dates, heures, espèces, individus, comptages et notes. Les commentaires sont facultatifs. Évitez les noms de tiers et les adresses privées. Un lieu archivé reste lié à vos sorties.</p>
      <h2>Votre position reste facultative</h2>
      <p>Avec votre accord, une position disponible peut être jointe à chaque oiseau ajouté sur le terrain pour retrouver le lieu du relevé. Vous pouvez compter sans GPS. Arrêtez le GPS pour les prochains ajouts. Retirer votre accord ne supprime pas les relevés passés. Pour les effacer, supprimez la sortie ou contactez-nous.</p>
      <h2>Sur un téléphone partagé</h2>
      <p>La session, les fichiers de l’application et le cache Firestore peuvent rester sur l’appareil. Les copies locales en attente restent jusqu’à confirmation ou résolution. Avant de changer d’appareil ou de vider les données du site, vérifiez la synchronisation, sauvegardez les copies et assurez-vous de pouvoir vous reconnecter.</p>
      <h2>Prestataires et sécurité</h2>
      <p>Google Firebase héberge le service et synchronise votre carnet. Pour prévenir les abus, notre intérêt légitime, Hosting, Authentication et App Check avec reCAPTCHA peuvent traiter votre adresse IP, des informations de navigateur, des jetons et des cookies techniques. Firebase indique conserver les IP quelques semaines pour Authentication et quelques mois pour Hosting.</p>
      <p>Certains traitements ont lieu hors de l’Espace économique européen, notamment aux États-Unis pour Authentication. Consultez les <a href="https://firebase.google.com/support/privacy">informations de Firebase</a> ou écrivez-nous pour connaître les garanties applicables et en obtenir copie.</p>
      <p>Ce site est protégé par reCAPTCHA. Les <a href="https://policies.google.com/privacy?hl=fr">règles de confidentialité</a> et les <a href="https://policies.google.com/terms?hl=fr">conditions de Google</a> s’appliquent.</p>
      <h2>Durée de conservation</h2>
      <p>Vos sorties sont conservées pour vous permettre de retrouver votre historique jusqu’à leur suppression ou à la fermeture du compte. Nous prévoyons une revue après 12 mois d’inactivité en invité et 5 ans avec un compte, avec un avertissement par e-mail 30 jours avant la suppression d’un compte inscrit. Ces délais ne déclenchent pas aujourd’hui de suppression automatique.</p>
      <h2>Vos droits</h2>
      <p>Vous pouvez demander l’accès à vos données, leur rectification, leur effacement et, selon les conditions applicables, leur portabilité, la limitation du traitement ou vous y opposer. Vous pouvez retirer votre consentement à tout moment. Nous utilisons vos coordonnées pour répondre à ces demandes au titre de nos obligations légales. Vous pouvez aussi <a href="https://www.cnil.fr/fr/plaintes">saisir la CNIL</a>.</p>
    </template>
    <template v-else-if="route.name === 'mentions-legales'">
      <h2>Éditeur et directeur de la publication</h2>
      <p>Jimmy Lefrançois, éditeur à titre personnel en France.</p>
      <h2>Hébergement et stockage</h2>
      <p>Google Firebase Hosting et Cloud Firestore. Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, États-Unis. Téléphone +1 650 253 0000.</p>
      <h2>Crédits</h2>
      <p>Roboto, The Roboto Project Authors. Pictogrammes Material Design Icons et Vue Datepicker. Les droits sur les contenus restent à leurs titulaires respectifs.</p>
    </template>
    <template v-else-if="route.name === 'conditions-utilisation'">
      <h2>Un carnet personnel</h2>
      <p>Plumes en vue est un service gratuit et sans publicité pour noter vos observations. Elles restent privées. Vous conservez vos droits sur vos notes. Respectez les personnes et évitez d’exposer les sites de nidification dans les documents que vous partagez.</p>
      <h2>En famille</h2>
      <p>En France, l’utilisation autonome est prévue à partir de 15 ans. Avant cet âge, un parent utilise son propre compte et accompagne l’enfant. Laissez le GPS désactivé si vous n’en avez pas besoin.</p>
      <h2>Accès et sauvegarde</h2>
      <p>En invité, vous pouvez perdre l’accès en changeant d’appareil, en quittant la session ou en effaçant le stockage. Créez un compte depuis la session pour retrouver votre carnet. Une sortie hors ligne peut rester uniquement sur votre appareil. Vérifiez la synchronisation avant de le réinitialiser.</p>
    </template>
    <template v-else>
      <h2>Besoin d’aide ?</h2>
      <p>Indiquez le problème rencontré ou le droit que vous souhaitez exercer. En mode invité, gardez votre session ouverte. N’envoyez jamais de mot de passe, de lien de réinitialisation ni de coordonnées GPS.</p>
    </template>
    <p><a href="mailto:contact@plumesenvue.fr">contact@plumesenvue.fr</a></p>
    <nav aria-label="À propos">
      <router-link
        v-for="page in pages"
        :key="page.path"
        :to="page.path"
      >
        {{ page.title }}
      </router-link>
      <router-link to="/">
        Retour à l’application
      </router-link>
    </nav>
  </article>
</template>

<script setup>
import {useRoute} from 'vue-router'
import {pages} from '@/conf/legal'
const route = useRoute()
</script>

<style scoped>
.legal { padding: 18px; line-height: 1.55; }
.legal h2 { font-size: 21px; margin: 18px 0 6px; }
.legal p { margin-bottom: 12px; }
.legal a { color: #435726; }
.legal nav { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.legal nav a { padding-block: 10px; }
</style>
