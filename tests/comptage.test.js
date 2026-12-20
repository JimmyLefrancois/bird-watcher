import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createApp, nextTick, ref, ssrContextKey} from 'vue'
import {useObservationsStore} from '@/store/observations'
import {useUsersStore} from '@/store/users'
import {useObservationSync} from '@/store/observationSync'
import {useSnackbarStore} from '@/store/snackbar'
import Active from '@/components/Forms/ObservationBirdsForm.vue'
import Row from '@/components/BirdItemRow.vue'

vi.mock('@/router', () => ({default: {currentRoute: {value: {name: 'nouvelle-observation'}}, push: vi.fn()}}))
vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(), where: vi.fn(), query: vi.fn(),
  doc: (db, name, id) => ({id}),
  updateDoc: vi.fn(() => new Promise(() => {})),
  getDocFromCache: vi.fn(async () => ({exists: () => true, data: () => ({user: 'alice'})}))
}))
vi.mock('@vueuse/firebase/useFirestore', () => ({useFirestore: () => ref(null)}))

let store, form, row
const first = {id: 7, customId: 'ancien', commentaire: 'En vol'}

beforeEach(() => {
  vi.stubGlobal('navigator', {onLine: false})
  vi.stubGlobal('document', {activeElement: null})
  vi.stubGlobal('localStorage', {setItem: vi.fn()})
  setActivePinia(createPinia())
  useUsersStore().currentUser = {uid: 'alice'}
  store = useObservationsStore()
  store.currentObservation = 'A'
  store.currentObservationListItem = {id: 'A', observedBirds: [{...first}]}
  const app = createApp({}).provide(ssrContextKey, {})
  form = app.runWithContext(() => Active.setup({}, {expose: vi.fn()}))
  row = app.runWithContext(() => Row.setup({bird: {id: 7}, type: 'create'}, {
    expose: vi.fn(), emit: vi.fn()
  }))
})

afterEach(() => vi.unstubAllGlobals())

it('retire le bon individu après confirmation après une recherche et un + en mode avion', async () => {
  form.selectedBird.value = 7
  await nextTick()
  await vi.waitFor(() => expect(useObservationSync().copies.size).toBe(1))
  const birds = store.currentObservationListItem.observedBirds
  const second = birds[1]
  row.addBird()
  expect(form.summary.value).toBe('1 espèce · 3 oiseaux')
  form.requestRemoval(7)
  birds.reverse()
  form.confirmRemoval()
  form.confirmRemoval()
  expect(birds).toEqual([second, first])
  expect(form.summary.value).toBe('1 espèce · 2 oiseaux')
  expect(useObservationSync().copies.get('A').data.observedBirds).toEqual([second, first])
  await form.finaliseObservation()
  expect(useSnackbarStore().text).toContain('cet appareil')
})

it('ne retire rien si le dernier ajout a déjà été supprimé', async () => {
  form.selectedBird.value = 7
  await nextTick()
  form.requestRemoval(7)
  store.currentObservationListItem.observedBirds.pop()
  form.confirmRemoval()
  expect(store.currentObservationListItem.observedBirds).toEqual([first])
})

it('retire uniquement le dernier individu de l’espèce demandée sans perdre les notes', async () => {
  row.addBird()
  form.selectedBird.value = 0
  await nextTick()
  const birds = store.currentObservationListItem.observedBirds
  const other = birds[2]
  form.requestRemoval(7)
  expect(form.pendingRemoval.value).toBe(birds[1])
  expect(birds).toHaveLength(3)
  form.confirmRemoval()
  expect(birds).toEqual([first, other])
  expect(useObservationSync().copies.get('A').data.observedBirds).toEqual([first, other])
})

it('ne remplace pas un individu disparu pendant la confirmation par un autre', () => {
  row.addBird()
  form.requestRemoval(7)
  store.currentObservationListItem.observedBirds.pop()
  form.confirmRemoval()
  expect(store.currentObservationListItem.observedBirds).toEqual([first])
})
