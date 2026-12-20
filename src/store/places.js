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
  const { items: observationsPlacesList } = useUserCollection(uid, 'places')

  async function addObservationPlace(place) {
    try {
      return await addPlaceRequest(place)
    } catch (error) {
      console.log(error)
    }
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

  async function removePlace(place) {
    try {
      await removePlaceRequest(place)
    } catch (error) {
      console.log(error)
    }
  }

  return {
    getPlaceByObservation,
    observationsPlacesList,
    addObservationPlace,
    removePlace,
    getPlaceById
  }
})
