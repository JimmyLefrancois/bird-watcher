import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { auth } from '@/conf/firebase'
import { addDoc, onSnapshot } from 'firebase/firestore'
import { useUsersStore } from '@/store/users'
import { useObservationsStore } from '@/store/observations'
import { useObservationsPlacesStore } from '@/store/places'
import router from '@/router'

const storage = new Map()
vi.mock('@vueuse/core', async importOriginal => {
  const core = await importOriginal()
  const memory = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key)
  }
  return {
    ...core,
    useStorage: (key, initial, _, options) => core.useStorage(key, initial, memory, options)
  }
})
vi.mock('@/router', async () => ({ default: { currentRoute: (await import('vue')).ref({}) } }))
vi.mock('@/conf/firebase', () => ({ auth: { onAuthStateChanged: vi.fn() }, db: {} }))
vi.mock('firebase/firestore', () => ({
  doc: (db, name, id) => ({ id, path: name + '/' + id }),
  collection: (db, name) => name,
  where: (field, op, uid) => uid,
  query: (name, uid) => ({ name, uid }),
  onSnapshot: vi.fn(),
  addDoc: vi.fn()
}))

const draft = { id: 'sortie-a', user: 'alice', endDate: null, observedBirds: [] }
const archive = { ...draft, id: 'archive', endDate: '2024-01-02T10:00' }

