<template>
  <div
    v-if="currentObservationListItem"
    class="paper counting"
  >
    <div class="trip">
      <h1 class="text-h6">
        <LocationName :observation="currentObservationListItem" />
      </h1>
      <GeoLocation />
    </div>
    <div class="status">
      <span>{{ startLabel }}</span>
      <ObservationSync />
    </div>
    <div
      class="summary"
      role="status"
    >
      <strong>{{ summary }}</strong>
    </div>
    <v-data-table
      v-model:expanded="expanded"
      :headers="headers"
      :custom-key-sort="sortBirds"
      :items="birdsFromCurrentObservation"
      :items-per-page="-1"
      class="bird-counts mb-3"
      no-data-text="Aucun oiseau observé."
    >
      <template #item="{ item, toggleExpand, isExpanded, internalItem }">
        <tr>
          <BirdItemRow
            :bird="item"
            :key="item.id"
            :expanded="isExpanded(internalItem)"
            @toggle="toggleExpand(internalItem)"
            @minus="requestRemoval(item.id)"
          />
        </tr>
      </template>
      <template #expanded-row="{ columns, item }">
        <tr
          v-for="(bird, index) in getBirdInformationById(item.id)"
          :key="bird.customId ?? index"
          style="background-color: rgb(236, 236, 236)"
        >
          <BirdInformations
            :bird="bird"
            :columns="columns"
            :key="bird.customId"
          />
        </tr>
      </template>
      <template #bottom />
    </v-data-table>

    <AddCommentaireToObservation />
    <div class="finish">
      <EndObservation
        :observation="currentObservationListItem"
        :summary="summary"
        :local="!online || sync.copies.has(currentObservationListItem.id)"
        :observation-loader="observationLoader"
        @end-observation="finaliseObservation"
      />
      <CancelObservation
        :observation-loader="observationLoader"
        @cancel-observation="cancelObservation"
      />
    </div>
    <div class="add-species">
      <BirdSearch @select="selectedBird = $event" />
    </div>
    <v-dialog
      :model-value="!!pendingRemoval"
      max-width="420"
      @update:model-value="pendingRemoval = null"
    >
      <v-card
        v-if="pendingRemoval"
        class="pa-4"
      >
        <h3>Retirer le dernier individu de cette espèce ?</h3>
        <p>{{ findBirdInBirdsList(pendingRemoval.id).text }} · {{ sightingTime(pendingRemoval.date) }}</p>
        <p v-if="pendingRemoval.gender">
          {{ pendingRemoval.gender === 'male' ? 'Mâle' : 'Femelle' }}
        </p>
        <p>{{ pendingRemoval.commentaire }}</p>
        <v-card-actions>
          <v-btn @click="pendingRemoval = null">
            Annuler
          </v-btn>
          <v-btn
            color="error"
            @click="confirmRemoval"
          >
            Retirer
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import {birdHeaders} from '@/helpers/birdTable'
import BirdSearch from '@/components/BirdSearch.vue'
import {createObservedBird, sightingTime, findBirdInBirdsList, sortBirds} from "@/helpers/birdHelpers";
import BirdItemRow from "@/components/BirdItemRow";
import EndObservation from "@/components/Dialogs/EndObservation.vue";
import {useObservationsStore} from "@/store/observations";
import {storeToRefs} from "pinia";
import CancelObservation from "@/components/Dialogs/CancelObservation.vue";
import router from "@/router";
import {useSnackbarStore} from "@/store/snackbar";
import AddCommentaireToObservation from "@/components/Dialogs/AddCommentaireToObservation.vue";
import LocationName from "@/components/LocationName.vue";
import {computed, ref, watch} from "vue";
import BirdInformations from "@/components/BirdInformations.vue";
import {useGeolocationStore} from "@/store/geolocation";
import GeoLocation from "@/components/GeoLocation.vue";

import ObservationSync from '@/components/ObservationSync.vue'
import {useObservationSync} from '@/store/observationSync'
import {useOnline} from '@vueuse/core'

