<template>
  <v-list-item class="py-0">
    <p
      style="color: #5e5c5c"
      class="mb-1"
    >
      {{ sightingTime(bird.date) }} | Sexe : {{ getGender() }}
    </p>
    <p
      v-if="bird.commentaire"
      style="font-weight: 500 !important;"
      class="mb-0"
    >
      {{ bird.commentaire }}
    </p>
  </v-list-item>
</template>

<script setup>
import {sightingTime} from '@/helpers/birdHelpers'

const props = defineProps({
  bird: {type: Object, default: null}
})

const getGender = () => {
  if (!props.bird.gender) {
    return 'N/C'
  }
  return props.bird.gender === 'male' ? 'Mâle' : 'Femelle'
}

</script>

<style scoped>

</style>
