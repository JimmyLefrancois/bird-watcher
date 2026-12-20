<template>
  <v-dialog :fullscreen="true">
    <template #activator="{ props }">
      <v-btn
        v-if="mode === 'condensed'"
        v-bind="props"
        size="small"
        color="themeLightgreenColor"
        icon="mdi-plus"
        aria-label="Ajouter un lieu"
      />
      <v-btn
        v-else
        v-bind="props"
        prepend-icon="mdi-plus"
        color="themeLightgreenColor"
        elevation="2"
        :block="true"
        :disabled="observationLoader"
        :loading="observationLoader"
        class="mt-3"
        text="Ajouter un lieu d'observation"
      />
    </template>

    <template #default="{ isActive }">
      <v-toolbar
        color="themeLightgreenColor"
        title="Nouveau lieu d'observation"
      >
        <v-btn
          icon="mdi-close"
          aria-label="Fermer"
          @click="closeModal(isActive)"
        />
      </v-toolbar>
      <v-card>
        <v-card-text>
          <v-form
            @submit.prevent="addPlace(isActive)"
            class="mt-3"
          >
            <v-text-field
              v-model="place.name"
              :disabled="observationLoader"
              required
              :clearable="true"
              @update:model-value="v$.name.$touch()"
              :error-messages="v$.name.$errors.map(e => e.$message)"
              :hide-details="v$.name.$errors.length === 0"
              variant="solo"
              label="Nom du lieu d'observation"
            />
            <v-btn
              color="themeDarkGreenColor"
              :block="true"
              type="submit"
              class="mt-3"
              :loading="observationLoader"
              :disabled="observationLoader"
            >
              Ajouter le lieu d'observation
            </v-btn>
          </v-form>
        </v-card-text>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup>
import { format } from 'date-fns'
import {required, helpers} from "@vuelidate/validators";
import {useVuelidate} from "@vuelidate/core";
import {computed, ref} from "vue";
import { useObservationsPlacesStore } from '@/store/places'
import {useSnackbarStore} from "@/store/snackbar";
import {useUsersStore} from "@/store/users";
import {storeToRefs} from "pinia";

const userStore = useUsersStore();
const {currentUser} = storeToRefs(userStore)
const observationsPlacesStore = useObservationsPlacesStore()
const { addObservationPlace } = observationsPlacesStore
const { activePlaces: observationsPlacesList } = storeToRefs(observationsPlacesStore)
const {updateSnackbar, errorSnackbar} = useSnackbarStore()
const observationLoader = ref(false)
const emit = defineEmits(['addPlace'])

defineProps({
  mode: {type: String, default: 'full'}
})

const place = ref({
  name: null,
  createdAt: format(new Date(), "yyyy-MM-dd'T'HH:mm")
})

if (currentUser.value) {
  place.value.user = currentUser.value.uid
}

const existingNames = computed(() => {
  return (observationsPlacesList.value || []).map((place) => place.name.trim().toLocaleLowerCase('fr'))
})

// Firestore ajoute immédiatement le lieu à la liste locale avant de confirmer l'écriture.
const mustBeUnique = name => observationLoader.value || !name ||
  !existingNames.value.includes(name.trim().toLocaleLowerCase('fr'))

const rules = {
  name: {
    required: helpers.withMessage('Le nom du lieu est obligatoire.', required),
    mustBeUnique: helpers.withMessage('Ce lieu existe déjà.', mustBeUnique)
  },
}

let v$ = useVuelidate(rules, place, { $scope: false })

function closeModal(isActive) {
  isActive.value=false
  place.value.name = null
  v$.value.$reset()
}

async function addPlace(isActive) {
  if (observationLoader.value) return
  place.value.name = place.value.name?.trim() ?? ''
  v$.value.$touch()
  if (!v$.value.$invalid) {
    observationLoader.value = true
    try {
      const addedPlace = await addObservationPlace({...place.value})
      if (currentUser.value?.uid !== place.value.user) return
      if (!addedPlace.local) updateSnackbar({
        type: 'success',
        text: 'Votre lieu d\'observation a bien été ajouté.'
      })
      closeModal(isActive)
      emit('addPlace', addedPlace.id)
    } catch {
      if (currentUser.value?.uid !== place.value.user) return
      errorSnackbar("Le lieu n’a pas pu être enregistré. Réessayez.")
    } finally {
      observationLoader.value = false
    }
  }
}

</script>

<style scoped>

</style>
