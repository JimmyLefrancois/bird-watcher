import {it, expect} from 'vitest'
import {carnet,csv,printable} from '../src/helpers/exportCarnet'
const bird = {id:0,latitude:0,longitude:2.111111,commentaire:'Été\n"ici"',token:'secret'}
const trip = {user:'a',id:'1',source:'serveur',location:' =1+1',observedBirds:[bird]}
const data = {verified:true, observations:[trip], places:[{id:'p',name:'Pré',user:'a',archived:true,source:'serveur'}]}
it('protège les cellules et exclut les secrets et la position par défaut',()=>{
  const b = carnet('a',data,[])
  expect(csv(b)).toContain("' =1+1")
  expect(csv(b)).toContain('Été\n""ici""')
  expect(JSON.stringify(b)).not.toMatch(/secret|latitude|longitude|user/)
  expect(printable(b)).toContain('Pré · archivé')
  expect(printable(carnet('a',data,[],true))).toContain('0 · 2.111111')
})
it('isole les comptes et accepte un carnet vide',()=>{
  const b = carnet('b',data,[{id:'1',data:trip}])
  expect(b.sorties).toEqual([])
  expect(b.lieux).toEqual([])
  expect(csv(b).split('\n')).toHaveLength(1)
  expect(()=>carnet(null,data,[])).toThrow()
})
it('conserve les conflits, distingue les copies hors ligne et évite les doublons',()=>{
  const copy = {id:'1',data:trip}
  expect(carnet('a',data,[copy]).sorties).toHaveLength(1)
  expect(carnet('a',{observations:[trip]},[copy])).toMatchObject({incomplet:true,sorties:[{source:'locale'}]})
  expect(carnet('a',data,[{...copy,data:{...trip,commentaire:'modif'}}])).toMatchObject({incomplet:true,sorties:[{source:'serveur'},{source:'locale',note:'modif'}]})
})
it('exporte dix mille individus et les sorties vides',()=>{
  const b = carnet('a',{observations:[{...trip,observedBirds:Array(10000).fill({...bird,commentaire:''})},{...trip,id:'2',observedBirds:[]}]},[])
  expect(csv(b).split('\r\n')).toHaveLength(10002)
})
