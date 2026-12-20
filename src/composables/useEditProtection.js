import {computed, ref, watch} from 'vue'
import {useEventListener, useOnline} from '@vueuse/core'
import cloneDeep from 'lodash/cloneDeep'
import isEqual from 'lodash/isEqual'

export function useEditProtection(observation, save) {
  const initial = cloneDeep(observation.value)
  const pending = ref(false)
  const saved = ref(false)
  const error = ref('')
  const online = useOnline()
  const dirty = computed(() => !!observation.value && !saved.value && !isEqual(initial, observation.value))
  const status = computed(() => {
    if (pending.value) return online.value
      ? 'Confirmation du serveur en attente…'
      : 'Connexion interrompue. Envoi en attente du réseau.'
    if (!online.value) return 'Hors ligne. Gardez cette page ouverte et réessayez une fois connecté.'
    if (error.value) return error.value
    return dirty.value ? 'Modifications non enregistrées' : ''
  })

  function canLeave() {
    if (!dirty.value) return true
    return window.confirm(pending.value
      ? 'Le serveur n’a pas encore confirmé la modification. Quitter sans attendre la réponse ?'
      : 'Abandonner les modifications non enregistrées ? Annulez pour rester sur cette page.')
  }

  watch(dirty, (changed, _, onCleanup) => {
    if (!changed) return
    const stop = useEventListener('beforeunload', event => {
      event.preventDefault()
      event.returnValue = true
    })
    onCleanup(stop)
  }, {flush: 'sync'})

  async function submit() {
    if (pending.value || saved.value || !online.value || navigator.onLine === false) return false
    pending.value = true
    error.value = ''
    try {
      await save()
      saved.value = true
      return true
    } catch {
      error.value = 'Enregistrement impossible. Vos modifications restent ici. Vérifiez la connexion et réessayez.'
      return false
    } finally {
      pending.value = false
    }
  }

  return {dirty, pending, status, online, submit, canLeave}
}
