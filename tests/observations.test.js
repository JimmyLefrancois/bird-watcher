import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useObservationsStore } from '@/store/observations'
import router from '@/router'
import { editObservationRequest, updateBirdsListFromCurrentObservationRequest } from '@/conf/requests/observations'

vi.mock('@/router', () => ({ default: { currentRoute: { value: {} } } }))
vi.mock('@/conf/firebase', () => ({ db: {} }))
vi.mock('firebase/firestore', () => ({ doc: (db, collection, id) => ({ id }) }))
vi.mock('@vueuse/firebase/useFirestore', async () => {
  const { ref } = await import('vue')
  return { useFirestore: () => ref(null) }
})
vi.mock('@/conf/requests/observations', () => ({
  editObservationRequest: vi.fn(),
  updateBirdsListFromCurrentObservationRequest: vi.fn()
}))

describe('Sauvegarde des oiseaux', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it.each(['A', null])('diffère la sauvegarde de B avec une sortie active %s', async activeId => {
    router.currentRoute.value.name = 'modifier-mon-observation'
    const store = useObservationsStore()
    store.currentObservation = activeId
    if (activeId) {
      store.currentObservationListItem = { id: activeId, observedBirds: [{ id: 7, customId: 'a' }] }
    }
    store.editingObservation = 'B'
    store.currentEditingObservationListItem = { id: 'B', observedBirds: [{ id: 7, customId: 'b' }] }
    store.currentObservationToHandle.observedBirds[0].commentaire = 'En vol'

    await store.updateBirdsListFromCurrentObservation(store.currentObservationToHandle)
    expect(updateBirdsListFromCurrentObservationRequest).not.toHaveBeenCalled()
    expect(editObservationRequest).not.toHaveBeenCalled()

    await store.editObservation()
    expect(editObservationRequest).toHaveBeenCalledTimes(1)
    expect(editObservationRequest).toHaveBeenCalledWith({ id: 'B' }, expect.objectContaining({
      observedBirds: [{ id: 7, customId: 'b', commentaire: 'En vol' }]
    }))
    if (activeId) expect(store.currentObservationListItem.observedBirds).toEqual([{ id: 7, customId: 'a' }])
  })

  it('enregistre immédiatement les oiseaux de la sortie en cours', async () => {
    router.currentRoute.value.name = 'nouvelle-observation'
    const store = useObservationsStore()
    store.currentObservation = 'A'
    store.currentObservationListItem = { id: 'A', observedBirds: [{ id: 7, commentaire: 'Au sol' }] }
    await store.updateBirdsListFromCurrentObservation(store.currentObservationToHandle)
    expect(updateBirdsListFromCurrentObservationRequest).toHaveBeenCalledWith({ id: 'A' }, store.currentObservationListItem)
  })

  it('ignore les données obsolètes pendant un changement de sortie', async () => {
    router.currentRoute.value.name = 'nouvelle-observation'
    const store = useObservationsStore()
    store.currentObservation = 'A'
    store.currentObservationListItem = { id: 'B', observedBirds: [] }
    await store.updateBirdsListFromCurrentObservation(store.currentObservationToHandle)
    expect(updateBirdsListFromCurrentObservationRequest).not.toHaveBeenCalled()
  })
})
