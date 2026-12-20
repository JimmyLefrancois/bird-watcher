<template>
  <v-dialog
    fullscreen
    @update:model-value="resetDraft"
  >
    <template #activator="{ props: activatorProps }">
      <v-btn
        v-bind="activatorProps"
        :aria-label="'Commenter cet oiseau · ' + findBirdInBirdsList(bird.id).text"
        color="themeDarkGreenColor"
        size="44"
        :icon="selectedBird.commentaire ? 'mdi-comment-text' : 'mdi-comment'"
        class="me-auto pa-1"
      />
    </template>

    <template #default="{ isActive }">
      <v-card>
        <v-card-text class="py-0">
          <v-textarea
            :auto-grow="true"
            :clearable="true"
            hide-details
            rows="4"
            v-model="draft"
            class="mt-5 mb-0 pb-0"
            variant="solo-filled"
            label="Ajouter un commentaire sur l'oiseau"
          />
          <div class="d-flex justify-space-between mt-5">
            <v-btn
              color="error"
              variant="outlined"
              prepend-icon="mdi-cancel"
              @click="isActive.value = false"
            >
              Annuler
            </v-btn>
            <v-btn
              variant="outlined"
              color="themeLightgreenColor"
              prepend-icon="mdi-check"
              @click="addCommentaire(isActive)"
            >
              Ajouter
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup>
import {findBirdInBirdsList} from '@/helpers/birdHelpers'
import {computed, ref} from 'vue'
import {useObservationsStore} from "@/store/observations";
import {storeToRefs} from "pinia";

const props = defineProps({
  bird: {
    type: Object,
    default: null
  }
})

const observationStore = useObservationsStore()
const {updateBirdsListFromCurrentObservation} = observationStore
const {currentObservationToHandle} = storeToRefs(observationStore)

const selectedBird = computed(() => {
  return currentObservationToHandle.value.observedBirds.find((observedBird) => props.bird.customId === observedBird.customId)
})

const draft = ref('')
function resetDraft(open) {
  draft.value = open ? selectedBird.value?.commentaire ?? '' : ''
}

function addCommentaire(isActive) {
  const observation = currentObservationToHandle.value
  if (!selectedBird.value) return
  selectedBird.value.commentaire = draft.value ?? ''
  if (!observation.endDate) updateBirdsListFromCurrentObservation(observation)
  isActive.value = false
}
</script>
