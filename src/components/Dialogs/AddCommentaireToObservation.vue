<template>
  <v-dialog
    fullscreen
    :persistent="observationLoader"
    @update:model-value="resetDraft"
  >
    <template #activator="{ props: activatorProps }">
      <v-btn
        v-bind="activatorProps"
        prepend-icon="mdi-comment"
        color="themeDarkGreenColor"
        elevation="2"
        :block="true"
        :disabled="observationLoader"
        :loading="observationLoader"
        :text="observationToComment.commentaire === '' ? 'Commenter l\'observation' : 'Modifier le commentaire'"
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
            label="Commenter l'observation"
          />
          <div class="d-flex justify-space-between mt-5">
            <v-btn
              variant="outlined"
              :disabled="observationLoader"
              color="error"
              prepend-icon="mdi-cancel"
              @click="isActive.value = false"
            >
              Annuler
            </v-btn>
            <v-btn
              variant="outlined"
              :disabled="observationLoader"
              :loading="observationLoader"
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
import {ref} from 'vue'
import {useSnackbarStore} from "@/store/snackbar";
import {useObservationsStore} from "@/store/observations";
import {storeToRefs} from "pinia";
import router from "@/router";

const observationLoader = ref(false)
const {errorSnackbar} = useSnackbarStore()
const observationStore = useObservationsStore()
const {addCommentaireToObservation} = observationStore
const {currentObservationListItem, currentEditingObservationListItem} = storeToRefs(observationStore)

const mode = router.currentRoute.value.name === 'nouvelle-observation' ? 'create' : 'update'
const observationToComment = mode === 'create' ? currentObservationListItem : currentEditingObservationListItem

const draft = ref('')
function resetDraft(open) {
  draft.value = open ? observationToComment.value?.commentaire ?? '' : ''
}

async function addCommentaire(isActive) {
  if (observationLoader.value) return
  const observation = observationToComment.value
  const text = draft.value ?? ''
  observationLoader.value = true
  try {
    if (mode === 'create') await addCommentaireToObservation(text, mode)
    if (observation === observationToComment.value) observation.commentaire = text
    isActive.value = false
  } catch {
    errorSnackbar()
  } finally {
    observationLoader.value = false
  }
}
</script>
