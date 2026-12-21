import {it, expect} from 'vitest'
import {rapport} from '../admin/statistiques.mjs'

const projet = 'demo-plumes'
const au = Date.UTC(2026,1,1)
const comptes = Array.from({length:6}, (_, i) => ({uid:'pers'+i, projet, invite:i===0}))
const sorties = comptes.map(({uid},i) => ({uid,projet,id:String(i),nombre:2,fin:au}))
const jeu = {comptes,sorties,projet,au,plafond:15}
it('compte chaque UID une fois et masque les petits groupes', () => {
  const test = {...jeu,sorties:[...sorties,{...sorties[0],id:'autre'}]}
  expect(rapport(test)).toEqual({inscrits:5,invites:null,actifs30j:6,sorties30j:7,oiseaux30j:14})
  expect(rapport({...test,comptes:comptes.map(c=>({...c,invite:false}))}).inscrits).toBe(6)
  expect(rapport({...jeu,au:au+30*86400000}).actifs30j).toBeNull()
  expect(rapport({...jeu,sorties:sorties.slice(0,4)}).sorties30j).toBeNull()
})
it('refuse les doublons, les budgets dépassés et le mélange des projets', () => {
  for (const patch of [{plafond:1},{projet:'preprod-bird-watcher'},{sorties:[...sorties,sorties[0]]}]) {
    expect(() => rapport({...jeu,...patch})).toThrow()
  }
})
