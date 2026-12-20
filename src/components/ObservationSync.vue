<template>
  <details
    v-if="copies.length"
    class="sync"
    :class="{ 'sync--warning': hasError }"
  >
    <summary>
      <v-icon
        :icon="hasError ? 'mdi-cloud-alert-outline' : 'mdi-cloud-clock-outline'"
        size="20"
      />
      <span role="status">{{ status }}</span>
      <v-icon
        class="chevron"
        icon="mdi-chevron-down"
        size="18"
      />
    </summary>
    <div
      v-for="copy in copies"
      :key="copy.key"
      class="entry"
    >
      <strong>{{ title(copy) }}</strong>
      <p v-if="copy.failed">
        {{ errors[copy.reason] }} La copie reste sur cet appareil.
      </p>
      <p v-else>
        {{ online ? 'Confirmation du serveur en attente.' : 'Envoi automatique au retour du réseau.' }}
      </p>
      <div class="actions">
        <button
          v-if="copy.failed"
          type="button"
          @click="sync.recheck(copy)"
        >
          <v-icon
            icon="mdi-refresh"
            size="18"
          />
          Revérifier
        </button>
        <button
          type="button"
          @click="download(copy)"
        >
          <v-icon
            icon="mdi-download-outline"
            size="18"
          />
          Exporter la copie
        </button>
      </div>
    </div>
  </details>
  <div
    v-else-if="sync.confirmed"
    class="sync done"
    role="status"
  >
    <v-icon
      icon="mdi-cloud-check-outline"
      size="20"
    />
    Synchronisation terminée
  </div>
  <slot v-else />
</template>

<script setup>
import {computed, watch} from 'vue'
import {useOnline} from '@vueuse/core'
import {useObservationSync} from '@/store/observationSync'

const sync = useObservationSync()
const online = useOnline()
const copies = computed(() => Array.from(sync.copies.values()))
const hasError = computed(() => copies.value.some(copy => copy.failed))
const status = computed(() => {
  if (hasError.value) return 'Synchronisation à vérifier'
  return online.value ? 'Synchronisation en cours' : 'Enregistré sur cet appareil'
})
const errors = {
  different: 'La version en ligne diffère.',
  missing: 'Document introuvable en ligne.',
  denied: 'Enregistrement refusé par le serveur.',
  read: 'Impossible de vérifier la version en ligne.',
  write: 'Envoi non confirmé.'
}

watch(() => sync.confirmed, (done, _, onCleanup) => {
  if (!done) return
  const timer = setTimeout(() => { sync.confirmed = false }, 3500)
  onCleanup(() => clearTimeout(timer))
}, {immediate: true})

const date = new Intl.DateTimeFormat('fr-FR', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})
function title(copy) {
  if (copy.collection === 'places') return 'Lieu · ' + copy.data.name
  const count = copy.data.observedBirds?.length ?? 0
  const start = new Date(copy.data.startDate)
  const when = Number.isNaN(start.getTime()) ? '' : ' du ' + date.format(start)
  return 'Sortie' + when + ' · ' + (count ? count + (count === 1 ? ' oiseau' : ' oiseaux') : 'aucun oiseau')
}

function download(copy) {
  const file = new Blob([JSON.stringify({...copy.data, id: copy.id}, null, 2)], {type: 'application/json'})
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = (copy.collection === 'places' ? 'lieu-' : 'sortie-') + copy.id + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
</script>

<style scoped>
.sync {
  margin: 8px 0;
  color: #485329;
  background: #f5f7ed;
  border: 1px solid #dce2c8;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.4;
}
.sync--warning {
  color: #774409;
  background: #fff8eb;
  border-color: #efdab9;
}
summary, .done {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 44px;
  padding: 6px 12px;
  font-weight: 500;
  cursor: pointer;
  list-style: none;
  border-radius: inherit;
}
summary::-webkit-details-marker { display: none; }
.done { cursor: auto; }
.chevron { margin-left: auto; }
details[open] .chevron { transform: rotate(180deg); }
.entry {
  padding: 12px 0 2px;
  margin: 0 12px;
  border-top: 1px solid rgb(0 0 0 / 10%);
  overflow-wrap: anywhere;
}
.entry p { margin-top: 4px; color: #45483c; }
.actions { display: flex; flex-wrap: wrap; column-gap: 16px; }
.actions button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 44px;
  font-weight: 600;
  color: inherit;
}
</style>
