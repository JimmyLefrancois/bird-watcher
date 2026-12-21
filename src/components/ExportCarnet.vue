<template>
  <v-card
    class="mt-4 pa-4"
    rounded="lg"
  >
    <details>
      <summary class="text-h6">
        Exporter mon carnet
      </summary>
      <p>En ligne, le carnet est relu sur le serveur. Hors connexion, la copie disponible peut être incomplète. Les notes et noms de lieux restent visibles.</p>
      <v-checkbox
        v-model="gps"
        :disabled="busy"
        label="Inclure les coordonnées GPS"
        hide-details
      />
      <div class="d-flex flex-wrap ga-2">
        <v-btn
          v-for="format in ['CSV','JSON','Imprimer / PDF']"
          :key="format"
          :disabled="busy || !uid"
          variant="outlined"
          @click="save(format)"
        >
          {{ format }}
        </v-btn>
      </div>
      <p role="status">
        {{ status }}
      </p>
    </details>
  </v-card>
  <Teleport to="body">
    <pre
      v-if="paper"
      id="carnet-papier"
    >{{ paper }}</pre>
  </Teleport>
</template>

<script setup>
import {computed, nextTick, ref, watch, onUnmounted} from 'vue'
import {collection, query, where, getDocsFromServer} from 'firebase/firestore'
import {db} from '@/conf/firebase'
import {useUsersStore} from '@/store/users'
import {useObservationsStore} from '@/store/observations'
import {useObservationsPlacesStore} from '@/store/places'
import {useObservationSync} from '@/store/observationSync'
import {carnet,csv,printable} from '@/helpers/exportCarnet'

const users = useUsersStore()
const observations = useObservationsStore()
const places = useObservationsPlacesStore()
const sync = useObservationSync()
const uid = computed(()=>users.currentUser?.uid)
const gps = ref(false)
const busy = ref(false)
const status = ref('')
const paper = ref('')
let session = 0
function reset() {
  session++
  gps.value = busy.value = false
  status.value = paper.value = ''
}
watch(uid, reset, {flush:'sync'})
onUnmounted(reset)

async function save(format) {
  const token = session
  const owner = uid.value
  const includeGPS = gps.value
  busy.value = true
  status.value = 'Préparation du carnet…'
  try {
    let sources
    if (navigator.onLine) {
      try {
        const [places, observations] = await Promise.all(['places','observations'].map(async name => {
          const snapshot = await getDocsFromServer(query(collection(db,name),where('user','==',owner)))
          return snapshot.docs.map(d=>({...d.data(),id:d.id,source:d.metadata.hasPendingWrites?'locale':'serveur'}))
        }))
        sources = {places, observations, verified:true}
      } catch {
        // Les deux collections doivent provenir du même chemin de lecture.
      }
    }
    if (token !== session) return
    const book = carnet(owner, sources ?? {
      places:places.observationsPlacesList, observations:observations.observationsList
    }, Array.from(sync.copies.values()), includeGPS)
    status.value = book.incomplet ? 'Copie potentiellement incomplète. Vérifie la synchronisation et les versions locales.' : 'Carnet vérifié sur le serveur.'
    if (format === 'Imprimer / PDF') {
      paper.value = printable(book)
      await nextTick()
      if (token === session) window.print()
      return
    }
    const json = format === 'JSON'
    const file = new Blob([json ? JSON.stringify(book,null,2) : csv(book)],{type:json?'application/json':'text/csv;charset=utf-8'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = 'plumes-en-vue.' + format.toLowerCase()
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  } catch {
    status.value = 'Export impossible. Réessaie après la synchronisation.'
  } finally {
    if (token === session) {
      busy.value = false
      paper.value = ''
    }
  }
}
</script>

<style scoped>
summary { cursor:pointer; color:rgb(var(--v-theme-themeDarkGreenColor)); }
#carnet-papier { display:none; }
@media print {
  :global(body:has(#carnet-papier) > :not(#carnet-papier)) { display:none !important; }
  #carnet-papier { display:block; white-space:pre-wrap; overflow-wrap:anywhere; font:11pt/1.5 sans-serif; }
}
</style>
