import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import {effectScope, ref} from 'vue'
import {useEditProtection} from '@/composables/useEditProtection'

let scope, form, row, save, confirm
beforeEach(() => {
  scope = effectScope()
  confirm = vi.fn()
  vi.stubGlobal('window', {confirm})
  row = ref({id: 'A', observedBirds: [{id: 7}]})
  save = vi.fn()
  form = scope.run(() => useEditProtection(row, save))
})

afterEach(() => {
  scope.stop()
  vi.unstubAllGlobals()
})

it('ne demande confirmation que si le contenu diffère, retour compris', () => {
  expect(form.canLeave()).toBe(true)
  expect(confirm).not.toHaveBeenCalled()
  row.value.observedBirds[0].commentaire = 'En vol'
  confirm.mockReturnValueOnce(false).mockReturnValueOnce(true)
  expect(form.canLeave()).toBe(false)
  expect(form.canLeave()).toBe(true)
  delete row.value.observedBirds[0].commentaire
  expect(form.canLeave()).toBe(true)
  expect(confirm).toHaveBeenCalledTimes(2)
})

it('garde la saisie après une coupure et un refus, puis attend une seule confirmation', async () => {
  row.value.location = 'Étang'
  form.online.value = false
  expect(await form.submit()).toBe(false)
  expect(save).not.toHaveBeenCalled()
  expect(form.status.value).toContain('Hors ligne')
  form.online.value = true
  save.mockRejectedValueOnce(new Error('permission-denied'))
  expect(await form.submit()).toBe(false)
  expect(form.dirty.value).toBe(true)
  expect(row.value.location).toBe('Étang')
  expect(form.status.value).toContain('impossible')
  const result = await Promise.all([form.submit(), form.submit()])
  expect(result).toEqual([true, false])
  expect(save).toHaveBeenCalledTimes(2)
  expect(form.dirty.value).toBe(false)
  expect(form.canLeave()).toBe(true)
  expect(confirm).not.toHaveBeenCalled()
})
