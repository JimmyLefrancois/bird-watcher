<template>
  <v-card class="mt-3">
    <v-card-title style="color: #6C733D">
      Vos identifiants
    </v-card-title>
    <v-card-text>
      <p class="mb-2">
        Votre adresse permet la connexion et la récupération du compte.
        Le carnet reste privé. Si vous êtes invité, cette inscription conserve vos relevés.
      </p>
      <FamilyNotice />
      <v-form
        @submit.prevent="registerUser"
        class="mt-3"
      >
        <v-text-field
          v-model="user.email"
          type="email"
          autocomplete="email"
          :error-messages="v$.email.$errors.map(e => e.$message)"
          required
          label="Adresse e-mail"
          prepend-inner-icon="mdi-email-outline"
          hide-details="auto"
          @blur="v$.email.$touch()"
        />
        <v-text-field
          class="mt-3"
          v-model="user.password"
          autocomplete="new-password"
          hint="13 caractères minimum"
          persistent-hint
          :error-messages="v$.password.$errors.map(e => e.$message)"
          prepend-inner-icon="mdi-lock-outline"
          :required="true"
          :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
          :type="showPassword ? 'text' : 'password'"
          counter
          label="Mot de passe"
          hide-details="auto"
          @blur="v$.password.$touch()"
          @click:append-inner="showPassword = !showPassword"
        />
        <v-btn
          :loading="userLoader"
          :disabled="userLoader"
          :block="true"
          size="large"
          color="themeDarkGreenColor"
          elevation="3"
          type="submit"
        >
          Créer mon compte
        </v-btn>
      </v-form>
    </v-card-text>
    <v-card-text class="text-center pt-1">
      <router-link
        style="color: #6C733D"
        class="text-decoration-none"
        :to="{'name': 'connexion'}"
      >
        Vous avez déjà un compte ? <br> Connectez-vous dès maintenant !
      </router-link>
    </v-card-text>
  </v-card>
</template>

<script setup>
import FamilyNotice from '@/components/FamilyNotice.vue'
import {required, minLength, email, helpers} from "@vuelidate/validators"
import {ref} from 'vue'
import {useVuelidate} from "@vuelidate/core"
import {useUsersStore} from "@/store/users"
import {useSnackbarStore} from "@/store/snackbar";
import router from "@/router";
import {storeToRefs} from "pinia";

const userStore = useUsersStore()
const {currentUser} = storeToRefs(userStore)
const {createAccount, linkAnonymousAccountToCreatedAccount} = userStore
const {updateSnackbar, errorSnackbar} = useSnackbarStore()

const userLoader = ref(false)
const showPassword = ref(false)
const user = ref({email: null, password: null})

const rules = {
  email: {
    required: helpers.withMessage('Le champ adresse e-mail est obligatoire.', required),
    email: helpers.withMessage('Le format de votre adresse e-mail est incorrect.', email)
  },
  password: {
    required: helpers.withMessage('Le champ mot de passe est obligatoire.', required),
    minLengthValue: helpers.withMessage('Le mot de passe doit être composé de 13 caractères minimum.', minLength(13)),
  },
}

const v$ = useVuelidate(rules, user.value)

async function registerUser() {
  if (userLoader.value) return
  v$.value.$touch()
  if (v$.value.$invalid) return

  userLoader.value = true
  try {
    if (currentUser.value?.isAnonymous) {
      await linkAnonymousAccountToCreatedAccount(user.value)
    } else {
      await createAccount(user.value)
    }
  } catch (error) {
    if (error.code === 'auth/email-already-in-use' || error.code === 'auth/credential-already-in-use') {
      errorSnackbar("Cette adresse est déjà utilisée. Réessayez avec une autre adresse.")
    } else {
      errorSnackbar("Impossible de confirmer la création du compte. Réessayez sans vous déconnecter.")
    }
    return
  } finally {
    userLoader.value = false
  }

  updateSnackbar({
    type: 'success',
    text: 'Votre compte a bien été créé et vous êtes désormais connecté.'
  })
  await router.push({name: 'accueil'})
}
</script>
