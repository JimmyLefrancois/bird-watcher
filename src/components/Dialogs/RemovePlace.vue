<template>
  <v-dialog width="500">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        :aria-label="'Archiver le lieu ' + name"
        icon="mdi-archive-outline"
        color="error"
        variant="text"
        density="compact"
      />
    </template>

    <template #default="{ isActive }">
      <v-card title="Archiver ce lieu">
        <v-card-text>
          Retirer ce lieu des prochains choix ? Son nom restera visible dans les sorties existantes.
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            color="error"
            prepend-icon="mdi-cancel"
            @click="isActive.value = false"
          >
            Annuler
          </v-btn>
          <v-btn
            :disabled="placeLoader"
            :loading="placeLoader"
            color="themeDarkGreenColor"
            prepend-icon="mdi-check"
            @click="removePlace(isActive)"
          >
            Archiver
          </v-btn>
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup>

const emit = defineEmits(['removePlace'])

defineProps({
  name: {type: String, required: true},
  placeLoader: {type: Boolean, default: null},
  mode: {type: String, default: null}
})

function removePlace(isActive) {
  emit('removePlace')
  isActive.value = false
}
</script>
