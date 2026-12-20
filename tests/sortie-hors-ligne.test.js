import 'fake-indexeddb/auto'
import {afterEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {deleteApp, initializeApp} from 'firebase/app'
import {
  collection, disableNetwork, getDocsFromCache, initializeFirestore,
  persistentLocalCache, persistentMultipleTabManager, terminate
} from 'firebase/firestore'
import {useUsersStore} from '@/store/users'
import {useObservationsStore} from '@/store/observations'
import {useObservationSync} from '@/store/observationSync'

// La version Node du SDK ne propose pas la persistance multi-onglets.
vi.mock('firebase/firestore', () => import('../node_modules/@firebase/firestore/dist/index.esm2017.js'))
vi.mock('@/router', () => ({default: {currentRoute: {value: {name: 'nouvelle-observation'}}}}))
const firebase = vi.hoisted(() => ({db: null}))
vi.mock('@/conf/firebase', () => firebase)
vi.mock('@vueuse/core', async importOriginal => {
  const core = await importOriginal()
  return {...core, useStorage: (key, initial, _, options) => core.useStorage(key, initial, localStorage, options)}
})

class Storage {
  setItem(key, value) { this[key] = value }
  getItem(key) { return this[key] ?? null }
  removeItem(key) { delete this[key] }
}

async function start() {
  const app = initializeApp({projectId: 'demo-oiseaux'}, 'test-hors-ligne')
  firebase.db = initializeFirestore(app, {
    host: '127.0.0.1:8080', ssl: false,
    localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})
  })
  await disableNetwork(firebase.db)
  setActivePinia(createPinia())
  useUsersStore().currentUser = {uid: 'alice'}
  useObservationSync()
  return useObservationsStore()
}

async function close() {
  useObservationsStore().$dispose()
  useObservationSync().$dispose()
  await terminate(firebase.db)
  await deleteApp(firebase.db.app)
}

afterEach(async () => {
  await close()
  vi.unstubAllGlobals()
})

it('retrouve la sortie après deux redémarrages de Firestore en mode avion', async () => {
  vi.stubGlobal('localStorage', new Storage())
  vi.stubGlobal('navigator', {onLine: false, userAgent: 'Chrome'})
  vi.stubGlobal('window', {localStorage, addEventListener: vi.fn(), removeEventListener: vi.fn()})
  const store = await start()
  await store.addObservation({
    user: 'alice', id: null, startDate: '2025-03-05T07:00', endDate: null,
    location: 'Bois', observedBirds: [], commentaire: ''
  })
  const id = store.currentObservation
  expect(id).toBeTruthy()
  await vi.waitFor(() => expect(store.currentObservationListItem?.id).toBe(id))
  store.currentObservationListItem.observedBirds.push({id: 5, customId: 'premier'})
  await store.updateBirdsListFromCurrentObservation(store.currentObservationListItem)
  await store.addCommentaireToObservation('Au bord du lac', 'create')
  await close()

  const reopened = await start()
  await vi.waitFor(() => expect(reopened.currentObservationListItem?.observedBirds).toHaveLength(1))
  expect(reopened.currentObservation).toBe(id)
  await reopened.endObservation()
  expect(reopened.currentObservation).toBeNull()
  await close()

  const restored = await start()
  const rows = await getDocsFromCache(collection(firebase.db, 'observations'))
  expect(rows.docs).toHaveLength(1)
  expect(rows.docs[0].metadata.hasPendingWrites).toBe(true)
  expect(rows.docs[0].data()).toMatchObject({
    endDate: expect.any(String), commentaire: 'Au bord du lac',
    observedBirds: [{id: 5, customId: 'premier'}]
  })
  expect(useObservationSync().confirmed).toBe(false)
  expect(useObservationSync().copies.get(id).data).toEqual(rows.docs[0].data())
  await vi.waitFor(() => expect(restored.endedObservations?.map(row => row.id)).toEqual([id]))
})
