<template>
  <ObservationSync v-if="!currentObservationListItem" />
  <ObservationBirdsForm
    v-if="currentObservationListItem"
    :key="currentObservation"
  />
  <v-alert
    v-else-if="draftUnavailable"
    type="warning"
  >
    Impossible de retrouver la sortie en cours. Vérifiez votre connexion ou démarrez une nouvelle sortie.
    <v-btn
      class="mt-3"
      block
      @click="observationStore.clearCurrentObservation()"
    >
      Nouvelle sortie
    </v-btn>
  </v-alert>
  <v-progress-linear
    v-else-if="currentObservation || (!observationsList && !loadFailed)"
    indeterminate
    aria-label="Recherche de la sortie en cours"
  />
  <ObservationForm v-else />
</template>

<script setup>
import ObservationSync from '@/components/ObservationSync.vue'
import ObservationForm from "@/components/Forms/ObservationForm.vue"
import ObservationBirdsForm from "@/components/Forms/ObservationBirdsForm.vue"
import { useObservationsStore } from "@/store/observations"
import { storeToRefs } from "pinia"

const observationStore = useObservationsStore()
const { currentObservation, currentObservationListItem, observationsList, draftUnavailable, loadFailed } = storeToRefs(observationStore)
</script>
