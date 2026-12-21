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
    class="mt-4"
    rounded="lg"
  >
    <div class="journal-link">
      <v-icon icon="mdi-book-open-page-variant-outline" />
      <h2 class="text-h6">
        Mes observations
      </h2>
      <span
        v-if="history"
        class="journal-count"
      >
        {{ history.length }}
        <span class="d-sr-only">{{ history.length > 1 ? 'sorties terminées' : 'sortie terminée' }}</span>
      </span>
      <v-icon icon="mdi-chevron-right" />
    </div>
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
.journal-link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 64px;
  padding: 12px 14px;
  color: rgb(var(--v-theme-themeDarkGreenColor));
}
.journal-link h2 { flex: 1; min-width: 0; }
.journal-count {
  min-width: 2rem;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgb(var(--v-theme-themeLightgreenColor));
  color: rgb(var(--v-theme-on-themeLightgreenColor));
  font: 600 0.9375rem/1.4 Roboto, sans-serif;
  text-align: center;
}
@media (max-width: 374px) {
  .journal-link { gap: 6px; padding-inline: 10px; }
  .journal-link h2.text-h6 { font-size: 1.125rem !important; }
}
</style>