describe('Séparation des sessions', () => {
  let users, observations, places, changeUser, listeners

  beforeEach(() => {
    vi.resetAllMocks()
    storage.clear()
    listeners = []
    router.currentRoute.value = { name: 'nouvelle-observation' }
    setActivePinia(createPinia())
    auth.onAuthStateChanged.mockImplementation(callback => { changeUser = callback })
    onSnapshot.mockImplementation((query, next, error) => {
      const stop = vi.fn()
      listeners.push({ query, next, error, stop })
      return stop
    })
    users = useUsersStore()
    users.fetchUser()
    observations = useObservationsStore()
    places = useObservationsPlacesStore()
  })

  afterEach(() => {
    observations.$dispose()
    places.$dispose()
    users.$dispose()
  })

  async function connect(uid) {
    changeUser(uid ? { uid, isAnonymous: false } : null)
    await nextTick()
  }

  async function publish(name, uid, rows) {
    const listener = listeners.findLast(l => l.query.name === name && l.query.uid === uid)
    listener.next({ docs: rows.map(row => ({ id: row.id, data: () => ({ ...row }) })) })
    await nextTick()
  }

  it('ferme les abonnements lors d’une déconnexion reçue depuis un autre onglet', async () => {
    await connect('alice')
    observations.currentObservation = draft.id
    await publish('observations', 'alice', [draft, archive])
    await publish('places', 'alice', [{ id: 'parc', user: 'alice' }])
    expect(observations.currentObservationListItem?.id).toBe(draft.id)
    router.currentRoute.value = { name: 'modifier-mon-observation', params: { observation: archive.id } }
    await nextTick()
    expect(observations.currentEditingObservationListItem?.id).toBe(archive.id)

    await connect(null)
    expect(users.currentUser).toBeNull()
    expect(users.userKey).toBeNull()
    expect(observations.currentObservation).toBeNull()
    expect(observations.currentObservationListItem).toBeNull()
    expect(observations.editingObservation).toBeNull()
    expect(observations.currentEditingObservationListItem).toBeNull()
    expect(observations.observationsList).toBeNull()
    expect(places.observationsPlacesList).toBeNull()
    for (const listener of listeners) expect(listener.stop).toHaveBeenCalledOnce()
  })

  it('isole les comptes même sans déconnexion intermédiaire et reprend le bon brouillon', async () => {
    await connect('alice')
    observations.currentObservation = draft.id
    await publish('observations', 'alice', [draft, archive])
    await publish('places', 'alice', [{ id: 'parc', user: 'alice' }])
    router.currentRoute.value = { name: 'observation', params: { observation: archive.id } }
    await nextTick()
    expect(observations.observationToShowItem?.id).toBe(archive.id)
    const previous = [...listeners]
    await connect('bob')
    expect(observations.observationToShowItem).toBeNull()
    expect(observations.currentObservation).toBeNull()
    expect(observations.observationsList).toBeNull()
    expect(places.observationsPlacesList).toBeNull()
    for (const listener of previous) expect(listener.stop).toHaveBeenCalledOnce()
    await publish('observations', 'alice', [draft])
    expect(observations.observationsList).toBeNull()
    observations.currentObservation = 'sortie-b'
    await connect('alice')
    await publish('observations', 'alice', [draft])
    expect(observations.currentObservationListItem?.id).toBe(draft.id)
    await connect('bob')
    expect(observations.currentObservation).toBe('sortie-b')
    expect(storage.get('currentObservation:alice')).toBe(draft.id)
    expect(storage.get('currentObservation:bob')).toBe('sortie-b')
  })

  it('ne reprend un ancien identifiant partagé qu’après confirmation du propriétaire', async () => {
    observations.$dispose()
    storage.set('currentObservation', draft.id)
    observations = useObservationsStore()
    await connect('bob')
    await publish('observations', 'bob', [])
    expect(observations.currentObservation).toBeNull()
    await connect('alice')
    await publish('observations', 'alice', [draft, { ...draft, id: 'autre' }])
    expect(observations.currentObservation).toBe(draft.id)
    expect(storage.has('currentObservation')).toBe(false)
  })

  it('permet de quitter la reprise si la référence ne correspond plus à une sortie ouverte', async () => {
    await connect('alice')
    observations.currentObservation = archive.id
    await publish('observations', 'alice', [archive])
    expect(observations.currentObservationListItem).toBeNull()
    expect(observations.draftUnavailable).toBe(true)
    observations.clearCurrentObservation()
    expect(observations.currentObservation).toBeNull()
    expect(observations.draftUnavailable).toBe(false)
  })

  it('affiche un état récupérable après un refus de lecture', async () => {
    await connect('alice')
    observations.currentObservation = draft.id
    listeners.find(l => l.query.name === 'observations').error(new Error('permission-denied'))
    expect(observations.loadFailed).toBe(true)
    expect(observations.draftUnavailable).toBe(true)
    await connect('bob')
    expect(observations.loadFailed).toBe(false)
    expect(observations.draftUnavailable).toBe(false)
  })

  it('ne montre pas une sortie étrangère même avec un lien direct ou des données en cache', async () => {
    await connect('bob')
    router.currentRoute.value = { name: 'observation', params: { observation: archive.id } }
    await publish('observations', 'bob', [archive, draft])
    expect(observations.observationToShowItem).toBeNull()
    expect(observations.currentObservation).toBeNull()
    expect(observations.observationsList).toEqual([])
  })

  it('préserve une édition locale si une autre sortie change puis la vide en quittant la page', async () => {
    await connect('alice')
    router.currentRoute.value = { name: 'modifier-mon-observation', params: { observation: archive.id } }
    await publish('observations', 'alice', [archive])
    observations.currentEditingObservationListItem.commentaire = 'En vol'
    await publish('observations', 'alice', [archive, draft])
    expect(observations.currentEditingObservationListItem.commentaire).toBe('En vol')
    expect(observations.endedObservations[0].commentaire).toBeUndefined()
    router.currentRoute.value = { name: 'accueil' }
    expect(observations.currentEditingObservationListItem).toBeNull()
  })

  it('ne rattache pas une création tardive au nouveau compte', async () => {
    await connect('alice')
    await publish('observations', 'alice', [])
    let confirm
    addDoc.mockReturnValueOnce(new Promise(resolve => { confirm = resolve }))
    const pending = observations.addObservation({ user: 'alice' })
    await publish('observations', 'alice', [draft])
    expect(observations.currentObservation).toBeNull()
    await connect('bob')
    confirm({ id: draft.id })
    await pending
    expect(observations.currentObservation).toBeNull()
    await connect('alice')
    await publish('observations', 'alice', [draft])
    expect(observations.currentObservation).toBe(draft.id)
  })

  it.each(['observations', 'places'])('relance la lecture après un refus (%s)', async name => {
    await connect('alice')
    const store = name === 'places' ? places : observations
    const key = name === 'places' ? 'observationsPlacesList' : 'observationsList'
    expect(store[key]).toBeNull()
    const old = listeners.find(l => l.query.name === name)
    old.error(new Error('lecture'))
    expect(store.loadFailed).toBe(true)
    store.retry()
    await nextTick()
    expect(old.stop).toHaveBeenCalled()
    expect(store.loadFailed).toBe(false)
    await publish(name, 'alice', [])
    expect(store[key]).toEqual([])
    await connect('bob')
    expect(store[key]).toBeNull()
  })
})
