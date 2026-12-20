import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {useUsersStore} from '@/store/users'
import {useObservationSync} from '@/store/observationSync'
import {getDocFromCache, onSnapshot, setDoc, updateDoc, waitForPendingWrites} from 'firebase/firestore'
import {
  addObservationRequest, endObservationRequest, updateBirdsListFromCurrentObservationRequest
} from '@/conf/requests/observations'

vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  doc: (_, collection, id) => ({id: id ?? 'sortie'}),
  getDocFromCache: vi.fn(), onSnapshot: vi.fn(), setDoc: vi.fn(), updateDoc: vi.fn(), waitForPendingWrites: vi.fn()
}))

const draft = {user: 'alice', startDate: '2025-02-02T10:00', endDate: null, observedBirds: []}
const birds = [{id: 4, customId: 'individu'}]
const end = '2025-02-02T12:05'
const archived = {...draft, observedBirds: birds, endDate: end}
const snapshot = (data, metadata = {}) => ({metadata, data: () => data, exists: () => !!data})
let sync, users, listener, storage

beforeEach(() => {
  vi.resetAllMocks()
  storage = {}
  vi.stubGlobal('localStorage', Object.defineProperties(storage, {
    getItem: {value: key => storage[key]},
    setItem: {value: vi.fn((key, value) => { storage[key] = value })},
    removeItem: {value: key => { delete storage[key] }}
  }))
  vi.stubGlobal('navigator', {onLine: false})
  setActivePinia(createPinia())
  users = useUsersStore()
  users.currentUser = {uid: 'alice'}
  sync = useObservationSync()
  getDocFromCache.mockResolvedValue(snapshot(draft, {fromCache: true}))
  onSnapshot.mockImplementation((target, options, next, error) => {
    listener = {target, next, error, stop: vi.fn()}
    return listener.stop
  })
  setDoc.mockResolvedValue()
  updateDoc.mockResolvedValue()
  waitForPendingWrites.mockResolvedValue()
})
afterEach(() => {
  sync.$dispose()
  vi.unstubAllGlobals()
})

async function trip() {
  const target = await addObservationRequest(draft)
  await updateBirdsListFromCurrentObservationRequest(target, {observedBirds: birds})
  await endObservationRequest(target, end)
  return target
}

it('attend une confirmation serveur après rechargement sans renvoyer les écritures', async () => {
  const target = await trip()
  const previous = listener
  users.currentUser = null
  expect(previous.stop).toHaveBeenCalledOnce()
  users.currentUser = {uid: 'bob'}
  expect(sync.copies.size).toBe(0)
  previous.next(snapshot(archived))
  expect(Object.keys(storage)).toHaveLength(1)
  navigator.onLine = true
  users.currentUser = {uid: 'alice'}
  await Promise.resolve()
  expect(listener.target.id).toBe(target.id)
  expect(sync.copies.get(target.id).data).toEqual(archived)
  listener.next(snapshot(archived, {fromCache: true}))
  listener.next(snapshot(archived, {hasPendingWrites: true}))
  expect(sync.confirmed).toBe(false)
  expect(Object.keys(storage)).toHaveLength(1)
  listener.next(snapshot(archived, {fromCache: false, hasPendingWrites: false}))
  expect(sync.confirmed).toBe(true)
  expect(Object.keys(storage)).toHaveLength(0)
  expect(sync.copies.size).toBe(0)
  expect(setDoc).toHaveBeenCalledExactlyOnceWith(target, draft)
  expect(updateDoc).toHaveBeenCalledTimes(2)
  expect(updateDoc).toHaveBeenLastCalledWith(target, {endDate: end})
})

it.each(['refus', 'conflit', 'suppression'])('garde la dernière copie exportable en cas de %s', async reason => {
  const target = await trip()
  if (reason === 'refus') listener.error(new Error('permission-denied'))
  else listener.next(snapshot(reason === 'conflit' ? {...archived, observedBirds: []} : undefined))
  expect(sync.copies.get(target.id)).toMatchObject({failed: true, data: archived})
  expect(JSON.parse(Object.values(storage)[0]).data).toEqual(archived)
  expect(sync.confirmed).toBe(false)
})