const headers = [birdHeaders[0], {...birdHeaders[1], width: 146}]
const pendingRemoval = ref(null)
function requestRemoval(id) {
  pendingRemoval.value = currentObservationListItem.value.observedBirds.filter(bird => bird.id === id).at(-1)
}
function confirmRemoval() {
  const target = pendingRemoval.value
  pendingRemoval.value = null
  removeIndividual(target)
}
const online = useOnline()
const sync = useObservationSync()
const observationStore = useObservationsStore()
const geolocationStore = useGeolocationStore()
const {
  updateBirdsListFromCurrentObservation,
  endObservation,
  removeObservation,
  clearCurrentObservation,
  getBirdInformationById
} = observationStore
const {currentObservationListItem, birdsFromCurrentObservation} = storeToRefs(observationStore)
const {isUsingGeolocation, coordinates} = storeToRefs(geolocationStore)
const {updateSnackbar, errorSnackbar} = useSnackbarStore()
const startLabel = computed(() => {
  const start = new Date(currentObservationListItem.value.startDate)
  return Number.isNaN(start.getTime()) ? 'Sortie en cours' : 'Début à ' + start.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})
})
const summary = computed(() => {
  const species = birdsFromCurrentObservation.value.length
  const total = currentObservationListItem.value.observedBirds.length
  return species + (species > 1 ? ' espèces' : ' espèce') + ' · ' + total + (total > 1 ? ' oiseaux' : ' oiseau')
})
function removeIndividual(target) {
  const observation = currentObservationListItem.value
  if (!observation || !target || observationLoader.value) return
  const index = observation.observedBirds.indexOf(target)
  if (index < 0) return
  observation.observedBirds.splice(index, 1)
  updateBirdsListFromCurrentObservation(observation)
}

const observationLoader = ref(false)
const expanded = ref([])
const selectedBird = ref(null)

async function finaliseObservation() {
  if (observationLoader.value) return
  observationLoader.value = true
  const id = currentObservationListItem.value.id
  try {
    await endObservation()
  } catch {
    errorSnackbar("La sortie n’a pas pu être finalisée. Réessayez.")
    return
  } finally {
    observationLoader.value = false
  }
  updateSnackbar({
    type: 'success',
    text: sync.copies.has(id) ? 'Sortie enregistrée sur cet appareil. Envoi à confirmer.' : 'Sortie enregistrée sur le serveur.'
  })
  await router.push({name: 'mes-observations'})
}

async function cancelObservation() {
  if (observationLoader.value) return
  const observation = currentObservationListItem.value
  observationLoader.value = true
  try {
    await removeObservation(observation)
  } catch {
    errorSnackbar("La sortie n’a pas pu être annulée. Réessayez.")
    return
  } finally {
    observationLoader.value = false
  }
  if (observationStore.currentObservation === observation.id) clearCurrentObservation()
  await router.push({name: 'accueil'})
}

watch(
  () => selectedBird.value,
  (id) => {
    if (id !== null) {
      const birdToAdd = createObservedBird(id, isUsingGeolocation.value ? coordinates.value : null)
      currentObservationListItem.value.observedBirds.push(birdToAdd)
      updateBirdsListFromCurrentObservation(currentObservationListItem.value)
      selectedBird.value = null
    }
  }
)

</script>

<style scoped>
.counting { padding: 0 12px 12px; }
.trip { display: flex; align-items: center; gap: 6px; }
.trip { justify-content: space-between; padding-top: 8px; }
.trip h1 { overflow-wrap: anywhere; font: bold 22px/1.2 Georgia, serif !important; }
.status { padding-bottom: 12px; font-size: 14px; }
.summary { padding: 12px; background: #edf1e2; margin: 0 -12px; position: sticky; top: 64px; z-index: 3; }
.counting :deep(.v-btn--block) { min-height: 44px; }
.finish { display: grid; grid-template-columns: minmax(0, 1fr) 48px; margin-top: 8px; }
.add-species {
  position: fixed;
  inset: auto 0 calc(64px + env(safe-area-inset-bottom));
  max-width: 640px;
  margin: auto;
  padding: 10px 14px;
  background: white;
  border-top: 1px solid #dce1d7;
  z-index: 4;
}
.counting { margin-bottom: calc(80px + env(safe-area-inset-bottom)); }
</style>
