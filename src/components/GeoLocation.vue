<template>
  <div class="gps">
    <v-btn
      variant="text"
      color="themeDarkGreenColor"
      height="44"
      class="text-none"
      :prepend-icon="store.coordinates ? 'mdi-crosshairs-gps' : 'mdi-crosshairs'"
      :aria-pressed="store.isUsingGeolocation"
      :aria-label="label + (store.isUsingGeolocation ? '. Désactiver le GPS' : '')"
      @click="store.isUsingGeolocation ? store.stopWatching() : store.watchPosition()"
    >
      <span role="status">{{ label }}</span>
    </v-btn>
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
import {computed} from 'vue'
import {useGeolocationStore} from '@/store/geolocation'
const store = useGeolocationStore()
const labels = {
  off: 'Activer GPS', waiting: 'Recherche GPS', ready: 'GPS actif',
  denied: 'GPS refusé', timeout: 'GPS en attente', unavailable: 'GPS indisponible'
}
const label = computed(() => labels[store.status])
</script>

<style scoped>
.gps { flex: 0 0 auto; max-width: 58%; font-size: 13px; text-align: right; }
.gps .v-btn { padding-inline: 5px; font-size: 13px; }
</style>
