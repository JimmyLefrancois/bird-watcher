import {beforeEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {useUsersStore} from '@/store/users'
import {auth} from '@/conf/firebase'
import {signOut} from 'firebase/auth'

vi.mock('@/conf/firebase', () => ({auth: {onAuthStateChanged: vi.fn()}}))
vi.mock('firebase/auth', () => ({signOut: vi.fn()}))

let users, change
beforeEach(() => {
  setActivePinia(createPinia())
  users = useUsersStore()
  users.fetchUser()
  change = auth.onAuthStateChanged.mock.lastCall[0]
  change({uid: 'invite', isAnonymous: true})
})

it('annule le départ par défaut et refuse les demandes simultanées', async () => {
  const exit = users.confirmGuestExit('Changer de compte')
  expect(users.guestExit.uid).toBe('invite')
  expect(await users.confirmGuestExit('Me déconnecter')).toBe(false)
  users.answerGuestExit()
  expect(await exit).toBe(false)
  expect(users.currentUser.uid).toBe('invite')
  expect(users.guestExit).toBeNull()
})

it('demande une nouvelle décision à chaque départ et accepte une confirmation explicite', async () => {
  const exit = users.confirmGuestExit('Me déconnecter')
  users.answerGuestExit(true)
  if (await exit) await users.logout()
  expect(signOut).toHaveBeenCalledOnce()
  change(null)
  expect(users.currentUser).toBeNull()
})

it('une réponse tardive ne s’applique jamais au compte suivant', async () => {
  const exit = users.confirmGuestExit('Me déconnecter')
  change({uid: 'autre', isAnonymous: false})
  users.answerGuestExit(true)
  expect(await exit).toBe(false)
  expect(users.guestExit).toBeNull()
  expect(await users.confirmGuestExit('Me déconnecter')).toBe(true)
})
