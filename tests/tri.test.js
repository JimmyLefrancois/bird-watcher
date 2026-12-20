import {expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createSSRApp, ref} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {createVuetify} from 'vuetify'
import PlacesList from '@/components/PlacesList.vue'
import {useObservationsPlacesStore} from '@/store/places'
import {sortBirds} from '@/helpers/birdHelpers'

vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('@vueuse/firebase/useFirestore', () => ({useFirestore: () => ref(null)}))

it('trie les effectifs numériquement, dans les deux sens et à égalité', () => {
  expect([3, 1, 2, 10].sort(sortBirds.count)).toEqual([1, 2, 3, 10])
  expect([3, 1, 2].sort((a, b) => sortBirds.count(b, a))).toEqual([3, 2, 1])
  expect(sortBirds.count(2, 2)).toBe(0)
})

it('classe les noms en français, y compris les accents et l’oiseau non reconnu', () => {
  // Accenteur alpin, Échasse blanche, Oiseau non reconnu
  expect([-1, 1072, 0].sort(sortBirds.id)).toEqual([0, 1072, -1])
  expect(sortBirds.id(0, 0)).toBe(0)
  expect(sortBirds.id(-1, 1072)).toBeGreaterThan(0)
})

it('affiche les onze lieux et une action par ligne puis les dix restants', async () => {
  const pinia = createPinia()
  setActivePinia(pinia)
  const store = useObservationsPlacesStore()
  store.observationsPlacesList = Array.from({length: 11}, (_, i) => ({id: String(i), name: 'Parc ' + i}))
  async function renderList() {
    return renderToString(createSSRApp(PlacesList).use(pinia).use(createVuetify()))
  }
  const initial = await renderList()
  expect(initial).toContain('Parc 10')
  expect(initial.match(/aria-haspopup="dialog"/g)).toHaveLength(11)
  store.observationsPlacesList.splice(1, 1)
  const after = await renderList()
  expect(after).not.toContain('Parc 1<')
  expect(after).toContain('Parc 10')
  expect(after.match(/aria-haspopup="dialog"/g)).toHaveLength(10)
})
