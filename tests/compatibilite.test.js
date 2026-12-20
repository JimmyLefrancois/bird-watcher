import {expect, it, vi} from 'vitest'
import {createApp, ref, ssrContextKey} from 'vue'
import {createPinia, setActivePinia} from 'pinia'
import {useRegisterSW} from 'virtual:pwa-register/vue'
import ReloadPWa from '@/components/ReloadPWa.vue'
import {useObservationsStore} from '@/store/observations'
import {useUsersStore} from '@/store/users'
import {onSnapshot} from 'firebase/firestore'

vi.mock('virtual:pwa-register/vue', () => ({useRegisterSW: vi.fn()}))
vi.mock('@/router', () => ({default: {currentRoute: {value: {name: 'mes-observations'}}}}))
vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('firebase/firestore', () => ({
  collection: (_, name) => name,
  where: (_, op, uid) => uid,
  query: (name, uid) => ({name, uid}),
  onSnapshot: vi.fn()
}))

it('demande la mise à jour de la PWA après validation du bandeau', () => {
  const needRefresh = ref(true)
  const updateServiceWorker = vi.fn()
  useRegisterSW.mockReturnValueOnce({needRefresh, updateServiceWorker})
  const app = createApp({}).provide(ssrContextKey, {})
  const banner = app.runWithContext(() => ReloadPWa.setup({}, {expose: vi.fn()}))
  expect(updateServiceWorker).not.toHaveBeenCalled()
  banner.updateAndClose()
  expect(updateServiceWorker).toHaveBeenCalledOnce()
  expect(needRefresh.value).toBe(false)
})

it('relit une sortie historique sans GPS ni identifiants individuels', () => {
  setActivePinia(createPinia())
  useUsersStore().currentUser = {uid: 'alice'}
  onSnapshot.mockImplementation((query, next) => {
    expect(query).toEqual({name: 'observations', uid: 'alice'})
    next({docs: [{id: 'archive', data: () => ({
      user: 'alice', startDate: '2021-05-01T10:00', endDate: '2021-05-01T11:00',
      type: 2, location: 'Bois', observedBirds: [{id: 0}, {id: 0}, {id: -1}]
    })}]})
    return vi.fn()
  })
  const store = useObservationsStore()
  expect(store.endedObservations).toHaveLength(1)
  const [trip] = store.endedObservations
  expect(trip.id).toBe('archive')
  expect(store.getBirdsFromObservation(trip)).toEqual(expect.arrayContaining([{id: 0, count: 2}, {id: -1, count: 1}]))
})
