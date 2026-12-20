<template>
  <div
    v-if="failed"
    role="alert"
    class="my-4"
  >
    Impossible de charger {{ label }}.
    <v-btn
      variant="outlined"
      @click="emit('retry')"
    >
      Réessayer
    </v-btn>
  </div>
  <p
    v-else-if="loading"
    role="status"
    class="my-4"
  >
    Chargement en cours…
  </p>
  <p
    v-else-if="!online"
    role="status"
  >
    Hors ligne. Seules les données disponibles sur cet appareil sont visibles.
  </p>
</template>

<script setup>
import {useOnline} from '@vueuse/core'
const online = useOnline()
const emit = defineEmits(['retry'])
defineProps({failed: Boolean, loading: Boolean, label: {type: String, required: true}})
</script>
