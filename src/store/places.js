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

  function addObservationPlace(place) {
    return addPlaceRequest(place)
  }

  function getPlaceByObservation(observation) {
    if (observation.type === 1) {
      const query = doc(db, 'places', observation.existingLocation)
      return useFirestore(query, null)
    }
    return null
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

  return {
    getPlaceByObservation,
    observationsPlacesList,
    addObservationPlace,
    removePlace,
    getPlaceById
  }
})
