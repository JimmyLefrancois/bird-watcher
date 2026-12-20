import {defineStore} from 'pinia'
import {computed, ref, shallowReactive, watch} from 'vue'
import {doc, getDocFromCache, onSnapshot, setDoc, updateDoc} from 'firebase/firestore'
import isEqual from 'lodash/isEqual'
import {db} from '@/conf/firebase'
import {useUsersStore} from '@/store/users'

// Firestore conserve et transmet les écritures. Cette copie sert uniquement
// à récupérer la saisie si Firestore annule une écriture refusée.
export const useObservationSync = defineStore('observationSync', () => {
  const users = useUsersStore()
  const owner = computed(() => users.currentUser?.uid)
  const copies = shallowReactive(new Map())
  const confirmed = ref(false)
  const listeners = new Map()

  function stop(id) {
    listeners.get(id)?.()
    listeners.delete(id)
  }

  function fail(copy) {
    if (copies.get(copy.id) !== copy) return
    stop(copy.id)
    copies.set(copy.id, {...copy, failed: true})
  }

  function monitor(target, copy) {
    if (copies.get(copy.id) !== copy) return
    listeners.set(copy.id, onSnapshot(target, {includeMetadataChanges: true}, snapshot => {
      if (copies.get(copy.id) !== copy) return
      if (snapshot.metadata.hasPendingWrites || snapshot.metadata.fromCache) return
      const remote = snapshot.data()
      if (remote?.user !== copy.data.user || !copy.fields.every(key => isEqual(remote[key], copy.data[key]))) {
        fail(copy)
        return
      }
      stop(copy.id)
      // Un autre onglet peut déjà avoir enregistré une version plus récente.
      if (localStorage.getItem(copy.key) === JSON.stringify(copy)) localStorage.removeItem(copy.key)
      copies.delete(copy.id)
      confirmed.value = true
    }, () => fail(copy)))
  }

  const prefix = uid => 'bird-watcher:pending:' + encodeURIComponent(uid) + ':'
  watch(owner, (uid, previousUid, onCleanup) => {
    onCleanup(() => {
      listeners.forEach(unsubscribe => unsubscribe())
      listeners.clear()
      copies.clear()
    })
    confirmed.value = false
    if (!uid) return
    let keys
    try {
      keys = Object.keys(localStorage)
    } catch {
      // Un navigateur peut bloquer le stockage. La saisie en ligne reste possible.
      return
    }
    for (const key of keys) {
      if (!key.startsWith(prefix(uid))) continue
      let copy
      try {
        copy = JSON.parse(localStorage.getItem(key))
      } catch {
        continue
      }
      if (copy?.data?.user !== uid || key !== prefix(uid) + copy.id ||
          !Array.isArray(copy.fields) || copy.key !== key || !copy.id || copy.id.includes('/')) continue
      copies.set(copy.id, copy)
      monitor(doc(db, 'observations', copy.id), copy)
    }
  }, {immediate: true, flush: 'sync'})

  function pending(id) {
    return (typeof navigator !== 'undefined' && navigator.onLine === false) || copies.has(id)
  }

  async function save(target, changes, create = false) {
    const uid = owner.value
    const id = target.id
    // Les formulaires modifient les tableaux sur place.
    const patch = JSON.parse(JSON.stringify(changes))
    let previous = copies.get(id)
    let data = previous?.data
    if (!create && !previous) {
      const cached = await getDocFromCache(target)
      previous = copies.get(id)
      data = previous?.data ?? cached.data()
    }
    if (!uid || owner.value !== uid || (create ? patch : data)?.user !== uid) {
      throw new Error('Sortie indisponible pour ce compte')
    }
    const copy = {
      key: prefix(uid) + id,
      id,
      data: {...data, ...patch},
      fields: [...new Set([...(previous?.fields ?? []), ...Object.keys(patch)])]
    }
    // Si le stockage est saturé, empêcher la clôture avant toute écriture.
    localStorage.setItem(copy.key, JSON.stringify(copy))
    stop(id)
    copies.set(id, copy)
    confirmed.value = false
    try {
      const write = create ? setDoc(target, patch) : updateDoc(target, patch)
      write.catch(() => fail(copy))
      // La lecture est placée après l'écriture dans la file locale du SDK.
      // La promesse d'écriture, elle, peut rester en attente pendant des heures.
      const cached = await getDocFromCache(target)
      if (!cached.exists() || copies.get(id)?.failed) throw new Error('Écriture locale refusée')
      monitor(target, copy)
    } catch (error) {
      fail(copy)
      throw error
    }
  }

  return {copies, confirmed, pending, save}
})
