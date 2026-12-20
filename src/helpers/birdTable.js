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
  return searchBirds(birdIndex([{text: itemTitle}]), queryText).length > 0
}

// Distance d’édition sur un préfixe, avec transposition de deux lettres voisines.
function prefixDistance(term, word, limit) {
  if (word.includes(term)) return 0
  if (!limit || word.length < term.length - limit) return Infinity
  const size = Math.min(word.length, term.length + limit)
  let previous = Array.from({length: size + 1}, (_, j) => j)
  let older
  for (let i = 1; i <= term.length; i++) {
    const row = [i]
    for (let j = 1; j <= size; j++) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1,
        previous[j - 1] + Number(term[i - 1] !== word[j - 1]))
      if (i > 1 && j > 1 && term[i - 1] === word[j - 2] && term[i - 2] === word[j - 1]) {
        row[j] = Math.min(row[j], older[j - 2] + 1)
      }
    }
    if (Math.min(...row) > limit) return Infinity
    older = previous
    previous = row
  }
  const score = Math.min(...previous)
  return score <= limit ? score : Infinity
}

export function birdIndex(items) {
  return items.map(item => {
    const name = normalize(item.text)
    return {item, name, words: name.split(' ')}
  })
}

export function searchBirds(index, query) {
  const text = normalize(query)
  if (!text) return index.map(entry => entry.item)
  const terms = text.split(' ')
  const hits = []
  for (const {item, name, words} of index) {
    let score = 0
    if (name !== text) {
      if (name.startsWith(text)) score = 1
      else if (name.includes(text)) score = 2
      else {
        score = 3
        for (const term of terms) {
          const limit = term.length >= 8 ? 2 : term.length >= 4 ? 1 : 0
          score += Math.min(...words.map(word => prefixDistance(term, word, limit)))
          if (!Number.isFinite(score)) break
        }
      }
    }
    if (Number.isFinite(score)) hits.push({item, score})
  }
  return hits.sort((a, b) => a.score - b.score).map(hit => hit.item)
}
