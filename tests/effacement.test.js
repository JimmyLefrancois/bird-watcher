import {it, expect} from 'vitest'
import {planEffacement} from '../admin/effacement.mjs'

const j = 86400000
const d = {uid:'a', demande:j, verification:2*j, blocage:9*j, annulation:false, identiteConfirmee:true, inventaireComplet:true}
const docs = [{id:'lieu', collection:'places', user:'a', archived:true}, {id:'sortie', collection:'observations', user:'a'}, {id:'autre', collection:'places', user:'b'}]
it('ne prépare aucune suppression sur dossier incomplet, annulé ou avant révocation', () => {
  for (const patch of [{annulation:true},{identiteConfirmee:false},{inventaireComplet:false},{annulation:null}]) {
    expect(planEffacement({...d,...patch}, docs,10*j).etat).toBe('suspendu')
  }
  expect(planEffacement(d,docs,9*j-1).etat).toBe('annulable')
  expect(planEffacement(d,docs,9*j).etat).toBe('bloquer et attendre')
})
it('simule une reprise après interruption sans inclure le compte voisin', () => {
  expect(planEffacement(d,docs,10*j).documents).toEqual(['places/lieu','observations/sortie'])
  expect(planEffacement(d,docs.slice(1),10*j).documents).toEqual(['observations/sortie'])
  expect(planEffacement(d,docs.slice(2),10*j).documents).toEqual([])
})
