<template>
  <v-dialog
    transition="dialog-top-transition"
    :fullscreen="true"
  >
    <template #activator="{ props }">
      <button
        v-bind="props"
        type="button"
        class="guest-brand"
      >
        <slot />
        <small class="guest-label">(Invité)</small>
      </button>
    </template>
    <template #default="{ isActive }">
      <v-card>
        <v-card-title style="color: #6C733D">
          <v-icon
            class="mr-2"
            icon="mdi-incognito"
          />
          Votre compte invité.
        </v-card-title>
        <v-card-text>
          <p class="mb-3">
            Ce carnet est enregistré en ligne sous un identifiant invité. Vous pouvez perdre
            l’accès en changeant d’appareil ou en quittant cette session.
            Après 12 mois sans activité, il pourra être supprimé.
            Créez votre compte ici pour conserver vos relevés.
          </p>
          <FamilyNotice />
          <v-btn
            @click="isActive.value = false"
            color="themeDarkGreenColor"
            class="mt-3"
            :block="true"
            :to="{name: 'creer-mon-compte'}"
            prepend-icon="mdi-account-plus"
          >
            Créer mon compte
          </v-btn>
        </v-card-text>
        <v-card-actions class="justify-end">
          <v-btn
            color="#6C733D"
            variant="text"
            @click="isActive.value = false"
          >
            Continuer en invité
          </v-btn>
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup>
import FamilyNotice from '@/components/FamilyNotice.vue'
</script>
