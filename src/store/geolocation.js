import {defineStore} from 'pinia'
import {ref} from 'vue'
import {useStorage} from '@vueuse/core'

export const useGeolocationStore = defineStore('geolocation', () => {
  const status = ref('off')
  const coordinates = ref(null)
  const isUsingGeolocation = ref(false)
  const disabled = useStorage('geolocationDisabled', false)
  // L'identifiant fourni par le navigateur ne vaut que pour cette page.
  let watchId = null
  let generation = 0

  function clearPosition(reason = 'off') {
    status.value = reason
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
    if (isUsingGeolocation.value) return
    if (!navigator.geolocation) return clearPosition('unavailable')
    status.value = 'waiting'
    disabled.value = false
    const current = ++generation
    isUsingGeolocation.value = true
    try {
      watchId = navigator.geolocation.watchPosition(({coords}) => {
        if (current !== generation) return
        const valid = Number.isFinite(coords?.latitude) && Math.abs(coords.latitude) <= 90 &&
          Number.isFinite(coords.longitude) && Math.abs(coords.longitude) <= 180
        coordinates.value = valid ? coords : null
        status.value = valid ? 'ready' : 'unavailable'
      }, error => {
        if (current !== generation) return
        coordinates.value = null
        // Une indisponibilité temporaire peut être suivie d'une nouvelle position.
        if (error.code === 1) clearPosition('denied')
        else status.value = error.code === 3 ? 'timeout' : 'unavailable'
      }, {timeout: 15000})
    } catch {
      clearPosition('unavailable')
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
  return {status, watchPosition, coordinates, stopWatching, isUsingGeolocation}
})
