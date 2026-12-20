import {defineStore, storeToRefs} from 'pinia'
import {computed, ref, watch} from "vue"
import {doc} from 'firebase/firestore'
import {useUsersStore} from "@/store/users";
import {useUserCollection, watchAccount} from '@/composables/useUserCollection'
import cloneDeep from 'lodash/cloneDeep'
import {db} from '@/conf/firebase'
import {syncRef, useStorage} from "@vueuse/core";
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
  const uid = computed(() => currentUser.value?.uid)
  const { items: observationsList, failed: loadFailed, retry } = useUserCollection(uid, 'observations')
  const legacyDraft = useStorage('currentObservation', null)
  const currentObservation = ref(null)
  const editingObservation = ref(null)
  const observationToShow = ref(null)
  const currentObservationListItem = ref(null)
  const currentEditingObservationListItem = ref(null)

  watchAccount(uid, owner => {
    currentObservation.value = null
    if (!owner) return
    const saved = useStorage('currentObservation:' + owner, null, undefined, { flush: 'sync' })
    syncRef(saved, currentObservation)
  })

  // La clé historique était partagée. Ne la reprendre que si la sortie
  // appartient à ce compte. Sans clé, reprendre seulement un brouillon unique.
  watch(observationsList, (rows, previousRows) => {
    if (!rows) return
    const legacy = rows.find(row => row.id === legacyDraft.value)
    if (!currentObservation.value) {
      if (legacy?.endDate === null) currentObservation.value = legacy.id
      else if (!previousRows) {
        // Une création locale peut apparaître avant sa confirmation par Firebase.
        const open = rows.filter(row => row.endDate === null)
        if (open.length === 1) currentObservation.value = open[0].id
      }
    }
    if (legacy) legacyDraft.value = null
  }, { immediate: true, flush: 'sync' })

  watch([uid, () => router.currentRoute.value], ([owner, route]) => {
    const id = owner ? route.params?.observation ?? null : null
    editingObservation.value = route.name === 'modifier-mon-observation' ? id : null
    observationToShow.value = route.name === 'observation' ? id : null
  }, { immediate: true, flush: 'sync' })

  function findObservation(id) {
    return observationsList.value?.find(row => row.id === id) || null
  }

  watch([observationsList, currentObservation], () => {
    const item = findObservation(currentObservation.value)
    currentObservationListItem.value = item?.endDate ? null : item
  }, { flush: 'sync' })
  const observationToShowItem = computed(() => findObservation(observationToShow.value))
  watch([observationsList, editingObservation], () => {
    const item = findObservation(editingObservation.value)
    // Une mise à jour d’une autre sortie ne doit pas écraser le formulaire.
    if (!item || currentEditingObservationListItem.value?.id !== item.id) {
      currentEditingObservationListItem.value = item ? { ...cloneDeep(item), id: item.id } : null
    }
  }, { flush: 'sync' })

  const draftUnavailable = computed(() => !!currentObservation.value && !currentObservationListItem.value &&
    (loadFailed.value || observationsList.value !== null))
  const currentObservationQuery = computed(() => currentObservation.value && doc(db, 'observations', currentObservation.value))
  const currentEditingObservationQuery = computed(() => editingObservation.value && doc(db, 'observations', editingObservation.value))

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
    // Le changement de route libère le formulaire après confirmation.
  }

  function removeObservation(observation) {
    return removeObservationRequest(observation)
  }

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
    draftUnavailable,
    loadFailed,
    retry,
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
