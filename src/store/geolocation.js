import {defineStore} from 'pinia'
import {ref} from 'vue'
import {useStorage} from '@vueuse/core'

export const useGeolocationStore = defineStore('geolocation', () => {
  const coordinates = ref(null)
  const isUsingGeolocation = ref(false)
  const disabled = useStorage('geolocationDisabled', false)
  // L'identifiant fourni par le navigateur ne vaut que pour cette page.
  let watchId = null
  let generation = 0

  function clearPosition() {
    generation++
    if (watchId !== null) navigator.geolocation.clearWatch(watchId)
    watchId = null
    coordinates.value = null
    isUsingGeolocation.value = false
  }

  function stopWatching() {
    disabled.value = true
    clearPosition()
  }

  function watchPosition() {
    if (isUsingGeolocation.value || !navigator.geolocation) return
    disabled.value = false
    const current = ++generation
    isUsingGeolocation.value = true
    try {
      watchId = navigator.geolocation.watchPosition(({coords}) => {
        if (current === generation) coordinates.value = coords
      }, error => {
        if (current !== generation) return
        coordinates.value = null
        // Une indisponibilité temporaire peut être suivie d'une nouvelle position.
        if (error.code === 1) clearPosition()
      })
    } catch {
      clearPosition()
    }
  }

  async function resumeIfGranted() {
    if (!navigator.permissions?.query || disabled.value) return
    try {
      const permission = await navigator.permissions.query({name: 'geolocation'})
      if (permission.state === 'granted' && generation === 0) watchPosition()
    } catch {
      // Certains navigateurs ne permettent que l'activation manuelle.
    }
  }

  resumeIfGranted()
  return {watchPosition, coordinates, stopWatching, isUsingGeolocation}
})
