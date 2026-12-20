import {defineStore, storeToRefs} from "pinia";
import {useUsersStore} from "@/store/users";
import {computed} from "vue";
import {doc} from "firebase/firestore";
import {db} from "@/conf/firebase";
import {useUserCollection} from '@/composables/useUserCollection'
import {addPlaceRequest, removePlaceRequest} from "@/conf/requests/places";

export const useObservationsPlacesStore = defineStore('places', () => {
  const userStore = useUsersStore()
  const { currentUser } = storeToRefs(userStore)

  const uid = computed(() => currentUser.value?.uid)
  const { items: observationsPlacesList, failed: loadFailed, retry } = useUserCollection(uid, 'places')

  function addObservationPlace(place) {
    return addPlaceRequest(place)
  }

  function getPlaceByObservation(observation) {
    return observation.type === 1
      ? observationsPlacesList.value?.find(place => place.id === observation.existingLocation)
      : null
  }

  async function getPlaceById(id) {
    try {
      return doc(db, 'places', id)
    } catch (error) {
      console.log(error)
    }
  }

  function removePlace(place) {
    return removePlaceRequest(place)
  }

  const activePlaces = computed(() => observationsPlacesList.value?.filter(place => !place.archived) ?? [])

  return {
    getPlaceByObservation,
    observationsPlacesList,
    activePlaces,
    loadFailed,
    retry,
    addObservationPlace,
    removePlace,
    getPlaceById
  }
})
