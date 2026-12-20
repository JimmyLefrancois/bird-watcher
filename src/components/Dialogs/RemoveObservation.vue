<template>
  <v-dialog
    max-width="420"
    aria-label="Supprimer la sortie"
  >
    <template #activator="{ props: activator }">
      <v-btn
        v-if="mode === 'full'"
        v-bind="activator"
        :disabled="observationLoader"
        color="error"
        size="small"
        prepend-icon="mdi-delete"
      >
        Supprimer
      </v-btn>
      <v-btn
        v-else
        v-bind="activator"
        aria-label="Supprimer la sortie"
        :disabled="observationLoader"
        :color="mode === 'active' ? 'error' : 'white'"
        :density="mode === 'active' ? 'default' : 'compact'"
        variant="text"
        icon="mdi-delete-outline"
      />
    </template>

    <template #default="{ isActive }">
      <v-card rounded="lg">
        <v-card-text>
          <h2 class="text-h6 mb-2">
            Supprimer la sortie ?
          </h2>
          <strong class="place">
            <LocationName
              :observation="observation"
              :display-icon="false"
            />
          </strong>
          <p>{{ when }} · {{ count }} {{ count > 1 ? 'oiseaux' : 'oiseau' }}</p>
          <p class="my-4">
            La sortie, les observations et les commentaires seront définitivement supprimés.
          </p>
          <v-btn
            block
            variant="outlined"
            color="themeDarkGreenColor"
            class="text-none mb-2"
            :disabled="observationLoader"
            @click="isActive.value = false"
          >
            {{ mode === 'active' ? 'Continuer le comptage' : 'Garder la sortie' }}
          </v-btn>
          <v-btn
            block
            class="text-none"
            :disabled="observationLoader"
            :loading="observationLoader"
            color="error"
            prepend-icon="mdi-delete-outline"
            @click="emit('removeObservation')"
          >
            Supprimer la sortie
          </v-btn>
        </v-card-text>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup>
import {computed} from 'vue'
import LocationName from '@/components/LocationName.vue'

const emit = defineEmits(['removeObservation'])
const props = defineProps({
  observation: {type: Object, required: true},
  observationLoader: Boolean,
  mode: {type: String, required: true}
})
const count = computed(() => props.observation.observedBirds?.length ?? 0)
const when = computed(() => {
  const date = new Date(props.observation.startDate)
  return Number.isNaN(date.getTime()) ? 'Date inconnue' : date.toLocaleString('fr-FR', {dateStyle: 'short', timeStyle: 'short'})
})
</script>

<style scoped>
.place { overflow-wrap: anywhere; }
</style>
