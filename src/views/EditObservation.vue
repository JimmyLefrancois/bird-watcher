<template>
  <EditObservationForm
    v-if="currentEditingObservationListItem"
    :key="currentEditingObservationListItem.id"
  />
  <v-alert
    v-else-if="observationsList || loadFailed"
    type="warning"
  >
    Cette sortie est indisponible.
    <router-link :to="{ name: 'mes-observations' }">
      Retour à mes observations
    </router-link>
  </v-alert>
  <v-progress-linear
    v-else
    indeterminate
  />
</template>

<script setup>
import EditObservationForm from "@/components/Forms/EditObservationForm.vue"
import { useObservationsStore } from "@/store/observations"
import { storeToRefs } from "pinia"

const { currentEditingObservationListItem, observationsList, loadFailed } = storeToRefs(useObservationsStore())
</script>
