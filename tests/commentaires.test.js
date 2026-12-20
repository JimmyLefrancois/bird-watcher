import {beforeEach, expect, it, vi} from 'vitest'
import {createPinia, defineStore, setActivePinia} from 'pinia'
import {createApp, ref, ssrContextKey} from 'vue'
import Bird from '@/components/Dialogs/AddCommentaireToBird.vue'
import Observation from '@/components/Dialogs/AddCommentaireToObservation.vue'
import {useObservationsStore} from '@/store/observations'
import router from '@/router'

vi.mock('@/router', () => ({default: {currentRoute: {value: {}}}}))
vi.mock('@/store/observations', () => ({
  useObservationsStore: () => defineStore('observations', () => {
    const item = ref({commentaire: 'Sortie', observedBirds: [{customId: 'un', commentaire: 'Vol'}]})
    return {
      currentObservationToHandle: item, currentObservationListItem: item, currentEditingObservationListItem: item,
      addCommentaireToObservation: vi.fn(), updateBirdsListFromCurrentObservation: vi.fn()
    }
  })()
}))

let store, item, saveBird, saveTrip
beforeEach(() => {
  setActivePinia(createPinia())
  store = useObservationsStore()
  item = store.currentObservationToHandle
  saveBird = vi.spyOn(store, 'updateBirdsListFromCurrentObservation')
  saveTrip = vi.spyOn(store, 'addCommentaireToObservation')
  router.currentRoute.value.name = 'nouvelle-observation'
})

function setup(component) {
  const app = createApp({}).provide(ssrContextKey, {})
  return app.runWithContext(() => component.setup({bird: item.observedBirds[0]}, {expose: vi.fn()}))
}

for (const [component, original] of [[Bird, 'Vol'], [Observation, 'Sortie']]) {
  it(original + ' — fermer puis ajouter un individu ne transmet pas le brouillon', () => {
    const form = setup(component)
    form.resetDraft(true)
    form.draft.value = 'abandonné'
    form.resetDraft(false)
    expect(saveTrip).not.toHaveBeenCalled()
    expect(saveBird).not.toHaveBeenCalled()
    item.observedBirds.push({customId: 'deux'})
    store.updateBirdsListFromCurrentObservation(item)
    expect(JSON.stringify(saveBird.mock.calls)).not.toContain('abandonné')
    form.resetDraft(true)
    expect(form.draft.value).toBe(original)
  })

  it(original + ' — valider puis effacer et rouvrir', async () => {
    const form = setup(component)
    for (const text of ['Validé', null]) {
      const dialog = ref(true)
      form.resetDraft(true)
      form.draft.value = text
      await form.addCommentaire(dialog)
      expect(dialog.value).toBe(false)
      form.resetDraft(true)
      expect(form.draft.value).toBe(text ?? '')
    }
    expect(component === Bird ? saveBird : saveTrip).toHaveBeenCalledTimes(2)
  })
}

it('attend la validation du formulaire en édition', async () => {
  router.currentRoute.value.name = 'modifier-mon-observation'
  item.endDate = '2025-01-02T10:00'
  for (const component of [Bird, Observation]) {
    const form = setup(component)
    form.draft.value = 'En édition'
    await form.addCommentaire(ref(true))
  }
  expect(item.commentaire).toBe('En édition')
  expect(item.observedBirds[0].commentaire).toBe('En édition')
  expect(saveBird).not.toHaveBeenCalled()
  expect(saveTrip).not.toHaveBeenCalled()
})

it('garde la saisie ouverte en cas de refus Firebase', async () => {
  saveTrip.mockRejectedValueOnce(new Error('permission-denied'))
  const form = setup(Observation)
  const dialog = ref(true)
  form.draft.value = 'Nouvelle note'
  await form.addCommentaire(dialog)
  expect(dialog.value).toBe(true)
  expect(form.draft.value).toBe('Nouvelle note')
  expect(item.commentaire).toBe('Sortie')
})
