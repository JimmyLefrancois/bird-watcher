import {expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {deleteApp, initializeApp} from 'firebase/app'
import {
  collection, connectFirestoreEmulator, disableNetwork, enableNetwork, getDocsFromServer,
  initializeFirestore, query, terminate, waitForPendingWrites, where
} from 'firebase/firestore'
import {useObservationsPlacesStore} from '@/store/places'
import {useUsersStore} from '@/store/users'
import {useObservationsStore} from '@/store/observations'
import {useObservationSync} from '@/store/observationSync'

const firebase = vi.hoisted(() => ({db: null}))
vi.mock('@/conf/firebase', () => firebase)
vi.mock('@/router', () => ({default: {currentRoute: {value: {name: 'nouvelle-observation'}}}}))

class Storage {
  setItem(key, value) { this[key] = value }
  getItem(key) { return this[key] ?? null }
  removeItem(key) { delete this[key] }
}

it.skipIf(process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8180')(
  'retrouve une seule sortie après clôture en mode avion puis reconnexion', async () => {
    const uid = crypto.randomUUID()
    const app = initializeApp({projectId: 'demo-plumes'}, uid)
    const db = firebase.db = initializeFirestore(app, {})
    connectFirestoreEmulator(db, '127.0.0.1', 8180, {mockUserToken: {sub: uid}})
    await disableNetwork(db)
    vi.stubGlobal('localStorage', new Storage())
    vi.stubGlobal('navigator', {onLine: false})
    setActivePinia(createPinia())
    useUsersStore().currentUser = {uid}
    const sync = useObservationSync()
    const trips = useObservationsStore()
    const places = useObservationsPlacesStore()
    try {
      const place = await places.addObservationPlace({user: uid, name: 'Marais'})
      expect(place.local).toBe(true)
      await vi.waitFor(() => expect(places.activePlaces.map(row => row.id)).toEqual([place.id]))
      await trips.addObservation({
        id: null, user: uid, type: 1, startDate: '2025-03-05T07:00', endDate: null,
        location: null, existingLocation: place.id, isPublic: false, observedBirds: [], commentaire: ''
      })
      const id = trips.currentObservation
      await vi.waitFor(() => expect(trips.currentObservationListItem?.id).toBe(id))
      for (const customId of ['un', 'deux']) {
        const row = trips.currentObservationListItem
        row.observedBirds.push({id: 5, customId, date: '2025-03-05T07:03'})
        await trips.updateBirdsListFromCurrentObservation(row)
      }
      await trips.endObservation()
      const copy = sync.copies.get(id)
      expect(copy.data.observedBirds).toHaveLength(2)
      expect(sync.copies.size).toBe(2)
      navigator.onLine = true
      await enableNetwork(db)
      await waitForPendingWrites(db)
      const rows = await getDocsFromServer(query(collection(db, 'observations'), where('user', '==', uid)))
      const sites = await getDocsFromServer(query(collection(db, 'places'), where('user', '==', uid)))
      expect(sites.docs.map(row => row.id)).toEqual([place.id])
      expect(rows.docs.map(row => row.id)).toEqual([id])
      expect(rows.docs[0].data()).toEqual(copy.data)
      await vi.waitFor(() => expect(sync.copies.size).toBe(0), {timeout: 3000})
      expect(sync.confirmed).toBe(true)
      expect(Object.keys(localStorage)).toHaveLength(0)
    } finally {
      places.$dispose()
      trips.$dispose()
      sync.$dispose()
      await terminate(db)
      await deleteApp(app)
      vi.unstubAllGlobals()
    }
  }, 25000)
