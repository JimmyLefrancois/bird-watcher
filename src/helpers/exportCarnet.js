import {findBirdInBirdsList} from './birdHelpers'
import isEqual from 'lodash/isEqual'

export function carnet(uid, sources, copies, gps = false) {
  if (!uid) throw Error('Session absente')
  function versions(name, project) {
    const rows = new Map()
    const conflicts = []
    for (const row of sources[name] ?? []) {
      if (row.user === uid) rows.set(row.id, {id: row.id, source: sources.verified ? row.source : 'cache', ...project(row)})
    }
    for (const copy of copies) {
      if ((copy.collection ?? 'observations') !== name || copy.data.user !== uid) continue
      const old = rows.get(copy.id)
      const local = {id: copy.id, source: 'locale', ...project(copy.data)}
      if (old && isEqual({...old, source: 'locale'}, local)) {
        if (old.source === 'cache') rows.set(copy.id, local)
        continue
      }
      if (old && (old.source === 'serveur' || copy.failed)) conflicts.push(local)
      else rows.set(copy.id, local)
    }
    return [...rows.values(), ...conflicts]
  }
  const lieux = versions('places', p => ({nom:p.name, archive:!!p.archived}))
  const sorties = versions('observations', o => ({
    type:o.type, lieuId:o.existingLocation, lieu:o.location, debut:o.startDate, fin:o.endDate,
    note:o.commentaire,
    individus:(o.observedBirds ?? []).map(b => ({
      id:b.customId, especeId:b.id, espece:findBirdInBirdsList(b.id)?.text,
      date:b.date, sexe:b.gender, note:b.commentaire,
      ...(gps && Number.isFinite(b.latitude) && Number.isFinite(b.longitude)
        ? {latitude:b.latitude, longitude:b.longitude} : {})
    }))
  }))
  const incomplet = !sources.verified || [...lieux,...sorties].some(r => r.source !== 'serveur')
  return {version:1, incomplet, gps, lieux, sorties}
}

function cell(value) {
  let s = String(value ?? '')
  if (typeof value === 'string' && /^(?:\s*[=+@-]|[\t\r\n])/.test(s)) s = "'" + s
  return '"' + s.replaceAll('"','""') + '"'
}

export function csv(book) {
  const lines = [['État','Objet','Source','ID','Lieu','Archivé','Type','ID lieu','Début','Fin','Note sortie','Individu','ID espèce','Espèce','Date','Sexe','Note individu','Latitude','Longitude']]
  const state = book.incomplet ? 'À vérifier' : 'Confirmé'
  for (const p of book.lieux) lines.push([state,'Lieu',p.source,p.id,p.nom,p.archive])
  for (const o of book.sorties) {
    for (const b of o.individus.length ? o.individus : [{}]) {
      lines.push([state,'Sortie',o.source,o.id,o.lieu,'',o.type,o.lieuId,o.debut,o.fin,o.note,b.id,b.especeId,b.espece,b.date,b.sexe,b.note,b.latitude,b.longitude])
    }
  }
  return '\uFEFF' + lines.map(line => Array.from({length:19},(_,i)=>cell(line[i])).join(';')).join('\r\n')
}

export function printable(book) {
  const lines = ['Plumes en vue · Mon carnet', book.incomplet ? 'Copie potentiellement incomplète' : 'Données confirmées', '','Lieux']
  for (const p of book.lieux) lines.push([p.nom,p.archive ? 'archivé' : '',p.id,p.source].filter(Boolean).join(' · '))
  lines.push('', 'Sorties')
  for (const o of book.sorties) {
    lines.push('',[o.type === 1 ? 'Affût' : 'Promenade',o.lieu || o.lieuId,o.debut,o.fin,o.source,o.id].filter(Boolean).join(' · '),o.note)
    for (const b of o.individus) lines.push([b.espece ?? b.especeId,b.date,b.sexe,b.note,b.latitude,b.longitude].filter(x=>x!=null && x!=='').join(' · '))
  }
  return lines.join('\n')
}
