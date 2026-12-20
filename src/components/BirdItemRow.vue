<template>
  <td>{{ findBirdInBirdsList(bird.id).text }}</td>
  <td>
    <span class="mr-2">{{ bird.count }}</span>
    <v-btn
      density="comfortable"
      class="mr-2"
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
  }
}
</script>
