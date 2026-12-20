import {beforeEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createApp, nextTick, ref, ssrContextKey} from 'vue'
import {updateDoc} from 'firebase/firestore'
import {useObservationsStore} from '@/store/observations'
import EditForm from '@/components/Forms/EditObservationForm.vue'
import BirdItemRow from '@/components/BirdItemRow.vue'
import {sightingTime} from '@/helpers/birdHelpers'

vi.mock('@/router', () => ({default: {
  currentRoute: {value: {name: 'modifier-mon-observation', params: {observation: 'A'}}}, push: vi.fn()
}}))
vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('firebase/firestore', () => ({doc: (db, name, id) => ({id}), updateDoc: vi.fn()}))
vi.mock('@vueuse/firebase/useFirestore', () => ({useFirestore: () => ref(null)}))

function setup(component, props = {}) {
  const app = createApp({}).provide(ssrContextKey, {})
  return app.runWithContext(() => component.setup(props, {expose: vi.fn()}))
}

let form
const original = {id: 7, customId: 'ancien', date: '2026-03-08T08:07'}
beforeEach(() => {
  vi.clearAllMocks()
  setActivePinia(createPinia())
  const store = useObservationsStore()
  store.editingObservation = 'A'
  store.currentEditingObservationListItem = {
    id: 'A', startDate: '2026-03-08T08:00', endDate: '2026-03-08T09:30', observedBirds: [{...original}]
  }
  form = setup(EditForm)
})

it.each(['startDate', 'endDate'])('bloque une date effacée (%s)', async key => {
  form.setDate(key, null)
  await form.updateObservation()
  expect(form.v$.value[key].$error).toBe(true)
  expect(updateDoc).not.toHaveBeenCalled()
})

it('refuse la fin anticipée et accepte la même minute', async () => {
  form.setDate('endDate', new Date(2026, 2, 8, 7, 59))
  await form.updateObservation()
  expect(updateDoc).not.toHaveBeenCalled()
  form.setDate('endDate', new Date(2026, 2, 8, 8, 0))
  await form.updateObservation()
  expect(updateDoc).toHaveBeenCalledExactlyOnceWith({id: 'A'}, expect.objectContaining({endDate: '2026-03-08T08:00'}))
})

it('passe minuit en heure locale et garde les deux ajouts sans heure inventée', async () => {
  form.setDate('endDate', new Date(2026, 2, 9, 0, 5))
  vi.stubGlobal('document', {activeElement: null})
  try {
    form.selectedBird.value = 7
    await nextTick()
    setup(BirdItemRow, {bird: {id: 7}, type: 'edit'}).addBird()
    expect(updateDoc).not.toHaveBeenCalled()
    await form.updateObservation()
  } finally {
    vi.unstubAllGlobals()
  }
  const payload = updateDoc.mock.calls[0][1]
  expect(payload.endDate).toBe('2026-03-09T00:05')
  expect(payload.observedBirds[0]).toEqual(original)
  expect(payload.observedBirds.slice(1)).toEqual([1, 2].map(() => ({id: 7, date: null, customId: expect.any(String)})))
  expect(sightingTime(null)).toBe('Heure inconnue')
  expect(sightingTime(original.date)).toBe('Observé à 08:07')
})
