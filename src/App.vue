<template>
  <v-app class="field-book">
    <v-app-bar
      class="marsh-header"
      height="78"
      elevation="0"
    >
      <v-app-bar-nav-icon
        aria-label="Menu"
        :aria-expanded="drawer"
        variant="text"
        @click.stop="drawer = !drawer"
      />
      <v-app-bar-title class="brand">
        <AnonymousInformations
          v-if="currentUser?.isAnonymous"
          :key="userKey"
        >
          Plumes en vue
        </AnonymousInformations>
        <span v-else>Plumes en vue</span>
      </v-app-bar-title>
    </v-app-bar>

    <v-navigation-drawer
      v-model="drawer"
      location="left"
    >
      <v-list
        v-model:opened="openSections"
        aria-label="Navigation principale"
        open-strategy="single"
        :nav="true"
        density="compact"
      >
        <v-list-subheader>Plumes en vue</v-list-subheader>
        <v-list-item
          @click="drawer = false"
          title="Accueil"
          :to="{'name': 'accueil'}"
          prepend-icon="mdi-home"
        />
        <v-list-item
          @click="drawer = false"
          title="Nouvelle observation"
          :to="{'name': 'nouvelle-observation'}"
          prepend-icon="mdi-plus"
        />
        <v-list-item
          @click="drawer = false"
          title="Mes observations"
          :to="{'name': 'mes-observations'}"
          prepend-icon="mdi-format-list-bulleted"
        />
        <v-list-item
          @click="drawer = false"
          title="Mes lieux d'observations"
          :to="{'name': 'mes-lieux-d-observation'}"
          prepend-icon="mdi-map-marker-multiple"
        />
        <v-list-item v-if="currentUser && activeTrip">
          <GeoLocation
            :key="userKey"
            in-menu
          />
        </v-list-item>
        <v-divider class="my-2" />
        <v-list-group value="compte">
          <template #activator="{ props, isOpen }">
            <v-list-item
              v-bind="props"
              title="Mon compte"
              prepend-icon="mdi-account-outline"
              :aria-expanded="isOpen"
            />
          </template>
          <template v-if="!currentUser || currentUser.isAnonymous">
            <v-list-item
              title="Me connecter"
              :to="{ name: 'connexion' }"
              @click="drawer = false"
            />
            <v-list-item
              title="Créer mon compte"
              :to="{ name: 'creer-mon-compte' }"
              @click="drawer = false"
            />
          </template>
          <v-list-item
            v-if="currentUser"
            title="Me déconnecter"
            @click="logoutUser"
          />
          <v-list-item
            title="Supprimer mon compte"
            to="/suppression-compte"
            @click="drawer = false"
          />
        </v-list-group>
        <v-list-group value="a-propos">
          <template #activator="{ props, isOpen }">
            <v-list-item
              v-bind="props"
              title="À propos"
              prepend-icon="mdi-information-outline"
              :aria-expanded="isOpen"
            />
          </template>
          <v-list-item
            v-for="page in pages"
            :key="page.path"
            :title="page.title"
            :to="page.path"
            @click="drawer = false"
          />
        </v-list-group>
      </v-list>
    </v-navigation-drawer>
    <GuestExitDialog />
    <v-main>
      <v-container fluid>
        <v-row
          justify="center"
          align="center"
          class="field-layout"
        >
          <v-col
            sm="12"
            md="6"
          >
            <ReloadPWa />
            <ObservationSync v-if="currentUser && !countingRoute" />

            <BaseSnackbar />
            <h1
              v-if="!countingRoute && routeName !== 'mes-observations' && routeName !== 'accueil'"
              class="page-title"
            >
              {{ router.currentRoute.value.meta.title }}
            </h1>
            <router-view
              v-if="currentUser || !router.currentRoute.value.meta.requiresAuth"
              :key="currentUser?.uid"
            />
            <footer
              v-if="['connexion', 'creer-mon-compte'].includes(routeName)"
              class="auth-footer"
            >
              <nav aria-label="Informations sur le service">
                <router-link
                  v-for="page in pages"
                  :key="page.path"
                  :to="page.path"
                  :aria-label="page.path === '/conditions-utilisation' ? page.title + ' (CGU)' : page.title"
                >
                  <template v-if="page.path === '/conditions-utilisation'">
                    <span class="d-sm-none">CGU</span>
                    <span class="d-none d-sm-inline">{{ page.title }}</span>
                  </template>
                  <template v-else>
                    {{ page.title }}
                  </template>
                </router-link>
              </nav>
            </footer>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
    <v-bottom-navigation
      v-if="currentUser && router.currentRoute.value.meta.requiresAuth"
      aria-label="Raccourcis"
      color="themeDarkGreenColor"
      grow
      mode="horizontal"
      height="50"
    >
      <v-btn :to="{ name: 'accueil' }">
        <v-icon icon="mdi-home-outline" />
        <span class="nav-label">Accueil</span>
      </v-btn>
      <v-btn :to="{ name: 'nouvelle-observation' }">
        <v-icon icon="mdi-counter" />
        <span class="nav-label">{{ activeTrip ? 'Comptage' : 'Sortie' }}</span>
      </v-btn>
      <v-btn :to="{ name: 'mes-observations' }">
        <v-icon icon="mdi-book-open-page-variant-outline" />
        <span class="nav-label">Carnet</span>
      </v-btn>
    </v-bottom-navigation>
  </v-app>
