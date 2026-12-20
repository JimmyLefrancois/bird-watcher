export const birdHeaders = [
  {title: 'Nom', key: 'id'},
  {title: 'Total', key: 'count', width: 90},
  {key: 'data-table-expand', width: 48, sortable: false}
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
