import {defineStore, storeToRefs} from 'pinia'
import {computed} from "vue"
import {collection, doc, query, where} from 'firebase/firestore'
import {useUsersStore} from "@/store/users";
import {useFirestore} from '@vueuse/firebase/useFirestore'
import {db} from '@/conf/firebase'
import {useStorage} from "@vueuse/core";
import {format} from 'date-fns'
import {
  addCommentaireToCurrentObservationRequest,
  addObservationRequest, editObservationRequest,
  endObservationRequest, removeObservationRequest,
  updateBirdsListFromCurrentObservationRequest
} from "@/conf/requests/observations";
import router from "@/router";
import {useSnackbarStore} from "@/store/snackbar";

export const useObservationsStore = defineStore('observations', () => {

  const userStore = useUsersStore()
  const {errorSnackbar} = useSnackbarStore()
  const { currentUser } = storeToRefs(userStore)
  const currentObservation = useStorage('currentObservation', null)
  const editingObservation = useStorage('editingObservation', null)
  const observationToShow = useStorage('observationDisplayed', null)
  const userObservationsQuery = computed(() => currentUser.value && query(collection(db, 'observations'), where("user", "==", currentUser.value.uid)))
  const observationsList = useFirestore(userObservationsQuery, null)
  const currentObservationQuery = computed(() => currentObservation.value && doc(db, 'observations', currentObservation.value))
  const currentObservationListItem = useFirestore(currentObservationQuery, null)
  const currentEditingObservationQuery = computed(() => editingObservation.value && doc(db, 'observations', editingObservation.value))
  const currentEditingObservationListItem = useFirestore(currentEditingObservationQuery, null)
  const observationToShowQuery = computed(() => observationToShow.value && doc(db, 'observations', observationToShow.value))
  const observationToShowItem = useFirestore(observationToShowQuery, null)

  const endedObservations = computed(() => observationsList.value && observationsList.value.filter((observation) => {
    return observation.endDate !== null
  }))

  async function addObservation(observation) {
    const owner = observation.user
    const data = await addObservationRequest(observation)
    if (currentUser.value?.uid === owner) currentObservation.value = data.id
  }

  async function updateBirdsListFromCurrentObservation(observation) {
    // En édition, editObservation enregistre les oiseaux à la validation du formulaire.
    if (router.currentRoute.value.name !== 'nouvelle-observation') return

    const target = currentObservationQuery.value
    if (!target || observation?.id !== target.id) return

    try {
      await updateBirdsListFromCurrentObservationRequest(target, observation)
    } catch (error) {
      // Les ajouts et retraits d’oiseaux sont enregistrés en arrière-plan.
      errorSnackbar("La liste des oiseaux n’a pas pu être enregistrée. Vérifiez la sortie.")
    }
  }

  function clearCurrentObservation() {
    if (currentObservationListItem.value) {
      currentObservationListItem.value = null
    }
    currentObservation.value = null
  }

  async function addCommentaireToObservation(commentaire, mode) {
    const target = mode === 'create' ? currentObservationQuery.value : currentEditingObservationQuery.value
    await addCommentaireToCurrentObservationRequest(target, commentaire)
  }

  async function endObservation() {
    const target = currentObservationQuery.value
    const date = format(new Date(), "yyyy-MM-dd'T'HH:mm")
    await endObservationRequest(target, date)
    if (currentObservation.value === target.id) clearCurrentObservation()
  }

  async function editObservation() {
    const target = currentEditingObservationQuery.value
    const observation = currentEditingObservationListItem.value
    if (!target || observation?.id !== target.id) {
      throw new Error("La sortie à modifier n’est plus disponible.")
    }
    await editObservationRequest(target, {
      ...observation,
      updatedDate: format(new Date(), "yyyy-MM-dd'T'HH:mm")
    })
    if (editingObservation.value === target.id) editingObservation.value = null
  }

  function removeObservation(observation) {
    return removeObservationRequest(observation)
  }

  // const currentObservationToHandle = router.currentRoute.value.name === 'nouvelle-observation' ? currentObservationListItem : currentEditingObservationListItem
  const currentObservationToHandle = computed(() => {
    if (router.currentRoute.value.name === 'nouvelle-observation') {
      return currentObservationListItem.value
    } else {
      return currentEditingObservationListItem.value
    }
  })

  function getBirdsFromCurrentObservation(observation) {
    const observationToWatch = observation || currentObservationToHandle.value
    return Object.entries(observationToWatch.observedBirds.reduce((acc, { id }) => {
      acc[id] = (acc[id] || 0) + 1;
      return acc;
    }, {})).map( ([k,v]) => ({id: parseInt(k,10), count:v}));
  }

  const getBirdsFromObservation = (observation) => {
    return getBirdsFromCurrentObservation(observation)
  }

  const birdsFromCurrentObservation = computed(() => {
    return currentObservationToHandle.value ? getBirdsFromCurrentObservation() : null
  })

  const getBirdInformationById = (id, observation = null) => {
    const observationToWatch = observation || currentObservationToHandle.value
    return observationToWatch.observedBirds.filter((bird) => {
      return bird.id === id
    }).sort((a, b) => {
      return new Date(a.date) < new Date(b.date) ? 1 : -1
    })
  }

  return {
    editObservation,
    endObservation,
    clearCurrentObservation,
    currentObservation,
    editingObservation,
    observationToShow,
    endedObservations,
    currentObservationListItem,
    currentEditingObservationListItem,
    observationToShowItem,
    observationsList,
    addObservation,
    updateBirdsListFromCurrentObservation,
    removeObservation,
    addCommentaireToObservation,
    birdsFromCurrentObservation,
    currentObservationToHandle,
    getBirdsFromObservation,
    getBirdInformationById
  }
})