</template>

<script setup>
import {pages} from '@/conf/legal'
import {computed, onScopeDispose, ref, watch} from "vue";
import router from "@/router"
import {useObservationsStore} from '@/store/observations'
import {useUsersStore} from "@/store/users";
import GeoLocation from '@/components/GeoLocation.vue'
import {useGeolocationStore} from "@/store/geolocation";
import {storeToRefs} from "pinia";
import AnonymousInformations from "@/views/AnonymousInformations";
import BaseSnackbar from "@/components/BaseSnackbar";
import {useSnackbarStore} from "@/store/snackbar";
import ReloadPWa from "@/components/ReloadPWa.vue";
import GuestExitDialog from "@/components/Dialogs/GuestExitDialog.vue"
import ObservationSync from "@/components/ObservationSync.vue"

const geolocationStore = useGeolocationStore()

const userStore = useUsersStore()
const {currentUser, userKey} = storeToRefs(userStore)
const routeName = computed(() => router.currentRoute.value.name)
const { currentObservation: activeTrip } = storeToRefs(useObservationsStore())
const drawer = ref(false)
const openSections = ref([])
watch(drawer, visible => {
  if (visible) openSections.value = []
})
const countingRoute = computed(() => router.currentRoute.value.name === 'nouvelle-observation')

const {fetchUser, logout} = userStore
const {updateSnackbar, errorSnackbar} = useSnackbarStore()

watch([userKey, activeTrip], () => geolocationStore.stopWatching(), {flush: 'sync'})
onScopeDispose(() => geolocationStore.stopWatching())

async function logoutUser() {
  // Laisser le formulaire confirmer le départ avant de perdre la session.
  if (router.currentRoute.value.name === 'modifier-mon-observation') {
    drawer.value = false
    if (await router.push({name: 'accueil'})) return
  }
  try {
    drawer.value = false
    if (!await userStore.confirmGuestExit('Me déconnecter')) return
    await logout()
    updateSnackbar({
      type: 'success',
      text: 'Vous avez correctement été déconnecté.'
    })
  } catch (error) {
    errorSnackbar()
  }
}

onScopeDispose(fetchUser())

watch(() => currentUser.value?.uid, (uid, previous) => {
  if (!previous || !router.currentRoute.value.meta.requiresAuth) return
  router.replace({ name: uid ? 'accueil' : 'connexion' })
})

</script>

<style scoped>
.auth-footer {
  margin-top: 16px;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
.auth-footer nav {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 0 clamp(8px, 3vw, 20px);
}
.auth-footer a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: #48562c;
  font-size: 0.8125rem;
  text-underline-offset: 3px;
}
@media (max-width: 359px) {
  .auth-footer a { font-size: 0.75rem; }
}
</style>
