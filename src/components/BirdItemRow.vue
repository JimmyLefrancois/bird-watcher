<template>
  <td>{{ findBirdInBirdsList(bird.id).text }}</td>
  <td>
    <span
      class="mr-2"
      aria-live="polite"
    ><span class="d-sr-only">{{ findBirdInBirdsList(bird.id).text }} · </span>{{ bird.count }}</span>
    <v-btn
      :aria-label="'Ajouter un individu · ' + findBirdInBirdsList(bird.id).text + ' · total ' + bird.count"
      color="themeDarkGreenColor"
      elevation="0"
      size="44"
      icon="mdi-plus"
      @click="addBird()"
    />
  </td>
</template>
<script setup>

import { createObservedBird, createRetrospectiveBird, findBirdInBirdsList } from "@/helpers/birdHelpers";
import { useObservationsStore } from "@/store/observations";
import {storeToRefs} from "pinia";
import {useGeolocationStore} from "@/store/geolocation";

const emit = defineEmits(['added'])
const observationStore = useObservationsStore()
const { currentObservationListItem, currentObservationToHandle } = storeToRefs(observationStore)
const { updateBirdsListFromCurrentObservation } = observationStore

const geolocationStore = useGeolocationStore()
const {isUsingGeolocation, coordinates} = storeToRefs(geolocationStore)

const props = defineProps({
  bird: {type: Object, default: null},
  type: {type: String, default: 'create'}
})

function addBird() {
  const position = isUsingGeolocation.value && props.type === 'create' ? coordinates.value : null
  const birdToAdd = props.type === 'edit'
    ? createRetrospectiveBird(props.bird.id)
    : createObservedBird(props.bird.id, position)
  currentObservationToHandle.value.observedBirds.push(birdToAdd)
  if (props.type === 'create') {
    updateBirdsListFromCurrentObservation(currentObservationListItem.value)
    emit('added', birdToAdd)
  }
}
</script>

<style>
.bird-counts { border-radius: 12px; font-variant-numeric: tabular-nums; }
.bird-counts table { table-layout: fixed; }
.v-table.bird-counts .v-table__wrapper table tr > :is(th,td) {
  padding: 5px 2px;
  overflow-wrap: anywhere;
}
.v-table.bird-counts .v-table__wrapper table tr > :first-child { padding-left: 12px; }
.bird-counts td:nth-child(2) { text-align: right; white-space: nowrap; font-weight: 600; }
.bird-counts thead { background: #e9eddc; color: #364023; }
</style>
