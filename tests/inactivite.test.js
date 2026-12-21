import {it, expect} from 'vitest'
import {revoir} from '../admin/inactivite.mjs'
const d = {type:'inscrit', activite:Date.UTC(2020,1,29), incertain:false, verifie:true}
const fin = Date.UTC(2025,1,28)
const jour = 86400000

it('attend cinq ans et trente jours de préavis effectif, même après un retard', () => {
  expect(revoir(d,fin-31*jour).action).toBe('conserver')
  expect(revoir(d,fin-30*jour).action).toBe('avertir')
  expect(revoir(d,fin).echeance).toBe(fin+30*jour)
  const averti = {...d, avertissement:fin, livre:true}
  expect(revoir(averti,fin+29*jour).action).toBe('conserver')
  expect(revoir(averti,fin+30*jour).action).toBe('revoir manuellement')
  expect(revoir({...averti, livre:false},fin).action).toBe('suspendre')
  expect(revoir({...averti, activite:fin},fin+31*jour).action).toBe('conserver')
})
it('suspend les cas incertains et recalcule après conversion', () => {
  const invite = {...d, type:'invite'}
  const date = Date.UTC(2021,1,28)
  expect(revoir(invite,date).action).toBe('revoir manuellement')
  expect(revoir(d,date).action).toBe('conserver')
  for (const patch of [{activite:null},{incertain:true},{verifie:false}]) {
    expect(revoir({...invite,...patch},date).action).toBe('suspendre')
  }
})
