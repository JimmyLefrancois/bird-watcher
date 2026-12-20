export const birdHeaders = [
  {title: 'Nom', key: 'id'},
  {title: 'Compteur', key: 'count'}
]

function normalize(text) {
  return text.toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replaceAll('œ', 'oe')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function normalizedFilter(itemTitle, queryText) {
  return normalize(itemTitle).includes(normalize(queryText))
}
