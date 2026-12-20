<template>
  <v-icon
    :icon="observationLocationName.icon"
    v-if="displayIcon"
  />
  {{ observationLocationName.name || (observation.type === 1 ? 'Affût indisponible' : 'Lieu non renseigné') }}
</template>

<script setup>
import {useObservationsPlacesStore} from "@/store/places";
import {computed} from "vue";
import {capitalize} from "lodash";

const observationPlaceStore = useObservationsPlacesStore()
const {getPlaceByObservation} = observationPlaceStore

const props = defineProps({
  observation: {
    type: Object,
    default: null
  },
  displayIcon: {
    type: Boolean,
    default: true
  }
})

const observationLocationName = computed(() => {
  const place = getPlaceByObservation(props.observation)
  if (place) {
    return {
      name: capitalize(place.name),
      icon: 'mdi-home'
    }
  } else {
    return {
      name: capitalize(props.observation.location),
      icon: 'mdi-walk'
    }
  }
})

</script>

<style scoped>

</style>
