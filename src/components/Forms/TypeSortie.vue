<template>
  <p
    id="sortie-label"
    class="font-weight-medium"
  >
    Choisissez un type de sortie
  </p>
  <p
    id="sortie-help"
    class="text-body-2 mb-2"
  >
    Affût pour un lieu enregistré, promenade pour saisir un lieu librement.
  </p>
  <v-btn-toggle
    role="group"
    aria-labelledby="sortie-label"
    aria-describedby="sortie-help sortie-error"
    :aria-invalid="v$.type.$error"
    elevation="1"
    style="width: 100%"
    class="mb-3"
    color="themeLightgreenColor"
    :divided="true"
    mandatory
    @update:model-value="setType"
    v-model="type"
  >
    <v-btn
      ref="first"
      :aria-pressed="type === 1"
      :value="1"
      width="50%"
    >
      <v-icon>
        mdi-home
      </v-icon>
      <span>Affût</span>
    </v-btn>
    <v-btn
      :aria-pressed="type === 2"
      :value="2"
      width="50%"
    >
      <v-icon>
        mdi-walk
      </v-icon>
      <span>Promenade</span>
    </v-btn>
  </v-btn-toggle>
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
  emits('setTypeSortie', value)
}
</script>
