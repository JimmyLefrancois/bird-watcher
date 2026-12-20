<template>
  <v-form
    @submit.prevent="submitObservation"
    class="paper new-trip"
  >
    <h1 class="page-title">
      Nouvelle sortie
    </h1>
    <TypeSortie
      ref="choice"
      :scope="validationScope"
      @set-type-sortie="observation.type = $event"
    />
    <ChoosePlaceOrLocation
      :observation="observation"
      @update-existing-location="observation.existingLocation = $event"
      @update-location="observation.location = $event"
      :scope="validationScope"
    />
    <v-btn
      color="themeDarkGreenColor"
      :block="true"
      type="submit"
      height="54"
      append-icon="mdi-arrow-right"
      :loading="observationLoader"
      :disabled="observationLoader"
    >
      Démarrer la sortie
    </v-btn>
  </v-form>
</template>

<script setup>
import {ref} from 'vue';
import {format} from 'date-fns'
import {useObservationsStore} from "@/store/observations";
import {useUsersStore} from "@/store/users";
import {storeToRefs} from "pinia";
import {useSnackbarStore} from "@/store/snackbar";
import TypeSortie from "@/components/Forms/TypeSortie.vue";
import ChoosePlaceOrLocation from "@/components/Forms/ChoosePlaceOrLocation.vue";
import {useVuelidate} from "@vuelidate/core";

const observationStore = useObservationsStore()
const {errorSnackbar} = useSnackbarStore()
const userStore = useUsersStore();
const {addObservation} = observationStore
const {currentUser} = storeToRefs(userStore)
const choice = ref(null)
const observationLoader = ref(false)
const validationScope = 'observationScope'

const observation = ref({
  id: null,
  user: currentUser.value.uid,
  startDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
  endDate: null,
  location: null,
  existingLocation: null,
  type: null,
  commentaire: '',
  observedBirds: [],
  isPublic: false
})

const rules = {}

const v$ = useVuelidate(rules, observation, { $scope: validationScope })

const submitObservation = async () => {
  if (observationLoader.value) return
  v$.value.$touch()
  if (!observation.value.type) {
    choice.value?.focus()
    return
  }
  if (!v$.value.$invalid) {
    observationLoader.value = true
    try {
      await addObservation(observation.value)
    } catch {
      errorSnackbar("La sortie n’a pas pu être créée. Réessayez.")
    } finally {
      observationLoader.value = false
    }
  }
}

</script>
