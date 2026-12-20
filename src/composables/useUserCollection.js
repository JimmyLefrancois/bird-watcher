import { computed, effectScope, ref, watch } from 'vue'
import { collection, query, where } from 'firebase/firestore'
import { useFirestore } from '@vueuse/firebase/useFirestore'
import { db } from '@/conf/firebase'

// Chaque session possède ses propres abonnements, y compris si l’UID change
// directement sans passer par une déconnexion.
export function watchAccount(uid, setup) {
  watch(uid, (owner, previous, onCleanup) => {
    const scope = effectScope()
    onCleanup(() => scope.stop())
    scope.run(() => setup(owner, scope))
  }, { immediate: true, flush: 'sync' })
}

export function useUserCollection(uid, name) {
  const items = ref(null)
  const failed = ref(false)

  const attempt = ref(0)
  function retry() {
    attempt.value++
  }
  watchAccount(() => [uid.value, attempt.value], ([owner], scope) => {
    items.value = null
    failed.value = false
    if (!owner) return

    const source = computed(() => query(collection(db, name), where('user', '==', owner)))
    const rows = useFirestore(source, null, {
      errorHandler() {
        if (!scope.active) return
        items.value = null
        failed.value = true
      }
    })
    watch(rows, value => {
      items.value = value?.filter(item => item.user === owner) ?? null
    }, { immediate: true, flush: 'sync' })
  })

  return { items, failed, retry }
}
