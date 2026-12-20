<template>
  <td>
    <button
      v-if="type === 'create'"
      type="button"
      class="species-detail"
      :aria-expanded="expanded"
      :aria-label="'Détails · ' + findBirdInBirdsList(bird.id).text"
      @click="emit('toggle')"
    >
      {{ findBirdInBirdsList(bird.id).text }}
      <small>Détails <v-icon :icon="expanded ? 'mdi-chevron-up' : 'mdi-chevron-down'" /></small>
    </button>
    <template v-else>
      {{ findBirdInBirdsList(bird.id).text }}
    </template>
  </td>
  <td>
    <v-btn
      v-if="type === 'create'"
      :aria-label="'Retirer le dernier individu · ' + findBirdInBirdsList(bird.id).text"
      size="44"
      variant="tonal"
      rounded="lg"
      icon="mdi-minus"
      @click="emit('minus')"
    />
    <span
      :class="type === 'create' ? 'tally' : 'mr-2'"
      aria-live="polite"
    ><span class="d-sr-only">{{ findBirdInBirdsList(bird.id).text }} · </span>{{ bird.count }}</span>
    <v-btn
      :aria-label="'Ajouter un individu · ' + findBirdInBirdsList(bird.id).text + ' · total ' + bird.count"
      color="themeDarkGreenColor"
      elevation="0"
      :size="type === 'create' ? 52 : 44"
      rounded="lg"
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

const emit = defineEmits(['added', 'minus', 'toggle'])
const observationStore = useObservationsStore()
const { currentObservationListItem, currentObservationToHandle } = storeToRefs(observationStore)
const { updateBirdsListFromCurrentObservation } = observationStore

const geolocationStore = useGeolocationStore()
const {isUsingGeolocation, coordinates} = storeToRefs(geolocationStore)

const props = defineProps({
  expanded: Boolean,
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
.species-detail { display: block; min-height: 56px; width: 100%; text-align: left; font-weight: 600; line-height: 1.25; }
.species-detail small { display: block; margin-top: 4px; color: #495e2b; }
.tally { display: inline-block; vertical-align: middle; text-align: center; width: 42px; font-size: 20px; }
.counting .bird-counts thead { background: white; }
.counting .bird-counts { margin-inline: -12px; border-radius: 0; }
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
