import {defineStore} from 'pinia'
import {computed, ref, shallowReactive, watch} from 'vue'
import {doc, getDocFromCache, onSnapshot, setDoc, updateDoc, waitForPendingWrites} from 'firebase/firestore'
import isEqual from 'lodash/isEqual'
import {db} from '@/conf/firebase'
import {useUsersStore} from '@/store/users'

// Garder les clés historiques des sorties, y compris les copies déjà en attente.
const prefix = uid => 'bird-watcher:pending:' + encodeURIComponent(uid) + ':'
const index = copy => copy.collection === 'places' ? 'places/' + copy.id : copy.id

export const useObservationSync = defineStore('observationSync', () => {
  const users = useUsersStore()
  const owner = computed(() => users.currentUser?.uid)
  const copies = shallowReactive(new Map())
  const confirmed = ref(false)
  const listeners = new Map()

  function stop(key) {
    listeners.get(key)?.()
    listeners.delete(key)
  }

  function fail(copy, reason) {
    const key = index(copy)
    if (copies.get(key) !== copy) return
    stop(key)
    copies.set(key, {...copy, failed: true, reason})
  }

  function monitor(target, copy) {
    const key = index(copy)
    if (copies.get(key) !== copy) return
    listeners.set(key, onSnapshot(target, {includeMetadataChanges: true}, snapshot => {
      if (copies.get(key) !== copy) return
      if (snapshot.metadata.hasPendingWrites || snapshot.metadata.fromCache) return
      const remote = snapshot.data()
      if (remote?.user !== copy.data.user || !copy.fields.every(field => isEqual(remote[field], copy.data[field]))) {
        fail(copy, remote ? 'different' : 'missing')
        return
      }
      stop(key)
      // Un autre onglet peut déjà avoir enregistré une version plus récente.
      if (localStorage.getItem(copy.key) === JSON.stringify(copy)) localStorage.removeItem(copy.key)
      copies.delete(key)
      confirmed.value = copies.size === 0
    }, () => fail(copy, 'read')))
  }

  // Au retour du réseau, lire un document avant sa création côté serveur
  // peut déclencher un refus, même si toutes ses écritures aboutissent.
  async function verify(target, copy, writes) {
    try {
      await writes
      monitor(target, copy)
    } catch (error) {
      fail(copy, error.code === 'permission-denied' ? 'denied' : 'write')
    }
  }

  function resume(copy) {
    const target = doc(db, copy.collection ?? 'observations', copy.id)
    copies.set(index(copy), copy)
    // Après redémarrage, la file persistante du SDK est la seule à rejouer les écritures.
    verify(target, copy, waitForPendingWrites(db))
  }

  function recheck(copy) {
    if (!copy.failed || copies.get(index(copy)) !== copy) return
    const saved = {...copy}
    delete saved.failed
    delete saved.reason
    resume(saved)
  }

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
      if (copy?.data?.user !== uid || !Array.isArray(copy.fields) || copy.key !== key ||
          typeof copy.id !== 'string' || !copy.id || copy.id.includes('/') ||
          !['observations', 'places'].includes(copy.collection ?? 'observations') ||
          key !== prefix(uid) + index(copy)) continue
      resume(copy)
    }
  }, {immediate: true, flush: 'sync'})

  function pending(id) {
    return (typeof navigator !== 'undefined' && navigator.onLine === false) || copies.has(id)
  }

  async function save(target, changes, create = false) {
    const uid = owner.value
    const id = target.id
    const collection = target.parent?.id ?? 'observations'
    const key = index({id, collection})
    const patch = JSON.parse(JSON.stringify(changes))
    let previous = copies.get(key)
    let data = previous?.data
    if (!create && !previous) {
      const cached = await getDocFromCache(target)
      previous = copies.get(key)
      data = previous?.data ?? cached.data()
    }
    if (!uid || owner.value !== uid || (create ? patch : data)?.user !== uid) {
      throw new Error('Données indisponibles pour ce compte')
    }
    const copy = {
      key: prefix(uid) + key,
      collection, id,
      data: {...data, ...patch},
      fields: [...new Set([...(previous?.fields ?? []), ...Object.keys(patch)])]
    }
    localStorage.setItem(copy.key, JSON.stringify(copy))
    stop(key)
    copies.set(key, copy)
    confirmed.value = false
    try {
      const write = create ? setDoc(target, patch) : updateDoc(target, patch)
      verify(target, copy, write)
      // La saisie peut continuer dès la lecture locale, même sans réseau.
      const cached = await getDocFromCache(target)
      if (!cached.exists() || copies.get(key)?.failed) throw new Error('Écriture locale refusée')
    } catch (error) {
      fail(copy, 'write')
      throw error
    }
  }

  return {copies, confirmed, pending, save, recheck}
})
