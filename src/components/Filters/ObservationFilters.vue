<template>
  <v-dialog
    @update:model-value="restore"
    transition="dialog-bottom-transition"
    :fullscreen="true"
  >
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        color="themeDarkGreenColor"
        variant="text"
        prepend-icon="mdi-filter-outline"
      >
        Filtres ({{ activeFilters }})
      </v-btn>
    </template>
    <template #default="{ isActive }">
      <v-card>
        <v-toolbar
          color="themeLightgreenColor"
          title="Filtrer vos observations"
        >
          <v-btn
            icon="mdi-close"
            aria-label="Fermer les filtres"
            @click="isActive.value = false"
          />
        </v-toolbar>
        <v-card-text>
          <button
            type="button"
            class="text-decoration-underline text-center dp__pointer"
            @click="resetFilters()"
          >
            <v-icon
              class="mr-1"
              icon="mdi-filter-off"
            />
            Réinitialiser les filtres
          </button>
          <div class="mb-3">
            <TypeSortieFilter v-model="typeFilter" />
          </div>
          <div
            class="mt-3"
            v-if="typeFilter"
          >
            <PlaceOrLocationFilter
              :type="typeFilter"
              v-model:location="locationFilter"
              v-model:existingLocationFilter="existingLocationFilter"
            />
          </div>
          <v-autocomplete
            variant="solo-filled"
            :items="filteredBirdsList"
            :custom-filter="normalizedFilter"
            item-value="value"
            item-title="text"
            class="mb-3"
            label="Filtrer par oiseaux observés"
            v-model="selectedBirds"
            :clearable="true"
            :multiple="true"
            hide-details
          />
          <v-btn
            color="themeDarkGreenColor"
            @click="setFilters(isActive)"
            :block="true"
            class="mt-3"
          >
            Valider
          </v-btn>
        </v-card-text>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup>
import {normalizedFilter} from '@/helpers/birdTable'
import {birdsList} from '@/conf/birds.js'
import {computed, ref} from "vue";
import { useObservationsStore } from "@/store/observations";
import {storeToRefs} from "pinia";
import TypeSortieFilter from "@/components/Filters/TypeSortieFilter.vue";
import PlaceOrLocationFilter from "@/components/Filters/PlaceOrLocationFilter.vue";

const observationStore = useObservationsStore()
const { observationsList } = storeToRefs(observationStore)
const selectedBirds = ref([])
const locationFilter = ref(null)
const typeFilter = ref(null)
const existingLocationFilter = ref(null)

const filteredBirdsList = computed(() => {
  if (observationsList.value) {
    let observedBirdsFromAllMyObservations = []

    observationsList.value.forEach((observation) => {
      observation.observedBirds.forEach((bird => {
        observedBirdsFromAllMyObservations.push(bird.id)
      }))
    })

    return birdsList.filter((bird) => {
      return observedBirdsFromAllMyObservations.includes(bird.value)
    })
  } else {
    return []
  }
})

function snapshot() {
  const type = typeFilter.value
  return {
    selectedBirds: [...(selectedBirds.value ?? [])],
    typeFilter: type,
    locationFilter: type === 2 ? locationFilter.value : null,
    existingLocationFilter: type === 1 ? existingLocationFilter.value : null
  }
}

const applied = ref(snapshot())
const activeFilters = computed(() => {
  const {selectedBirds, ...others} = applied.value
  return Number(selectedBirds.length > 0) + Object.values(others).filter(Boolean).length
})

function restore() {
  selectedBirds.value = [...applied.value.selectedBirds]
  typeFilter.value = applied.value.typeFilter
  locationFilter.value = applied.value.locationFilter
  existingLocationFilter.value = applied.value.existingLocationFilter
}

function resetFilters() {
  selectedBirds.value = []
  locationFilter.value = null
  typeFilter.value = null
  existingLocationFilter.value = null
}

const emit = defineEmits(['updateFilters'])
defineProps({
  observationLoader: {type: Object, default: null}
})

function setFilters(isActive) {
  applied.value = snapshot()
  emit('updateFilters', applied.value)
  isActive.value = false
}

defineExpose({clear() {
  resetFilters()
  applied.value = snapshot()
  emit('updateFilters', applied.value)
}})
</script>
