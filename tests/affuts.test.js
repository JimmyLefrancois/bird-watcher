import {beforeEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createApp, h, ref, ssrContextKey} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {updateDoc} from 'firebase/firestore'
import {useObservationsPlacesStore} from '@/store/places'
import LocationName from '@/components/LocationName.vue'
import ChoosePlaceOrLocation from '@/components/Forms/ChoosePlaceOrLocation.vue'

vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('@vueuse/firebase/useFirestore', () => ({useFirestore: () => ref(null)}))
vi.mock('firebase/firestore', () => ({
  doc: (_, collection, id) => ({collection, id}), updateDoc: vi.fn()
}))

let places
beforeEach(() => {
  vi.resetAllMocks()
  setActivePinia(createPinia())
  places = useObservationsPlacesStore()
  places.observationsPlacesList = [{id: 'A', name: 'Bois'}, {id: 'B', name: 'Parc'}]
})

function label(observation) {
  return renderToString(h(LocationName, {observation, displayIcon: false}))
}

it('conserve le nom de l’affût pour deux sorties et le retire des choix', async () => {
  const first = {type: 1, existingLocation: 'A'}
  const second = {...first, endDate: '2025-01-03T11:00'}
  await places.removePlace(places.observationsPlacesList[0])
  expect(updateDoc).toHaveBeenCalledExactlyOnceWith({collection: 'places', id: 'A'}, {archived: true})
  places.observationsPlacesList[0].archived = true
  for (const row of [first, second]) expect(await label(row)).toContain('Bois')
  const app = createApp({}).provide(ssrContextKey, {})
  const options = creationAvailable => app.runWithContext(() =>
    ChoosePlaceOrLocation.setup({observation: first, creationAvailable}, {expose: vi.fn(), emit: vi.fn()})
  ).observationsPlacesList.value.map(place => place.id)
  expect(options(true)).toEqual(['B'])
  expect(options(false)).toEqual(['A', 'B'])
})

it('archive aussi un lieu inutilisé et laisse les promenades intactes', async () => {
  await places.removePlace(places.observationsPlacesList[1])
  places.observationsPlacesList[1].archived = true
  expect(places.activePlaces.map(place => place.id)).toEqual(['A'])
  expect(await label({type: 2, location: 'Rivière', existingLocation: 'B'})).toContain('Rivière')
})

it('prévoit un libellé de secours pour les documents déjà supprimés', async () => {
  expect(await label({type: 1, existingLocation: 'inconnu'})).toContain('Affût indisponible')
  expect(await label({type: 1, existingLocation: 'inconnu', location: 'Marais'})).toContain('Marais')
})

it('transmet un refus Firebase sans retirer le lieu de la liste', async () => {
  updateDoc.mockRejectedValueOnce(new Error('permission-denied'))
  await expect(places.removePlace({id: 'A'})).rejects.toThrow('permission-denied')
  expect(places.activePlaces).toHaveLength(2)
})
