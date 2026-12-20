<template>
  <div class="paper journal">
    <div class="journal-heading">
      <h1>Mon carnet</h1>
      <ObservationFilters
        ref="filtersPanel"
        @update-filters="updateFilters($event)"
      />
    </div>
    <template v-if="filteredObservations && filteredObservations.length > 0">
      <v-card
        class="journal-entry"
        flat
        v-for="observation in filteredObservations"
        :key="observation.id"
      >
        <ObservationsListItem
          :observation="observation"
          :key="observation.id"
        />
      </v-card>
    </template>
    <div
      v-if="filteredObservations?.length === 0 && hasFilters"
      class="mt-4 text-center"
    >
      <p role="status">
        Aucune sortie ne correspond.
      </p>
      <v-btn
        variant="outlined"
        class="mt-3"
        @click="filtersPanel.clear()"
      >
        Effacer les filtres
      </v-btn>
    </div>
    <template v-else-if="filteredObservations && filteredObservations.length === 0">
      <p class="text-center mt-3">
        Aucune observation à afficher.
      </p>
      <v-btn
        :block="true"
        :to="{name: 'nouvelle-observation'}"
        prepend-icon="mdi-plus"
        color="themeLightgreenColor"
        class="mt-3"
      >
        Nouvelle observation
      </v-btn>
    </template>
    <CollectionState
      :failed="observationStore.loadFailed"
      :loading="!endedObservations"
      label="les observations"
      @retry="observationStore.retry"
    />
  </div>
</template>

<script setup>
import CollectionState from '@/components/CollectionState.vue'
import { useObservationsStore } from "@/store/observations";
import {storeToRefs} from "pinia";
import ObservationsListItem from "@/components/ObservationsListItem";
import {computed} from "vue";
import { ref } from 'vue'
import ObservationFilters from "@/components/Filters/ObservationFilters.vue";

const observationStore = useObservationsStore()
const { endedObservations } = storeToRefs(observationStore)
const selectedBirds = ref([])
const locationFilter = ref('')
const existingLocationFilter = ref('')
const typeFilter = ref(null)

const filtersPanel = ref(null)
const hasFilters = computed(() => !!(selectedBirds.value.length || typeFilter.value || locationFilter.value || existingLocationFilter.value))

function updateFilters(filters) {
  selectedBirds.value = filters.selectedBirds
  locationFilter.value = filters.locationFilter
  existingLocationFilter.value = filters.existingLocationFilter
  typeFilter.value = filters.typeFilter
}

const filteredObservations = computed(() => {
  if (endedObservations.value) {
    return endedObservations.value.filter((observation) => {

      const result = []
      if (selectedBirds.value.length > 0) {
        result.push(getObservationsFilteredByBirds(observation))
      }
      if (locationFilter.value && locationFilter.value !== '') {
        result.push(getObservationsFilteredByLocation(observation))
      }
      if (typeFilter?.value) {
        result.push(getObservationsFilteredByType(observation))
      }
      if (existingLocationFilter.value && existingLocationFilter.value !== '') {
        result.push(getObservationsFilteredByExistingLocation(observation))
      }
      //exclusif - todo conditionner le &&
      return result.reduce((acc, current) => acc && current, true)
    }).sort((a, b) => {
      return a.startDate < b.startDate ? 1 : -1
    })
  }
  return null
})

function getObservationsFilteredByBirds(observation)
{
  return selectedBirds.value.every(elem => observation.observedBirds.some(item => item.id === elem));
}

function getObservationsFilteredByLocation(observation)
{
  return observation.location && observation.location.toLowerCase().indexOf(locationFilter.value.toLowerCase()) >= 0;
}

function getObservationsFilteredByExistingLocation(observation)
{
  return observation.existingLocation && observation.existingLocation === existingLocationFilter.value;
}
function getObservationsFilteredByType(observation)
{
  return observation.type === typeFilter.value;
}

</script>

<style scoped>
.v-list {
  padding: 0;
}
.v-list-item--active.v-list-group__header {
  border-bottom: 1px black solid;
}

.v-list-group__items .v-list-item {
  padding-right: 16px !important;
}

.v-list-item--density-default:not(.v-list-item--nav).v-list-item--one-line {
  padding-inline: 16px !important;
}
</style>
