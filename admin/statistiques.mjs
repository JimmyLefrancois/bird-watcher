// Entrée minimale privée. Pas de requête Firebase, de liste nominative ni d'écriture.
export function rapport({projet, comptes, sorties, au, plafond}) {
  if (!['preprod-bird-watcher','bird-watcher-85fb3','demo-plumes'].includes(projet) ||
      !Number.isSafeInteger(plafond) || plafond < 0 || !Number.isSafeInteger(au) ||
      !Array.isArray(comptes) || !Array.isArray(sorties) || comptes.length + sorties.length > plafond) {
    throw Error('Périmètre ou budget invalide')
  }
  const personnes = new Map()
  const actifs = new Set()
  const ids = new Set()
  let oiseaux = 0
  let total = 0
  for (const c of comptes) {
    if (c.projet !== projet || !c.uid || typeof c.invite !== 'boolean' || personnes.has(c.uid)) throw Error('Comptes incohérents')
    personnes.set(c.uid, c.invite)
  }
  for (const s of sorties) {
    if (s.projet !== projet || !personnes.has(s.uid) || !s.id || ids.has(s.id) ||
        !Number.isSafeInteger(s.fin) || !Number.isSafeInteger(s.nombre) || s.nombre < 0) throw Error('Sorties incohérentes')
    ids.add(s.id)
    if (s.fin <= au && s.fin > au - 30 * 86400000) {
      actifs.add(s.uid)
      total++
      oiseaux += s.nombre
    }
  }
  const invites = [...personnes.values()].filter(Boolean).length
  const masque = n => n >= 5 ? n : null
  return {
    inscrits: masque(personnes.size - invites), invites: masque(invites),
    actifs30j: masque(actifs.size),
    sorties30j: actifs.size >= 5 ? total : null,
    oiseaux30j: actifs.size >= 5 ? masque(oiseaux) : null
  }
}
