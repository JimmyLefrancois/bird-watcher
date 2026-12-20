import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, ssrContextKey } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { createUserWithEmailAndPassword, linkWithCredential } from 'firebase/auth'
import { auth } from '@/conf/firebase'
import { useObservationsStore } from '@/store/observations'
import { useUsersStore } from '@/store/users'
import { useSnackbarStore } from '@/store/snackbar'
import RegisterView from '@/views/Auth/RegisterView.vue'
import router from '@/router'

vi.mock('@/router', () => ({ default: { currentRoute: { value: { name: 'creer-mon-compte' } }, push: vi.fn() } }))
vi.mock('@/conf/firebase', () => ({ db: {}, auth: { currentUser: null } }))
vi.mock('firebase/firestore', () => ({
  collection: (db, name) => name,
  where: (field, operator, value) => ({ field, value }),
  query: (collection, filter) => ({ collection, filter })
}))
vi.mock('@vueuse/firebase/useFirestore', () => ({
  useFirestore: source => computed(() => {
    const query = source.value
    if (query?.collection !== 'observations') return null
    const sorties = [{ id: 'A', user: 'invite' }, { id: 'B', user: 'autre' }]
    return sorties.filter(sortie => sortie[query.filter.field] === query.filter.value)
  })
}))
vi.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: vi.fn(),
  EmailAuthProvider: { credential: (email, password) => ({ email, password }) },
  linkWithCredential: vi.fn()
}))

function setupForm() {
  const app = createApp({}).provide(ssrContextKey, {})
  const form = app.runWithContext(() => RegisterView.setup({}, { expose: vi.fn() }))
  form.user.value.email = 'test@example.com'
  form.user.value.password = 'mot-de-passe-de-test'
  return form
}

describe('Création de compte', () => {
  let users, snackbar

  beforeEach(() => {
    vi.resetAllMocks()
    setActivePinia(createPinia())
    users = useUsersStore()
    snackbar = useSnackbarStore()
    auth.currentUser = { uid: 'invite', isAnonymous: true }
    users.currentUser = auth.currentUser
    users.userKey = 'invitetrue'
  })

  it('conserve la session invitée et la saisie après un refus, puis permet une nouvelle tentative', async () => {
    const form = setupForm()
    const observations = useObservationsStore()
    const sorties = [{ id: 'A', user: 'invite' }]
    expect(observations.observationsList).toEqual(sorties)
    const saisie = { ...form.user.value }
    linkWithCredential.mockRejectedValueOnce({ code: 'auth/email-already-in-use' })
    await form.registerUser()
    expect(linkWithCredential).toHaveBeenCalledOnce()
    expect(createUserWithEmailAndPassword).not.toHaveBeenCalled()
    expect(users.currentUser).toEqual({ uid: 'invite', isAnonymous: true })
    expect(users.userKey).toBe('invitetrue')
    expect(observations.observationsList).toEqual(sorties)
    expect(form.user.value).toEqual(saisie)
    expect(form.userLoader.value).toBe(false)
    expect(snackbar.type).toBe('error')
    expect(snackbar.text).toContain('autre adresse')
    expect(router.push).not.toHaveBeenCalled()

    form.user.value.email = 'autre@example.com'
    linkWithCredential.mockImplementationOnce(async guest => {
      guest.isAnonymous = false
      return { user: guest }
    })
    await Promise.all([form.registerUser(), form.registerUser()])
    expect(linkWithCredential).toHaveBeenCalledTimes(2)
    expect(users.currentUser).toEqual({ uid: 'invite', isAnonymous: false })
    expect(users.userKey).toBe('invitefalse')
    expect(observations.observationsList).toEqual(sorties)
    expect(snackbar.type).toBe('success')
    expect(router.push).toHaveBeenCalledExactlyOnceWith({ name: 'accueil' })
  })

  it.each([
    { uid: 'autre', isAnonymous: false },
    { uid: 'invite', isAnonymous: true }
  ])('refuse de confirmer une liaison incohérente (%o)', async user => {
    linkWithCredential.mockResolvedValueOnce({ user })
    await setupForm().registerUser()
    expect(snackbar.type).toBe('error')
    expect(router.push).not.toHaveBeenCalled()
    expect(users.currentUser.uid).toBe('invite')
  })

  it('bloque la liaison si la session a changé avant la validation', async () => {
    auth.currentUser = { uid: 'autre', isAnonymous: true }
    await setupForm().registerUser()
    expect(linkWithCredential).not.toHaveBeenCalled()
    expect(createUserWithEmailAndPassword).not.toHaveBeenCalled()
    expect(snackbar.type).toBe('error')
    expect(router.push).not.toHaveBeenCalled()
  })

  it('ne remplace pas une nouvelle session quand la liaison se termine', async () => {
    linkWithCredential.mockImplementationOnce(async () => {
      auth.currentUser = { uid: 'autre', isAnonymous: false }
      users.currentUser = auth.currentUser
      return { user: { uid: 'invite', isAnonymous: false } }
    })
    await setupForm().registerUser()
    expect(users.currentUser.uid).toBe('autre')
    expect(snackbar.type).toBe('error')
    expect(router.push).not.toHaveBeenCalled()
  })

  it('ne confirme pas une inscription classique refusée', async () => {
    auth.currentUser = users.currentUser = null
    createUserWithEmailAndPassword.mockRejectedValueOnce({ code: 'auth/network-request-failed' })
    const form = setupForm()
    await form.registerUser()
    expect(createUserWithEmailAndPassword).toHaveBeenCalledOnce()
    expect(linkWithCredential).not.toHaveBeenCalled()
    expect(router.push).not.toHaveBeenCalled()
    expect(snackbar.type).toBe('error')
    expect(form.userLoader.value).toBe(false)
  })

  it('confirme une création classique réussie', async () => {
    auth.currentUser = users.currentUser = null
    const user = { uid: 'nouveau', isAnonymous: false }
    createUserWithEmailAndPassword.mockResolvedValueOnce({ user })
    await setupForm().registerUser()
    expect(users.currentUser).toEqual(user)
    expect(snackbar.type).toBe('success')
    expect(router.push).toHaveBeenCalledExactlyOnceWith({ name: 'accueil' })
  })

  it.each([[12, true], [13, false]])('valide la limite de %i caractères', (length, invalid) => {
    const form = setupForm()
    form.user.value.password = 'a'.repeat(length)
    expect(form.v$.value.password.$invalid).toBe(invalid)
  })
})
