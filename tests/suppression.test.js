import {expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createApp, ssrContextKey} from 'vue'
import {deleteDoc} from 'firebase/firestore'
import {useObservationsStore} from '@/store/observations'
import Active from '@/components/Forms/ObservationBirdsForm.vue'
import ListItem from '@/components/ObservationsListItem.vue'
import Details from '@/views/ShowObservation.vue'

vi.mock('@/router', () => ({default: {currentRoute: {value: {}}, push: vi.fn()}}))
vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('firebase/firestore', () => ({doc: (db, name, id) => ({id}), deleteDoc: vi.fn()}))

it.each([['comptage', Active], ['historique', ListItem], ['détail', Details]])(
  '%s — une seule suppression même après deux pressions', async (_, component) => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    const store = useObservationsStore()
    const observation = {id: 'A', observedBirds: [{id: 7}]}
    store.currentObservation = 'A'
    store.currentObservationListItem = observation
    const app = createApp({}).provide(ssrContextKey, {})
    const form = app.runWithContext(() => component.setup({observation}, {expose: vi.fn()}))
    expect(deleteDoc).not.toHaveBeenCalled()
    const confirm = form.cancelObservation ?? form.deleteObservation
    await Promise.all([confirm(observation), confirm(observation)])
    expect(deleteDoc).toHaveBeenCalledExactlyOnceWith({id: 'A'})
  })
