import {afterEach, expect, it, vi} from 'vitest'
import {createPinia, defineStore, setActivePinia} from 'pinia'
import {createApp, nextTick, ref, ssrContextKey} from 'vue'
import {normalizedFilter} from '@/helpers/birdTable'
import {findBirdInBirdsList} from '@/helpers/birdHelpers'
import {useObservationsStore} from '@/store/observations'
import EditForm from '@/components/Forms/EditObservationForm.vue'
import CreateForm from '@/components/Forms/ObservationBirdsForm.vue'

vi.mock('@/router', () => ({default: {}}))
vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('@/store/geolocation', () => ({
  useGeolocationStore: () => defineStore('gps', () => ({isUsingGeolocation: ref(false), coordinates: ref(null)}))()
}))
vi.mock('@/store/observations', () => ({
  useObservationsStore: () => defineStore('observations', () => {
    const row = ref({observedBirds: []})
    return {
      currentObservationListItem: row, currentObservationToHandle: row,
      updateBirdsListFromCurrentObservation: vi.fn(), editObservation: vi.fn()
    }
  })()
}))

afterEach(() => vi.unstubAllGlobals())

it.each([
  ['Épervier d’Europe', "epervier d'europe"],
  ['Martin-pêcheur d’Europe', '  MARTIN  PECHEUR '],
  ['Œdicnème criard', 'oedicneme'],
  [findBirdInBirdsList(-1).text, 'non reconnu']
])('retrouve %s', (title, query) => {
  expect(normalizedFilter(title, query)).toBe(true)
  expect(normalizedFilter(title, 'autruche')).toBe(false)
})

it.each([['création', CreateForm, 2], ['édition', EditForm, 0]])(
  '%s — deux individus distincts pour une même espèce', async (_, component, writes) => {
    vi.stubGlobal('document', {activeElement: null})
    setActivePinia(createPinia())
    const store = useObservationsStore()
    const save = vi.spyOn(store, 'updateBirdsListFromCurrentObservation')
    const edit = vi.spyOn(store, 'editObservation')
    const app = createApp({}).provide(ssrContextKey, {})
    const form = app.runWithContext(() => component.setup({}, {expose: vi.fn()}))
    for (let i = 0; i < 2; i++) {
      form.selectedBird.value = -1
      await nextTick()
      expect(form.selectedBird.value).toBeNull()
    }
    const rows = store.currentObservationToHandle.observedBirds
    expect(rows.map(row => row.id)).toEqual([-1, -1])
    expect(rows[0].customId).not.toBe(rows[1].customId)
    expect(save).toHaveBeenCalledTimes(writes)
    expect(edit).not.toHaveBeenCalled()
  })
