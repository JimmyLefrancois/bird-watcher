import {expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createApp, ssrContextKey} from 'vue'
import {signInAnonymously, sendPasswordResetEmail} from 'firebase/auth'
import Login from '@/views/Auth/LoginView.vue'
import Reset from '@/views/Auth/ResetView.vue'
import router from '@/router'
import {useSnackbarStore} from '@/store/snackbar'

vi.mock('@/router', () => ({default: {push: vi.fn()}}))
vi.mock('@/conf/firebase', () => ({auth: {}}))
vi.mock('firebase/auth', () => ({signInAnonymously: vi.fn(), sendPasswordResetEmail: vi.fn()}))

it.each([[Login, signInAnonymously, 'loginAsAnonymousUser'], [Reset, sendPasswordResetEmail, 'reset']])(
  'attend Firebase, garde la saisie et accepte un nouvel essai ($2)', async (view, request, method) => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    const app = createApp({}).provide(ssrContextKey, {})
    const form = app.runWithContext(() => view.setup({}, {expose: vi.fn()}))
    form.user.value.email = 'test@example.org'
    request.mockRejectedValueOnce(new Error('offline'))
    await Promise.all([form[method](), form[method]()])
    expect(request).toHaveBeenCalledOnce()
    expect(useSnackbarStore().type).toBe('error')
    expect(router.push).not.toHaveBeenCalled()
    expect(form.user.value.email).toBe('test@example.org')
    expect(form.userLoader.value).toBe(false)
    if (view === Reset) expect(form.emailHasBeenSent.value).toBe(false)
    await form[method]()
    if (view === Reset) expect(form.emailHasBeenSent.value).toBe(true)
    else expect(router.push).toHaveBeenCalledOnce()
  })