it('ignore la confirmation périmée et conserve une écriture refusée après reconnexion', async () => {
  const target = await addObservationRequest(draft)
  const previous = listener
  navigator.onLine = true
  let reject
  updateDoc.mockReturnValueOnce(new Promise((_, fail) => { reject = fail }))
  await updateBirdsListFromCurrentObservationRequest(target, {observedBirds: birds})
  previous.next(snapshot(draft))
  expect(sync.confirmed).toBe(false)
  reject(new Error('permission-denied'))
  await Promise.resolve()
  expect(sync.copies.get(target.id).failed).toBe(true)
  expect(JSON.parse(Object.values(storage)[0]).data.observedBirds).toEqual(birds)
})

it('reprend une sortie commencée en ligne sans écraser un autre champ distant', async () => {
  const target = {id: 'autre'}
  await endObservationRequest(target, end)
  expect(sync.copies.get(target.id).data).toEqual({...draft, endDate: end})
  listener.next(snapshot({...archived, commentaire: 'Autre appareil'}))
  expect(sync.confirmed).toBe(true)
  expect(setDoc).not.toHaveBeenCalled()
  expect(updateDoc).toHaveBeenCalledExactlyOnceWith(target, {endDate: end})
})

it('interrompt la clôture si le stockage est saturé', async () => {
  const target = await addObservationRequest(draft)
  storage.setItem.mockImplementationOnce(() => { throw new Error('quota') })
  await expect(endObservationRequest(target, end)).rejects.toThrow('quota')
  expect(sync.copies.get(target.id).data.endDate).toBeNull()
  expect(updateDoc).not.toHaveBeenCalled()
})

it('annule une écriture si le compte change pendant la lecture du cache', async () => {
  const pending = endObservationRequest({id: 'autre'}, end)
  users.currentUser = {uid: 'bob'}
  await expect(pending).rejects.toThrow()
  expect(updateDoc).not.toHaveBeenCalled()
  expect(Object.keys(storage)).toHaveLength(0)
})

it('ne lit pas le document avant la confirmation de la dernière écriture', async () => {
  let accept
  setDoc.mockReturnValueOnce(new Promise(resolve => { accept = resolve }))
  const target = await addObservationRequest(draft)
  expect(onSnapshot).not.toHaveBeenCalled()
  accept()
  await Promise.resolve()
  expect(onSnapshot).toHaveBeenCalledOnce()
  listener.next(snapshot(draft))
  expect(sync.copies.has(target.id)).toBe(false)
})

it('attend la file persistante après redémarrage, même avec une ancienne copie', async () => {
  const target = await trip()
  users.currentUser = null
  const key = Object.keys(storage)[0]
  const old = JSON.parse(storage[key])
  delete old.collection
  storage[key] = JSON.stringify(old)
  let accept
  waitForPendingWrites.mockReturnValueOnce(new Promise(resolve => { accept = resolve }))
  onSnapshot.mockClear()
  users.currentUser = {uid: 'alice'}
  expect(onSnapshot).not.toHaveBeenCalled()
  accept()
  await Promise.resolve()
  listener.next(snapshot(archived))
  expect(sync.copies.has(target.id)).toBe(false)
  expect(Object.keys(storage)).toHaveLength(0)
})

it('revérifie une lecture refusée sans réécrire et sans perdre la copie', async () => {
  const target = await trip()
  listener.error({code: 'permission-denied'})
  const saved = sync.copies.get(target.id)
  expect(saved.reason).toBe('read')
  sync.recheck(saved)
  await Promise.resolve()
  listener.next(snapshot(archived))
  expect(sync.confirmed).toBe(true)
  expect(Object.keys(storage)).toHaveLength(0)
  expect(setDoc).toHaveBeenCalledTimes(1)
  expect(updateDoc).toHaveBeenCalledTimes(2)
})
