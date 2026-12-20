export function download(copy) {
  const file = new Blob([JSON.stringify({...copy.data, id: copy.id}, null, 2)], {type: 'application/json'})
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = (copy.collection === 'places' ? 'lieu-' : 'sortie-') + copy.id + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
