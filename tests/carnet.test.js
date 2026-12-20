import {expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createSSRApp, ref} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {createVuetify} from 'vuetify'
import ShowObservation from '@/views/ShowObservation.vue'
import ObservationsListItem from '@/components/ObservationsListItem.vue'
import {useObservationsStore} from '@/store/observations'

vi.mock('@/router', () => ({default: {currentRoute: {value: {name: 'observation'}}}}))
vi.mock('@/conf/firebase', () => ({db: {}}))
vi.mock('@vueuse/firebase/useFirestore', () => ({useFirestore: () => ref(null)}))

it('conserve les actions, le résumé et les détails individuels du carnet', async () => {
  const pinia = createPinia()
  setActivePinia(pinia)
  const observation = {
    id: 'sortie', type: 2, location: 'Roselière', commentaire: 'Au bord de l’eau',
    startDate: '2026-03-08T08:00', endDate: '2026-03-08T09:30',
    observedBirds: [
      {id: 648, customId: 'a', date: '2026-03-08T08:20', gender: 'female', commentaire: 'Sur le noisetier'},
      {id: 648, customId: 'b', date: null, commentaire: 'Sur le chêne'}
    ]
  }
  const store = useObservationsStore()
  store.observationsList = [observation]
  store.observationToShow = observation.id
  function render(view, props) {
    const app = createSSRApp(view, props).use(pinia).use(createVuetify())
    app.component('RouterLink', {render: () => null})
    return renderToString(app)
  }
  const row = await render(ObservationsListItem, {observation})
  for (const text of ['Consulter', 'Modifier', 'Voir les espèces', 'Mésange bleue', 'Au bord de l’eau', 'Supprimer la sortie']) {
    expect(row).toContain(text)
  }
  const page = await render(ShowObservation)
  for (const text of ['Afficher les détails', '08:20', 'Femelle', 'Sur le noisetier', 'Heure inconnue', 'Sur le chêne', 'Au bord de l’eau']) {
    expect(page).toContain(text)
  }
})
