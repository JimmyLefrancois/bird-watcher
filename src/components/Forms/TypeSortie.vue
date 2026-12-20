<template>
  <p
    id="sortie-label"
    class="font-weight-medium"
  >
    Choisissez un type de sortie
  </p>
  <div
    class="trip-options"
    role="group"
    aria-labelledby="sortie-label"
    aria-describedby="sortie-error"
    :aria-invalid="v$.type.$error"
  >
    <v-btn
      v-for="option in options"
      :key="option.value"
      :ref="el => { if (option.value === 1) first = el }"
      :aria-pressed="type === option.value"
      variant="outlined"
      @click="setType(option.value)"
    >
      <v-icon :icon="option.icon" />
      <span><span>{{ option.label }}</span><small>{{ option.help }}</small></span>
      <v-icon :icon="type === option.value ? 'mdi-radiobox-marked' : 'mdi-radiobox-blank'" />
    </v-btn>
  </div>
  <p
    id="sortie-error"
    role="alert"
    class="text-error"
  >
    {{ v$.type.$errors[0]?.$message }}
  </p>
</template>
<script setup>
import {ref} from "vue";
import {helpers, required} from "@vuelidate/validators";
import {useVuelidate} from "@vuelidate/core";

const emits = defineEmits(['setTypeSortie'])

const props = defineProps({
  scope: {
    type: String,
    default: null
  },
  observation: {
    type: Object,
    default: null
  }
})

const options = [
  {value: 1, label: 'Affût', help: 'Lieu enregistré', icon: 'mdi-home-outline'},
  {value: 2, label: 'Promenade', help: 'Lieu à saisir', icon: 'mdi-walk'}
]
const first = ref(null)
defineExpose({focus: () => first.value?.$el.focus()})
const type = ref(null)

if (props.observation) {
  type.value = props.observation.type
}

const rules = {
  type: {required: helpers.withMessage('Ce champ est obligatoire. Choisissez Affût ou Promenade.', required)}
}

const v$ = useVuelidate(rules, {type}, { $scope: props.scope })

function setType(value) {
  type.value = value
  emits('setTypeSortie', value)
}
</script>
