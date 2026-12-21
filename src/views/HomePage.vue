<template>
  <v-card
    :to="{name: 'nouvelle-observation'}"
    class="mt-4"
    rounded="lg"
  >
    <v-img
      src="/add-background.jpg"
      alt=""
      height="clamp(130px, 30vw, 260px)"
      cover
      position="center 40%"
    />
    <div class="pa-4">
      <h2 class="text-h6">
        {{ trip ? 'Reprendre la sortie' : 'Nouvelle observation' }}
      </h2>
      <p
        v-if="trip"
        class="place"
      >
        <LocationName :observation="trip" /> · {{ trip.observedBirds.length }}
        {{ trip.observedBirds.length > 1 ? 'oiseaux' : 'oiseau' }}
      </p>
    </div>
  </v-card>
  <v-card
    :to="{name: 'mes-observations'}"
    class="mt-4 pa-4"
    rounded="lg"
  >
    <h2 class="text-h6">
      <v-icon icon="mdi-history" /> Mes observations
    </h2>
    <p v-if="history">
      {{ history.length }} {{ history.length > 1 ? 'sorties terminées' : 'sortie terminée' }}
    </p>
  </v-card>
  <ExportCarnet />
</template>

<script setup>
import ExportCarnet from '@/components/ExportCarnet.vue'
import {storeToRefs} from 'pinia'
import {useObservationsStore} from '@/store/observations'
import LocationName from '@/components/LocationName.vue'
const {currentObservationListItem: trip, endedObservations: history} = storeToRefs(useObservationsStore())
</script>

<style scoped>
.place { overflow-wrap: anywhere; }
h2 { color: rgb(var(--v-theme-themeDarkGreenColor)); }
</style>
