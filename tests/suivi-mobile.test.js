import {beforeEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createSSRApp, ref, ssrContextKey} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {createVuetify} from 'vuetify'
import {useObservationsPlacesStore} from '@/store/places'
import {useObservationSync} from '@/store/observationSync'
import {useSnackbarStore} from '@/store/snackbar'
import {useUsersStore} from '@/store/users'
import CreatePlaceForm from '@/components/Forms/CreatePlaceForm.vue'
import ObservationSync from '@/components/ObservationSync.vue'

vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('@vueuse/firebase/useFirestore', () => ({useFirestore: () => ref(null)}))

let places, emit, form, pinia, add
beforeEach(() => {
  pinia = createPinia()
  setActivePinia(pinia)
  useUsersStore().currentUser = {uid: 'alice'}
  places = useObservationsPlacesStore()
  add = vi.spyOn(places, 'addObservationPlace')
  places.observationsPlacesList = []
  emit = vi.fn()
  const app = createSSRApp({}).provide(ssrContextKey, {})
  form = app.runWithContext(() => CreatePlaceForm.setup({}, {expose: vi.fn(), emit}))
})

it('ignore son propre ajout optimiste et sélectionne le lieu local une seule fois', async () => {
  let finish
  add.mockImplementationOnce(
    () => new Promise(resolve => { finish = resolve })
  )
  const dialog = ref(true)
  form.place.value.name = '  Étang  '
  const submitting = form.addPlace(dialog)
  places.observationsPlacesList = [{id: 'lieu', name: 'Étang'}]
  expect(form.v$.value.name.$errors).toHaveLength(0)
  await form.addPlace(dialog)
  expect(add).toHaveBeenCalledOnce()
  finish({id: 'lieu', local: true})
  await submitting
  expect(add).toHaveBeenCalledWith(expect.objectContaining({name: 'Étang'}))
  expect(dialog.value).toBe(false)
  expect(form.observationLoader.value).toBe(false)
  expect(emit).toHaveBeenCalledExactlyOnceWith('addPlace', 'lieu')
  expect(useSnackbarStore().displayed).toBe(false)
})

it('bloque toujours un vrai doublon avant envoi', async () => {
  places.observationsPlacesList = [{id: 'lieu', name: 'Étang'}]
  form.place.value.name = ' étang '
  const dialog = ref(true)
  await form.addPlace(dialog)
  expect(add).not.toHaveBeenCalled()
  expect(dialog.value).toBe(true)
  expect(form.v$.value.name.$errors[0].$message).toBe('Ce lieu existe déjà.')
})

it('regroupe lieux et sorties dans un seul volet fermé, avec export et vérification', async () => {
  const sync = useObservationSync()
  sync.copies.set('places/p', {key: 'p', collection: 'places', data: {name: 'Étang'}})
  sync.copies.set('a', {key: 'a', failed: true, reason: 'different',
    data: {startDate: '2025-03-05T07:00', observedBirds: [{id: 5}]}})
  const html = await renderToString(createSSRApp(ObservationSync).use(pinia).use(createVuetify()))
  expect(html.match(/<summary/g)).toHaveLength(1)
  expect(html).not.toMatch(/<details[^>]* open/)
  expect(html).toContain('Synchronisation à vérifier')
  expect(html).toContain('Lieu · Étang')
  expect(html).toContain('1 oiseau')
  expect(html).toContain('Revérifier')
  expect(html.match(/Exporter la copie/g)).toHaveLength(2)
})
