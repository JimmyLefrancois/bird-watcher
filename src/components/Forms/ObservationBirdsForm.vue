<template>
  <div
    v-if="currentObservationListItem"
    class="counting"
  >
    <div class="trip">
      <h2 class="text-h6">
        <LocationName :observation="currentObservationListItem" />
      </h2>
      <GeoLocation />
    </div>
    <div class="status">
      <ObservationSync>
        <span>{{ lastBird ? summary : startLabel }}</span>
      </ObservationSync>
    </div>
    <v-autocomplete
      variant="solo-filled"
      :items="birdsList"
      item-value="value"
      item-title="text"
      :custom-filter="normalizedFilter"
      class="search"
      hide-details
      label="Chercher et ajouter un oiseau"
      v-model="selectedBird"
    />
    <div
      class="summary"
      role="status"
    >
      <button
        v-if="lastBird"
        class="undo"
        type="button"
        @click="undoLast"
      >
        <v-icon
          icon="mdi-undo"
          size="20"
        />
        Annuler
        <span>{{ findBirdInBirdsList(lastBird.id).text }}</span>
      </button>
      <strong v-else>{{ summary }}</strong>
    </div>
    <v-data-table
      v-model:expanded="expanded"
      :headers="headers"
      :custom-key-sort="sortBirds"
      :items="birdsFromCurrentObservation"
      :items-per-page="-1"
      class="bird-counts mb-3"
      no-data-text="Aucun oiseau observé."
      show-expand
    >
      <template #item="{ item, toggleExpand, isExpanded, internalItem }">
        <tr>
          <BirdItemRow
            :bird="item"
            :key="item.id"
            @added="remember"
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
  </div>
</template>

<script setup>
import {birdHeaders as headers, normalizedFilter} from '@/helpers/birdTable'
import {birdsList} from '@/conf/birds.js'
import {createObservedBird, findBirdInBirdsList, sortBirds} from "@/helpers/birdHelpers";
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
const lastId = ref(null)
const lastBird = computed(() => lastId.value && currentObservationListItem.value?.observedBirds.find(bird => bird.customId === lastId.value))
function remember(bird) {
  lastId.value = bird.customId
}
function undoLast() {
  const observation = currentObservationListItem.value
  if (!lastBird.value || observationLoader.value) return
  const index = observation.observedBirds.indexOf(lastBird.value)
  if (index < 0) return
  observation.observedBirds.splice(index, 1)
  lastId.value = null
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
      document.activeElement?.blur?.()
      const birdToAdd = createObservedBird(id, isUsingGeolocation.value ? coordinates.value : null)
      currentObservationListItem.value.observedBirds.push(birdToAdd)
      remember(birdToAdd)
      updateBirdsListFromCurrentObservation(currentObservationListItem.value)
      selectedBird.value = null
    }
  }
)

</script>

<style scoped>
.counting { color: #303724; }
.trip, .summary, .undo, .finish {
  display: flex;
  align-items: center;
  gap: 8px;
}
.trip { justify-content: space-between; }
.trip h2 { overflow-wrap: anywhere; }
.status { min-height: 60px; display: grid; align-items: center; font-size: 14px; }
.status :deep(.sync) { margin: 0; }
.status :deep(summary) { min-height: 46px; }
.search :deep(.v-label) { opacity: 1; color: #474c42; }
.counting :deep(.v-btn) { letter-spacing: normal; }
.counting :deep(.v-btn--block) { min-height: 44px; text-transform: none; }
.search { margin-top: 6px; }
.summary { min-height: 48px; font-size: 15px; }
.undo { min-height: 44px; color: #42501d; font-weight: 600; min-width: 0; }
.undo span { font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.finish { display: grid; grid-template-columns: minmax(0, 1fr) 48px; margin: 14px 0 24px; }
</style>
