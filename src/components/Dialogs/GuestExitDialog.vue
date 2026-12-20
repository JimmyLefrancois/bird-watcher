<template>
  <v-dialog
    :model-value="!!users.guestExit"
    max-width="430"
    aria-label="Quitter le mode invité"
    @update:model-value="users.answerGuestExit()"
  >
    <v-card
      v-if="users.guestExit"
      rounded="lg"
    >
      <v-card-text>
        <h2 class="text-h6 mb-2">
          Quitter le mode invité ?
        </h2>
        <p>Vos sorties et vos lieux restent liés à cet invité. Vous risquez de ne plus y avoir accès, même depuis un autre compte.</p>
        <p class="mt-2">
          Créez un compte ici pour les conserver.
        </p>
        <div
          v-if="copies.length"
          class="mt-3"
        >
          <strong>Copies en attente sur cet appareil</strong>
          <v-btn
            v-for="(copy, index) in copies"
            :key="copy.key"
            block
            variant="text"
            class="text-none"
            prepend-icon="mdi-download-outline"
            @click="download(copy)"
          >
            Exporter {{ copy.collection === 'places' ? 'le lieu' : 'la sortie' }} {{ index + 1 }}
          </v-btn>
        </div>
        <v-btn
          block
          class="text-none mt-4"
          color="themeDarkGreenColor"
          :to="{name: 'creer-mon-compte'}"
          @click="users.answerGuestExit()"
        >
          Créer mon compte
        </v-btn>
        <v-btn
          block
          class="text-none my-2"
          variant="outlined"
          @click="users.answerGuestExit()"
        >
          Rester en mode invité
        </v-btn>
        <v-btn
          block
          class="text-none"
          variant="text"
          color="error"
          @click="users.answerGuestExit(true)"
        >
          {{ users.guestExit.action }}
        </v-btn>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import {computed, onScopeDispose} from 'vue'
import {useUsersStore} from '@/store/users'
import {useObservationSync} from '@/store/observationSync'
import {download} from '@/helpers/downloadCopy'

const users = useUsersStore()
const sync = useObservationSync()
const copies = computed(() => Array.from(sync.copies.values()).filter(copy => copy.data.user === users.guestExit?.uid))
onScopeDispose(() => users.answerGuestExit())
</script>
