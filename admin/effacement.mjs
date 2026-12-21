// Plan privé en lecture seule. Ne jamais importer cet outil dans le client web.
export function planEffacement(dossier, inventaire, maintenant = Date.now()) {
  const {uid, verification, demande, annulation, blocage, identiteConfirmee, inventaireComplet} = dossier
  if (typeof uid !== 'string' || !uid.trim() || identiteConfirmee !== true || annulation !== false ||
      ![demande, verification, maintenant].every(Number.isSafeInteger) ||
      demande <= 0 || verification < demande || maintenant < verification || inventaireComplet !== true) {
    return {etat: 'suspendu'}
  }
  const echeance = verification + 7 * 86400000
  if (maintenant < echeance) return {etat: 'annulable', echeance}
  if (!Number.isSafeInteger(blocage) || blocage < echeance || maintenant < blocage + 65 * 60000) {
    return {etat: 'bloquer et attendre', echeance}
  }
  if (!Array.isArray(inventaire) || inventaire.some(d => !d?.user ||
      !['observations','places'].includes(d.collection) || typeof d.id !== 'string' || !d.id || d.id.includes('/'))) {
    return {etat: 'suspendu'}
  }
  const documents = [...new Set(inventaire.filter(d => d.user === uid).map(d => d.collection + '/' + d.id))]
  return {etat: documents.length ? 'documents à traiter' : 'vérifier avant clôture Auth', documents}
}
