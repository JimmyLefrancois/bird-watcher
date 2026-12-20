import {defineStore, storeToRefs} from "pinia";
import {useUsersStore} from "@/store/users";
import {computed} from "vue";
import {collection, doc, query, where} from "firebase/firestore";
import {db} from "@/conf/firebase";
import {useFirestore} from "@vueuse/firebase/useFirestore";
import {addPlaceRequest, removePlaceRequest} from "@/conf/requests/places";

export const useObservationsPlacesStore = defineStore('places', () => {
  const userStore = useUsersStore()
  const { currentUser } = storeToRefs(userStore)

  const userObservationsPlacesQuery = computed(() => currentUser.value && query(collection(db, 'places'), where("user", "==", currentUser.value.uid)))
  const observationsPlacesList = useFirestore(userObservationsPlacesQuery, null)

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

  function removePlace(place) {
    return removePlaceRequest(place)
  }

  const activePlaces = computed(() => observationsPlacesList.value?.filter(place => !place.archived) ?? [])

  return {
    getPlaceByObservation,
    observationsPlacesList,
    activePlaces,
    addObservationPlace,
    removePlace,
    getPlaceById
  }
})
