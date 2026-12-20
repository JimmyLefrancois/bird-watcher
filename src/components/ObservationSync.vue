<template>
  <v-alert
    v-for="copy in sync.copies.values()"
    :key="copy.id"
    class="mb-3"
    :type="copy.failed ? 'error' : 'info'"
    role="status"
  >
    Sortie du {{ copy.data.startDate.replace('T', ' à ') }}
    ({{ copy.data.observedBirds.length }} oiseaux).
    <template v-if="copy.failed">
      Synchronisation impossible ou version différente sur le serveur.
      Votre copie reste sur cet appareil.
    </template>
    <template v-else>
      Enregistrée sur cet appareil. Synchronisation en attente.
    </template>
    <v-btn
      variant="text"
      @click="download(copy)"
    >
      Exporter la copie
    </v-btn>
  </v-alert>
  <v-alert
    v-if="sync.confirmed && !sync.copies.size"
    class="mb-3"
    type="success"
    closable
    role="status"
    @click:close="sync.confirmed = false"
  >
    Synchronisation des sorties confirmée par le serveur.
  </v-alert>
</template>

<script setup>
import {useObservationSync} from '@/store/observationSync'

const sync = useObservationSync()

function download(copy) {
  const file = new Blob([JSON.stringify({...copy.data, id: copy.id}, null, 2)], {type: 'application/json'})
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'sortie-' + copy.id + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
</script>
