// Revue en UTC sur des informations déjà vérifiées. Aucune écriture ni envoi.
const jour = 86400000
export function revoir(dossier, maintenant = Date.now()) {
  const {type, activite, avertissement} = dossier
  const suspendre = {action: 'suspendre'}
  if (!['invite', 'inscrit'].includes(type) || dossier.verifie !== true || dossier.incertain !== false ||
      !Number.isSafeInteger(activite) || activite <= 0 || !Number.isSafeInteger(maintenant) ||
      activite > maintenant || !Number.isFinite(new Date(maintenant).getTime())) return suspendre
  const date = new Date(activite)
  const mois = date.getUTCMonth()
  date.setUTCFullYear(date.getUTCFullYear() + (type === 'invite' ? 1 : 5))
  if (date.getUTCMonth() !== mois) date.setUTCDate(0)
  let echeance = date.getTime()
  if (!Number.isFinite(echeance)) return suspendre
  if (type === 'inscrit' && maintenant >= echeance - 30 * jour) {
    if (avertissement == null || avertissement < echeance - 30 * jour) return {action: 'avertir', echeance: maintenant + 30 * jour}
    if (!Number.isSafeInteger(avertissement) || avertissement > maintenant || dossier.livre !== true) return suspendre
    echeance = Math.max(echeance, avertissement + 30 * jour)
  }
  return {action: maintenant >= echeance ? 'revoir manuellement' : 'conserver', echeance}
}
