<template>
  <v-dialog
    v-model="open"
    fullscreen
    :transition="false"
    aria-label="Recherche d’oiseaux"
    @after-enter="focusInput"
  >
    <template #activator="{ props: activator }">
      <v-btn
        v-bind="activator"
        block
        height="48"
        color="themeDarkGreenColor"
        prepend-icon="mdi-magnify"
      >
        Ajouter une espèce
      </v-btn>
    </template>
    <div
      class="bird-search"
      :style="bounds"
    >
      <div class="search-head">
        <h2>Ajouter une espèce</h2>
        <v-btn
          aria-label="Fermer la recherche"
          icon="mdi-close"
          variant="text"
          @click="open = false"
        />
      </div>
      <input
        ref="field"
        v-model="query"
        type="search"
        class="search-input"
        placeholder="Chercher un oiseau"
        aria-label="Chercher un oiseau"
        autocomplete="off"
        autocorrect="off"
        :spellcheck="false"
        autofocus
        maxlength="80"
        @keydown.down.prevent="firstResult"
      >
      <p role="status">
        {{ results.length }} {{ results.length === 1 ? 'résultat' : 'résultats' }}
      </p>
      <v-virtual-scroll
        v-if="results.length"
        ref="list"
        :items="results"
        :item-height="56"
        class="matches"
      >
        <template #default="{ item }">
          <button
            type="button"
            class="result"
            @click="choose(item.value)"
          >
            {{ item.text }}
            <v-icon icon="mdi-plus" />
          </button>
        </template>
      </v-virtual-scroll>
      <div v-else>
        <p>Essaie un nom plus court.</p>
        <button
          class="result"
          type="button"
          @click="choose(-1)"
        >
          Oiseau non reconnu
        </button>
      </div>
    </div>
  </v-dialog>
</template>

<script setup>
import {computed, nextTick, ref, watch} from 'vue'
import {birdsList} from '@/conf/birds'
import {birdIndex, searchBirds} from '@/helpers/birdTable'

const emit = defineEmits(['select'])
const open = ref(false)
const field = ref(null)
const list = ref(null)
const query = ref('')
const bounds = ref({})
const index = computed(() => birdIndex(birdsList))
const results = computed(() => searchBirds(index.value, query.value))

function choose(id) {
  if (!open.value) return
  open.value = false
  emit('select', id)
}
function focusInput() {
  field.value?.focus({preventScroll: true})
}
function firstResult() {
  list.value?.$el.querySelector('button')?.focus()
}
watch(query, () => list.value?.scrollToIndex(0), {flush: 'post'})
watch(open, (shown, previous, cleanup) => {
  if (!shown) return
  query.value = ''
  nextTick(focusInput)
  // Sur mobile le clavier peut réduire uniquement la fenêtre visible.
  const viewport = window.visualViewport
  if (!viewport) return
  function resize() {
    bounds.value = {height: viewport.height + 'px', top: viewport.offsetTop + 'px'}
  }
  resize()
  viewport.addEventListener('resize', resize)
  viewport.addEventListener('scroll', resize)
  cleanup(() => {
    viewport.removeEventListener('resize', resize)
    viewport.removeEventListener('scroll', resize)
  })
})
</script>

<style scoped>
.bird-search {
  position: absolute;
  inset: 0 0 auto;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  background: #fcfcf7;
  padding: max(8px, env(safe-area-inset-top)) max(16px, (100% - 620px) / 2) env(safe-area-inset-bottom);
  color: #354621;
}
.search-head, .result { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.search-head h2 { font: bold 22px Georgia, serif; color: #59692f; }
.search-input { background: white; border: 1px solid #919f74; border-radius: 12px; padding: 12px; font-size: 17px; width: 100%; }
.search-input:focus { outline: 2px solid #687838; }
p { font-size: 14px; padding: 8px 0; }
.matches { flex: 1; min-height: 0; overscroll-behavior: contain; }
.result { width: 100%; min-height: 56px; padding: 8px 4px; border-top: 1px solid #dce1d7; text-align: left; font-weight: 600; }
.result:focus-visible, .result:active { background: #e8efd9; outline-offset: -2px; }
</style>
