<template>
  <RemoveObservation
    v-if="store.currentObservationListItem"
    :observation="store.currentObservationListItem"
    :observation-loader="observationLoader"
    mode="active"
    @remove-observation="emit('cancelObservation')"
  />
</template>

<script setup>
import RemoveObservation from './RemoveObservation.vue'
import {useObservationsStore} from '@/store/observations'

defineProps({observationLoader: Boolean})
const emit = defineEmits(['cancelObservation'])
const store = useObservationsStore()
</script>
