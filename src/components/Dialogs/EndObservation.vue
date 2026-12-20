<template>
  <v-dialog max-width="420">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        prepend-icon="mdi-check"
        color="themeDarkGreenColor"
        variant="outlined"
        class="text-none"
        height="48"
        :disabled="observationLoader"
        text="Finaliser la sortie"
      />
    </template>
    <template #default="{ isActive }">
      <v-card rounded="lg">
        <v-card-text>
          <h2 class="text-h6 mb-2">
            Terminer la sortie ?
          </h2>
          <strong style="overflow-wrap: anywhere">
            <LocationName :observation="observation" />
          </strong>
          <p>{{ summary }}</p>
          <p class="my-3">
            {{ local ? 'La sortie sera conservée sur cet appareil en attendant la confirmation du serveur.' : 'La sortie sera enregistrée dans votre historique.' }}
          </p>
          <v-btn
            block
            class="text-none mb-2"
            color="themeDarkGreenColor"
            :disabled="observationLoader"
            :loading="observationLoader"
            @click="emit('endObservation')"
          >
            Finaliser la sortie
          </v-btn>
          <v-btn
            block
            variant="text"
            class="text-none"
            :disabled="observationLoader"
            @click="isActive.value = false"
          >
            Continuer le comptage
          </v-btn>
        </v-card-text>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup>
import LocationName from '@/components/LocationName.vue'
const emit = defineEmits(['endObservation'])
defineProps({
  observationLoader: Boolean,
  observation: {type: Object, required: true},
  local: Boolean,
  summary: {type: String, required: true}
})
</script>
