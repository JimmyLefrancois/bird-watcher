<template>
  <v-card
    class="mx-auto"
  >
    <v-card-title
      style="color: #6C733D"
      class="pb-0"
    >
      Vos lieux d'observations
    </v-card-title>
    <v-card-text class="pb-0">
      <v-data-table
        v-if="observationsPlacesList?.length > 0"
        class="place-table"
        :items="observationsPlacesList"
        :items-per-page="-1"
        item-value="id"
        item-key="name"
        :headers="headers"
      >
        <template #item="{ item }">
          <tr>
            <td class="place-name">
              {{ item.name }}
            </td>
            <td>
              <RemovePlace
                @remove-place="tryToRemovePlace(item)"
                :place-loader="placeLoader"
              />
            </td>
          </tr>
        </template>
        <template #bottom />
      </v-data-table>
      <template
        v-else
      >
        <p class="mt-1">
          Aucun lieu n'a encore été enregistré.
        </p>
        <p class="mt-1 mb-3">
          Cliquez sur le bouton ci-dessous pour créer votre premier lieu d'observation.
        </p>
      </template>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { useObservationsPlacesStore } from '@/store/places'
import {storeToRefs} from "pinia";
import RemovePlace from "@/components/Dialogs/RemovePlace.vue";
import {ref} from "vue";
import {useSnackbarStore} from "@/store/snackbar";

const observationPlaceStore = useObservationsPlacesStore()
const { removePlace } = observationPlaceStore
const {updateSnackbar, errorSnackbar} = useSnackbarStore()
const observationsPlacesStore = useObservationsPlacesStore()
const { activePlaces: observationsPlacesList } = storeToRefs(observationsPlacesStore)
const placeLoader = ref(false)

const headers = [
  { title: 'Nom', align: 'start', key: 'name' },
  { title: 'Actions', width: 96, align: 'start', sortable: false }
]

async function tryToRemovePlace(place) {
  placeLoader.value = true
  try {
    await removePlace(place)
    updateSnackbar({
      type: 'success',
      text: 'Le lieu a bien été archivé.'
    })
  } catch (error) {
    errorSnackbar()
  }
  placeLoader.value = false
}

</script>

<style>
.place-table table { table-layout: fixed; }
.place-name { overflow-wrap: anywhere; }
.v-list-item {
  min-height: auto;
}
</style>
