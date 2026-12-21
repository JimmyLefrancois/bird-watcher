import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import {createPinia, defineStore, setActivePinia} from 'pinia'
import {createApp, nextTick, ref, ssrContextKey} from 'vue'
import {useGeolocationStore} from '@/store/geolocation'
import {useObservationsStore} from '@/store/observations'
import BirdItemRow from '@/components/BirdItemRow.vue'
import ObservationBirdsForm from '@/components/Forms/ObservationBirdsForm.vue'

vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('@/router', () => ({default: {}}))
vi.mock('@/store/observations', () => ({
  useObservationsStore: () => defineStore('observations', () => {
    const item = ref({observedBirds: []})
    return {
      currentObservationListItem: item,
      currentObservationToHandle: item,
      updateBirdsListFromCurrentObservation: vi.fn()
    }
  })()
}))

let gps, store, success, failure, clearWatch
beforeEach(() => {
  setActivePinia(createPinia())
  clearWatch = vi.fn()
  vi.stubGlobal('navigator', {
    permissions: {query: async () => ({state: 'granted'})},
    geolocation: {
      watchPosition: vi.fn((resolve, reject) => {
        success = coords => resolve({coords})
        failure = code => reject({code})
        return 0
      }),
      clearWatch
    }
  })
  vi.stubGlobal('document', {activeElement: null})
  store = useObservationsStore()
  vi.spyOn(store, "updateBirdsListFromCurrentObservation")
  gps = useGeolocationStore()
  gps.watchPosition('precise')
})
afterEach(() => vi.unstubAllGlobals())

function setup(component, props = {}) {
  const app = createApp({}).provide(ssrContextKey, {})
  return app.runWithContext(() => component.setup(props, {expose: vi.fn(), emit: vi.fn()}))
}

async function addBoth(expected) {
  const form = setup(ObservationBirdsForm)
  form.selectedBird.value = 0
  await nextTick()
  setup(BirdItemRow, {bird: {id: 0}, type: 'create'}).addBird()
  const birds = store.currentObservationListItem.observedBirds
  expect(birds).toHaveLength(2)
  expect(store.updateBirdsListFromCurrentObservation).toHaveBeenCalledTimes(2)
  expect(birds[0].customId).not.toBe(birds[1].customId)
  for (const bird of birds) {
    expect(bird).toStrictEqual({id: 0, date: expect.any(String), customId: expect.any(String), ...expected})
  }
}

it('accepte les deux saisies avant la première position', async () => {
  expect(gps.isUsingGeolocation).toBe(true)
  gps.watchPosition('precise')
  expect(navigator.geolocation.watchPosition).toHaveBeenCalledTimes(1)
  await addBoth()
  success({latitude: 1, longitude: 2})
  expect(store.currentObservationListItem.observedBirds[0]).not.toHaveProperty('latitude')
})

it.each([[0, 0], [48.5, -1.2], [-90, 180]])('enregistre la position %s, %s', async (latitude, longitude) => {
  success({latitude, longitude})
  await addBoth({latitude, longitude})
})

it.each([[null, 2], [1, undefined], [NaN, 0], [91, 2], [1, -181]])('ignore la position %s, %s', async (latitude, longitude) => {
  success({latitude, longitude})
  await addBoth()
})

it('ignore les réponses tardives après un arrêt', async () => {
  success({latitude: 4, longitude: 0})
  gps.stopWatching()
  success({latitude: 0, longitude: 0})
  expect(clearWatch).toHaveBeenCalledWith(0)
  expect(gps.coordinates).toBeNull()
  await addBoth()
})

it.each([1, 2])('oublie la position après une erreur GPS de code %s', async code => {
  success({latitude: 1, longitude: 2})
  failure(code)
  expect(gps.isUsingGeolocation).toBe(code !== 1)
  await addBoth()
})

it('ne géolocalise pas une correction a posteriori', () => {
  success({latitude: 1, longitude: 2})
  setup(BirdItemRow, {bird: {id: 7}, type: 'edit'}).addBird()
  expect(store.currentObservationListItem.observedBirds[0]).not.toHaveProperty('latitude')
})

it('distingue délai, acquisition tardive et retrait sans modifier les relevés', async () => {
  expect(gps.status).toBe('waiting')
  failure(3)
  expect(gps.status).toBe('timeout')
  await addBoth()
  success({latitude: 1, longitude: 2})
  expect(gps.status).toBe('ready')
  expect(store.currentObservationListItem.observedBirds[0]).not.toHaveProperty('latitude')
  failure(1)
  expect(gps.status).toBe('denied')
  expect(gps.coordinates).toBeNull()
})

it('ne reprend pas le GPS malgré une permission accordée', async () => {
  setActivePinia(createPinia())
  const fresh = useGeolocationStore()
  await nextTick()
  expect(fresh.isUsingGeolocation).toBe(false)
  expect(navigator.geolocation.watchPosition).toHaveBeenCalledTimes(1)
})

it.each([5.123456, 56.123456])('réduit les deux coordonnées avant les deux ajouts à %s degrés', async latitude => {
  gps.stopWatching()
  gps.watchPosition('approximate')
  const longitude = 2.123456
  success({latitude, longitude, accuracy: 3})
  expect(gps.coordinates.latitude).not.toBe(latitude)
  expect(gps.coordinates.longitude).not.toBe(longitude)
  expect(Math.abs(latitude - gps.coordinates.latitude) * 111320).toBeLessThan(51)
  expect(Math.abs(longitude - gps.coordinates.longitude) * 111320 * Math.cos(latitude * Math.PI / 180)).toBeLessThan(51)
  await addBoth(gps.coordinates)
})
