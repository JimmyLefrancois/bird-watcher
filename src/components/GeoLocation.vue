<template>
  <v-btn
    variant="text"
    color="themeDarkGreenColor"
    size="small"
    height="44"
    class="text-none"
    :prepend-icon="store.coordinates ? 'mdi-crosshairs-gps' : 'mdi-crosshairs'"
    :aria-label="label"
    :title="label"
    @click="store.isUsingGeolocation ? store.stopWatching() : store.watchPosition()"
  >
    {{ store.coordinates ? 'GPS actif' : store.isUsingGeolocation ? 'GPS…' : 'Activer GPS' }}
  </v-btn>
</template>

<script setup>
import {computed} from 'vue'
import {useGeolocationStore} from '@/store/geolocation'

const store = useGeolocationStore()
const label = computed(() => {
  if (store.coordinates) return 'Position obtenue. Désactiver le GPS'
  return store.isUsingGeolocation ? 'Position en attente. Désactiver le GPS' : 'Activer le GPS'
})
</script>
