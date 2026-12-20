<template>
  <v-form
    @submit.prevent="updateObservation"
    v-if="currentObservationToHandle"
    class="mt-4"
    :inert="pending"
  >
    <div class="save-bar">
      <p
        v-if="status"
        role="status"
        class="text-body-2 mb-1"
      >
        {{ status }}
      </p>
      <v-btn
        type="submit"
        :loading="pending"
        :disabled="pending || !online"
        color="themeDarkGreenColor"
        class="text-none"
        block
        height="44"
      >
        Enregistrer les modifications
      </v-btn>
    </div>
    <TypeSortie
      :scope="validationScope"
      :observation="currentObservationToHandle"
      @set-type-sortie="currentObservationToHandle.type = $event"
    />
    <ChoosePlaceOrLocation
      :observation="currentObservationToHandle"
      @update-existing-location="currentObservationToHandle.existingLocation = $event"
      @update-location="currentObservationToHandle.location = $event"
      :scope="validationScope"
      :creation-available="false"
    />
    <v-dialog
      v-model="displayBirdRemoveDialog"
      width="auto"
    >
      <v-card title="Retirer une espèce">
        <v-card-text>
          Souhaitez-vous retirer cette espèce de vos observation ?
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            color="error"
            prepend-icon="mdi-cancel"
            @click="displayBirdRemoveDialog = false"
          >
            Annuler
          </v-btn>
          <v-btn
            color="themeDarkGreenColor"
            prepend-icon="mdi-check"
            @click="removeBirdFormList"
          >
            Supprimer
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <div
      v-for="field in dateFields"
      :key="field.key"
      class="mb-3"
    >
      <label :for="'dp-input-' + field.key">{{ field.label }}</label>
      <VueDatePicker
        :uid="field.key"
        required
        locale="fr"
        cancel-text="Fermer"
        select-text="Valider"
        auto-apply
        format="dd/MM/yyyy HH:mm"
        :model-value="currentObservationToHandle[field.key]"
        :state="v$[field.key].$error ? false : null"
        @update:model-value="setDate(field.key, $event)"
        @blur="v$[field.key].$touch()"
      />
      <p
        v-if="v$[field.key].$error"
        role="alert"
        class="text-error text-body-2"
      >
        {{ v$[field.key].$errors[0].$message }}
      </p>
    </div>
    <v-autocomplete
      variant="solo-filled"
      :items="birdsList"
      item-value="value"
      item-title="text"
      :custom-filter="normalizedFilter"
      :error-messages="v$.observedBirds.$errors.map(e => e.$message)"
      @blur="v$.observedBirds.$touch()"
      label="Chercher et ajouter un oiseau"
      v-model="selectedBird"
    />
    <v-data-table
      v-model:expanded="expanded"
      :headers="headers"
      :custom-key-sort="sortBirds"
      :items="birdsFromCurrentObservation"
      class="bird-counts mb-3"
      :items-per-page="-1"
      show-expand
      no-data-text="Aucun oiseau observé."
    >
      <template #item="{ item, toggleExpand, isExpanded, internalItem }">
        <tr>
          <BirdItemRow
            :bird="item"
            :key="item.id"
            type="edit"
          />
          <td>
            <v-btn
              variant="text"
              size="44"
              :aria-expanded="isExpanded(internalItem)"
              :aria-label="'Détails · ' + findBirdInBirdsList(item.id).text"
              :icon="isExpanded(internalItem) ? 'mdi-chevron-up' : 'mdi-chevron-down'"
              @click="toggleExpand(internalItem)"
            />
          </td>
        </tr>
      </template>
      <template #expanded-row="{ columns, item }">
        <tr
          v-for="(bird, index) in getBirdInformationById(item.id)"
          :key="index"
          style="background-color: rgb(236, 236, 236)"
        >
          <BirdInformations
            :bird="bird"
            :columns="columns"
            :key="bird.customId"
          />
        </tr>
      </template>
    </v-data-table>
    <AddCommentaireToObservation />
  </v-form>
</template>

