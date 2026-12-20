import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia, defineStore } from 'pinia'
import { createApp, ref, ssrContextKey } from 'vue'
import { useObservationsStore } from '@/store/observations'
import { useObservationsPlacesStore } from '@/store/places'
import { useSnackbarStore } from '@/store/snackbar'
import ObservationBirdsForm from '@/components/Forms/ObservationBirdsForm.vue'
import CreatePlaceForm from '@/components/Forms/CreatePlaceForm.vue'
import PlacesList from '@/components/PlacesList.vue'
import ShowObservation from '@/views/ShowObservation.vue'
import router from '@/router'
import * as placeRequests from '@/conf/requests/places'
import { addDoc, deleteDoc, updateDoc } from 'firebase/firestore'

vi.mock('@/router', () => ({
  default: { currentRoute: { value: { name: 'nouvelle-observation' } }, push: vi.fn() }
}))
vi.mock('@/conf/firebase', () => ({ db: {} }))
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  doc: (db, collection, id) => ({ id }),
  addDoc: vi.fn(),
  deleteDoc: vi.fn(),
  updateDoc: vi.fn()
}))
vi.mock('@vueuse/firebase/useFirestore', () => ({ useFirestore: () => ref(null) }))
vi.mock('@/store/geolocation', () => ({
  useGeolocationStore: () => defineStore('geolocation', () => ({ isUsingGeolocation: ref(false), coordinates: ref(null) }))()
}))

function setupForm(component, emit = vi.fn()) {
  const app = createApp({}).provide(ssrContextKey, {})
  return app.runWithContext(() => component.setup({}, { expose: vi.fn(), emit }))
}

describe('Écritures des sorties et des lieux', () => {
  let store, snackbar

  beforeEach(() => {
    vi.resetAllMocks()
    setActivePinia(createPinia())
    store = useObservationsStore()
    snackbar = useSnackbarStore()
  })

  it('conserve la sortie après un refus puis ne la clôture qu’une fois au nouvel essai', async () => {
    store.currentObservation = 'A'
    store.currentObservationListItem = { id: 'A', observedBirds: [{ id: 7 }] }
    const form = setupForm(ObservationBirdsForm)
    updateDoc.mockRejectedValueOnce(new Error('permission-denied'))
    await form.finaliseObservation()
    expect(store.currentObservation).toBe('A')
    expect(store.currentObservationListItem.observedBirds).toEqual([{ id: 7 }])
    expect(form.observationLoader.value).toBe(false)
    expect(snackbar.type).toBe('error')
    expect(router.push).not.toHaveBeenCalled()

    await Promise.all([form.finaliseObservation(), form.finaliseObservation()])
    expect(updateDoc).toHaveBeenCalledTimes(2)
    expect(updateDoc).toHaveBeenLastCalledWith({ id: 'A' }, { endDate: expect.any(String) })
    expect(store.currentObservation).toBeNull()
    expect(store.currentObservationListItem).toBeNull()
    expect(snackbar.type).toBe('success')
    expect(router.push).toHaveBeenCalledExactlyOnceWith({ name: 'mes-observations' })
  })

  it('reste sur la sortie quand son annulation échoue', async () => {
    store.currentObservation = 'A'
    store.currentObservationListItem = { id: 'A' }
    const form = setupForm(ObservationBirdsForm)
    deleteDoc.mockRejectedValueOnce(new Error('permission-denied'))
    await form.cancelObservation()
    expect(store.currentObservation).toBe('A')
    expect(snackbar.type).toBe('error')
    expect(router.push).not.toHaveBeenCalled()
  })

  it('conserve la modification refusée pour permettre un autre essai', async () => {
    store.editingObservation = 'B'
    store.currentEditingObservationListItem = { id: 'B', commentaire: 'En vol' }
    updateDoc.mockRejectedValueOnce(new Error('permission-denied'))
    await expect(store.editObservation()).rejects.toThrow('permission-denied')
    expect(store.editingObservation).toBe('B')
    expect(store.currentEditingObservationListItem.commentaire).toBe('En vol')
  })

  it('signale un échec de sauvegarde automatique des oiseaux', async () => {
    store.currentObservation = 'A'
    updateDoc.mockRejectedValueOnce(new Error('permission-denied'))
    await store.updateBirdsListFromCurrentObservation({ id: 'A', observedBirds: [] })
    expect(snackbar.type).toBe('error')
  })

  it('garde le nom du lieu après un refus et ne crée qu’un lieu au nouvel essai', async () => {
    useObservationsPlacesStore().observationsPlacesList = []
    const emit = vi.fn()
    const form = setupForm(CreatePlaceForm, emit)
    const dialog = ref(true)
    form.place.value.name = 'Parc'
    addDoc.mockRejectedValueOnce(new Error('permission-denied')).mockResolvedValueOnce({ id: 'P' })
    await form.addPlace(dialog)
    expect(snackbar.type).toBe('error')
    expect(emit).not.toHaveBeenCalled()
    expect(dialog.value).toBe(true)
    expect(form.place.value.name).toBe('Parc')
    expect(form.observationLoader.value).toBe(false)

    await Promise.all([form.addPlace(dialog), form.addPlace(dialog)])
    expect(addDoc).toHaveBeenCalledTimes(2)
    expect(emit).toHaveBeenCalledExactlyOnceWith('addPlace', 'P')
    expect(dialog.value).toBe(false)
    expect(snackbar.type).toBe('success')
  })

  it.each([
    ['sortie', ShowObservation, 'deleteObservation'],
    ['lieu', PlacesList, 'tryToRemovePlace']
  ])('ne confirme pas une suppression refusée (%s)', async (type, component, action) => {
    const form = setupForm(component)
    const remove = type === 'lieu' ? vi.spyOn(placeRequests, 'removePlaceRequest') : deleteDoc
    remove.mockRejectedValueOnce(new Error('permission-denied'))
    await form[action]({ id: 'A' })
    expect(remove).toHaveBeenCalledOnce()
    if (type === 'lieu') remove.mockRestore()
    expect(snackbar.type).toBe('error')
    expect(router.push).not.toHaveBeenCalled()
  })

  it.each([
    ['création de sortie', addDoc, () => store.addObservation({})],
    ['commentaire', updateDoc, () => store.addCommentaireToObservation('Au sol', 'create')]
  ])('transmet le refus à la vue pour l’opération « %s »', async (action, write, submit) => {
    store.currentObservation = 'A'
    write.mockRejectedValueOnce(new Error('permission-denied'))
    await expect(submit()).rejects.toThrow('permission-denied')
  })
})
