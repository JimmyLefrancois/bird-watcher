import {expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {createApp, ssrContextKey, ref} from 'vue'
import Filters from '@/components/Filters/ObservationFilters.vue'

vi.mock('@/router', () => ({default: {currentRoute: {value: {}}}}))
vi.mock('@/conf/firebase', () => ({db: {}}))

it('isole le brouillon, y compris après une remise à zéro annulée', () => {
  setActivePinia(createPinia())
  const emit = vi.fn()
  const app = createApp({}).provide(ssrContextKey, {})
  const form = app.runWithContext(() => Filters.setup({}, {emit, expose: vi.fn()}))
  form.typeFilter.value = 2
  form.locationFilter.value = 'Bois'
  form.selectedBirds.value = [7]
  expect(form.activeFilters.value).toBe(0)
  form.setFilters(ref(true))
  form.selectedBirds.value.push(9)
  form.resetFilters()
  form.restore()
  expect(form.activeFilters.value).toBe(3)
  expect(form.selectedBirds.value).toEqual([7])
  expect(form.locationFilter.value).toBe('Bois')
  expect(emit).toHaveBeenCalledOnce()
  form.typeFilter.value = null
  form.setFilters(ref(true))
  expect(emit.mock.lastCall[1].locationFilter).toBeNull()
})