<script setup>
import {birdHeaders as headers, normalizedFilter} from '@/helpers/birdTable'
import {birdsList} from '@/conf/birds.js'
import { createRetrospectiveBird, sortBirds } from "@/helpers/birdHelpers";
import {ref, watch} from "vue";
import BirdItemRow from "@/components/BirdItemRow";
import {useObservationsStore} from "@/store/observations";
import {storeToRefs} from "pinia";
import {useVuelidate} from "@vuelidate/core";
import {helpers, minLength, required} from "@vuelidate/validators";
import { format, isValid, parseISO } from 'date-fns'
import router from "@/router";
import {useSnackbarStore} from "@/store/snackbar";
import AddCommentaireToObservation from "@/components/Dialogs/AddCommentaireToObservation.vue";
import TypeSortie from "@/components/Forms/TypeSortie.vue";
import ChoosePlaceOrLocation from "@/components/Forms/ChoosePlaceOrLocation.vue";
import {findBirdInBirdsList} from '@/helpers/birdHelpers'
import BirdInformations from "@/components/BirdInformations.vue";

import {getCurrentInstance, onScopeDispose} from 'vue'
import {onBeforeRouteLeave, onBeforeRouteUpdate} from 'vue-router'
import {useEditProtection} from '@/composables/useEditProtection'

const observationStore = useObservationsStore()
const { editObservation, getBirdInformationById } = observationStore
const {updateSnackbar} = useSnackbarStore()
const { currentObservationToHandle, birdsFromCurrentObservation } = storeToRefs(observationStore)
const birdToRemoveIndex = ref(null)
const displayBirdRemoveDialog = ref(false)
const {pending, online, status, submit, canLeave} = useEditProtection(currentObservationToHandle, editObservation)
let active = true
if (getCurrentInstance()) {
  onScopeDispose(() => { active = false })
  onBeforeRouteLeave(canLeave)
  onBeforeRouteUpdate((to, from) => to.params.observation === from.params.observation || canLeave())
}
const validationScope = 'observationScope'
const expanded = ref([])

const rules = {
  observedBirds: {
    minLength: helpers.withMessage('Au moins un oiseau doit être dans la liste.', minLength(1)),
    required: helpers.withMessage('Ce champs est obligatoire.', required)
  },
  startDate: { valid: helpers.withMessage('Indiquez la date de début.', validDate) },
  endDate: {
    valid: helpers.withMessage('Indiquez la date de fin.', validDate),
    chronological: helpers.withMessage('La fin doit être à la même heure que le début ou après.', (end, row) =>
      !validDate(end) || !validDate(row.startDate) || parseISO(end) >= parseISO(row.startDate))
  }
}

const dateFields = [
  { key: 'startDate', label: 'Date de début' },
  { key: 'endDate', label: 'Date de fin' }
]

function validDate(value) {
  return typeof value === 'string' && isValid(parseISO(value))
}

function setDate(key, date) {
  currentObservationToHandle.value[key] = isValid(date) ? format(date, "yyyy-MM-dd'T'HH:mm") : null
  v$.value[key].$touch()
  if (key === 'startDate' && currentObservationToHandle.value.endDate) v$.value.endDate.$touch()
}

let v$ = useVuelidate(rules, currentObservationToHandle, { $scope: validationScope })

async function updateObservation()
{
  v$.value.$touch()
  if (v$.value.$invalid) return
  const id = currentObservationToHandle.value.id
  if (!await submit() || !active) return
  updateSnackbar({type: 'success', text: 'Modifications enregistrées.'})
  await router.push({name: 'observation', params: {observation: id}})
}

function removeBirdFormList() {
  currentObservationToHandle.value.observedBirds.splice(birdToRemoveIndex.value, 1)
  birdToRemoveIndex.value = null
  displayBirdRemoveDialog.value = false
}

const selectedBird = ref(null)

watch(
  () => selectedBird.value,
  (id) => {
    if (id !== null) {
      document.activeElement?.blur?.()
      currentObservationToHandle.value.observedBirds.push(createRetrospectiveBird(id))
      selectedBird.value = null
    }
  }
)

</script>

<style>
.v-data-table-footer {
  display: none !important;
}
</style>

<style scoped>
.save-bar {
  position: sticky;
  top: 64px;
  z-index: 3;
  padding: 8px 0;
  background: white;
  text-align: center;
}
</style>
