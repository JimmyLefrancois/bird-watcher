<template>
  <td
    :colspan="columns.length"
  >
    <div class="individual">
      <p class="d-flex align-center">
        Observé à {{ getHoursAndMinutes(bird.date) }}
      </p>
      <v-btn
        size="44"
        icon="mdi-gender-male"
        aria-label="Mâle"
        :aria-pressed="bird.gender === 'male'"
        :color="bird.gender === 'male' ? 'themeDarkGreenColor' : 'white'"
        @click="setGender('male', bird)"
      />
      <v-btn
        size="44"
        icon="mdi-gender-female"
        aria-label="Femelle"
        :aria-pressed="bird.gender === 'female'"
        :color="bird.gender === 'female' ? 'themeDarkGreenColor' : 'white'"
        @click="setGender('female', bird)"
      />
      <AddCommentaireToBird
        :bird="bird"
        :key="bird.customId"
      />
      <RemoveBirdFromObservation
        @remove-bird-from-observation="removeBirdFromObservedBirds"
        :key="bird.customId"
      />
    </div>
  </td>
</template>

<script setup>
import RemoveBirdFromObservation from "@/components/Dialogs/RemoveBirdFromObservation.vue";
import {useObservationsStore} from "@/store/observations";
import {storeToRefs} from "pinia";
import {format} from "date-fns";
import AddCommentaireToBird from "@/components/Dialogs/AddCommentaireToBird.vue";

const observationStore = useObservationsStore()
const {currentObservationToHandle} = storeToRefs(observationStore)
const {updateBirdsListFromCurrentObservation} = observationStore

const props = defineProps({
  bird: {type: Object, default: null},
  columns: {type: Array, default: () => []}
})

function removeBirdFromObservedBirds() {
  const observedBirdsIndex = currentObservationToHandle.value.observedBirds.findIndex((bird) => {
    return bird.customId === props.bird.customId
  })

  currentObservationToHandle.value.observedBirds.splice(observedBirdsIndex, 1)
  if (!currentObservationToHandle.value.endDate) {
    updateBirdsListFromCurrentObservation(currentObservationToHandle.value)
  }
}

const getHoursAndMinutes = (date) => {
  return format(new Date(date), 'HH:mm')
}

function setGender(gender, bird) {
  const selectedBird = currentObservationToHandle.value.observedBirds.find((observedBird) => bird.customId === observedBird.customId)
  if (selectedBird.gender === gender) {
    delete selectedBird.gender
  } else {
    selectedBird.gender = gender
  }
  if (!currentObservationToHandle.value.endDate) {
    updateBirdsListFromCurrentObservation(currentObservationToHandle.value)
  }
}
</script>

<style scoped>
.individual {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 8px 4px 0;
}
.individual p { margin-right: auto; }
@media (max-width: 440px) {
  .individual p { flex-basis: 100%; }
}
</style>
