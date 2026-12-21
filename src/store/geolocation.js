import {defineStore} from 'pinia'
import {ref} from 'vue'
// Grille de 100 m environ. La longitude utilise la latitude déjà arrondie.
export function approximatePosition(latitude, longitude) {
  const bands = Math.round(90 * 111320 / 100)
  const lat = Math.round(latitude * bands / 90) * 90 / bands
  const cells = Math.round(360 * 111320 * Math.cos(lat * Math.PI / 180) / 100)
  const lon = cells ? Math.round((longitude + 180) * cells / 360) * 360 / cells - 180 : 0
  return {latitude: lat, longitude: lon}
}

export const useGeolocationStore = defineStore('geolocation', () => {
  const status = ref('off')
  const coordinates = ref(null)
  const isUsingGeolocation = ref(false)
  const precision = ref(null)
  // L'identifiant fourni par le navigateur ne vaut que pour cette page.
  let watchId = null
  let generation = 0

  function clearPosition(reason = 'off') {
    status.value = reason
    generation++
    if (watchId !== null) navigator.geolocation.clearWatch(watchId)
    precision.value = null
    watchId = null
    coordinates.value = null
    isUsingGeolocation.value = false
  }

  function stopWatching() {
    clearPosition()
  }

  function watchPosition(mode) {
    if (!['approximate', 'precise'].includes(mode)) return
    if (isUsingGeolocation.value) return
    if (!navigator.geolocation) return clearPosition('unavailable')
    status.value = 'waiting'
    precision.value = mode
    const current = ++generation
    isUsingGeolocation.value = true
    try {
      watchId = navigator.geolocation.watchPosition(({coords}) => {
        if (current !== generation) return
        const valid = Number.isFinite(coords?.latitude) && Math.abs(coords.latitude) <= 90 &&
          Number.isFinite(coords.longitude) && Math.abs(coords.longitude) <= 180
        coordinates.value = valid
          ? mode === 'approximate' ? approximatePosition(coords.latitude, coords.longitude)
            : {latitude: coords.latitude, longitude: coords.longitude}
          : null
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

  return {status, watchPosition, coordinates, stopWatching, isUsingGeolocation, precision}
})
