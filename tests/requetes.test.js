import {beforeEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {updateDoc} from 'firebase/firestore'
import {
  endObservationRequest, updateBirdsListFromCurrentObservationRequest
} from '@/conf/requests/observations'

vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('firebase/firestore', () => ({updateDoc: vi.fn()}))

beforeEach(() => {
  setActivePinia(createPinia())
  vi.resetAllMocks()
})

it('écrit seulement les individus sur la référence choisie, avec ou sans GPS', async () => {
  const target = {id: 'sortie-B'}
  const observedBirds = [
    {id: 0, customId: 'un'},
    {id: 0, customId: 'deux', latitude: 0, longitude: -1}
  ]
  await updateBirdsListFromCurrentObservationRequest(target, {observedBirds, commentaire: 'En cours'})
  expect(updateDoc).toHaveBeenCalledExactlyOnceWith(target, {observedBirds})
})

it('transmet au store un refus Firebase pendant la clôture', async () => {
  const denied = new Error('permission-denied')
  updateDoc.mockRejectedValueOnce(denied)
  await expect(endObservationRequest({id: 'sortie-A'}, '2025-03-01T10:00')).rejects.toBe(denied)
})
