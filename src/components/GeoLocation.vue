<template>
  <div
    class="gps"
    :class="{ 'gps-menu': inMenu }"
  >
    <v-btn
      variant="text"
      color="themeDarkGreenColor"
      height="44"
      class="text-none"
      :prepend-icon="store.coordinates ? 'mdi-crosshairs-gps' : 'mdi-crosshairs'"
      :aria-pressed="store.isUsingGeolocation"
      :aria-label="label + (store.isUsingGeolocation ? '. Désactiver le GPS' : '')"
      @click="store.isUsingGeolocation ? store.stopWatching() : choosing = true"
    >
      <span role="status">{{ label }}</span>
    </v-btn>
    <v-dialog
      v-model="choosing"
      max-width="420"
      aria-label="Précision du GPS"
    >
      <v-card class="pa-5">
        <h2>Position des oiseaux</h2>
        <p class="my-3">
          Pour retrouver un relevé, la position disponible à chaque ajout
          sera conservée avec l’oiseau et synchronisée dans votre carnet privé.
          La position approximative utilise une grille d’environ 100 m.
        </p>
        <p>
          Touchez le GPS actif pour arrêter les prochains relevés.
          Les positions déjà enregistrées restent dans le carnet.
          En famille, évitez d’enregistrer la position d’un enfant.
        </p>
        <v-btn
          class="mt-4"
          color="primary"
          height="48"
          @click="choose('approximate')"
        >
          Approximative · 100 m
        </v-btn>
        <v-btn
          class="my-2"
          variant="outlined"
          height="48"
          @click="choose('precise')"
        >
          Position précise
        </v-btn>
        <v-btn
          variant="text"
          height="48"
          @click="choosing = false"
        >
          Continuer sans GPS
        </v-btn>
      </v-card>
    </v-dialog>
    <p
      v-if="store.status === 'denied'"
      role="alert"
    >
      Autorisez la localisation dans les réglages du site, puis réessayez.
    </p>
    <p
      v-else-if="['timeout', 'unavailable'].includes(store.status)"
      role="status"
    >
      Comptage possible sans position.
      {{ store.isUsingGeolocation ? 'Recherche en cours.' : 'Réessayez plus tard.' }}
    </p>
  </div>
</template>

<script setup>
import {computed, ref} from 'vue'
defineProps({inMenu: Boolean})
const choosing = ref(false)
function choose(mode) {
  choosing.value = false
  store.watchPosition(mode)
}
import {useGeolocationStore} from '@/store/geolocation'
const store = useGeolocationStore()
const labels = {
  off: 'Activer GPS', waiting: 'Recherche GPS', ready: 'GPS actif',
  denied: 'GPS refusé', timeout: 'GPS en attente', unavailable: 'GPS indisponible'
}
const label = computed(() => store.status === 'ready'
  ? store.precision === 'approximate' ? 'GPS ≈ 100 m' : 'GPS précis'
  : labels[store.status])
</script>

<style scoped>
.gps { flex: 0 0 auto; max-width: 58%; font-size: 13px; text-align: right; }
.gps-menu { max-width: 100%; text-align: left; }
.gps .v-btn { padding-inline: 5px; font-size: 13px; }
</style>
