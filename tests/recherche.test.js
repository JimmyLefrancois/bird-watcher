import {expect, it} from 'vitest'
import {birdIndex, searchBirds} from '@/helpers/birdTable'
import {birdsList} from '@/conf/birds'

const index = birdIndex(birdsList)
it.each([
  ['mesnage bleue', 648],
  ['bleue mesange', 648],
  ['merl noir', 603],
  ['heron cendre', 536],
  ['martin pecheur europe', 587],
  ['mesange charboniere', 650],
  ['oiseua non reconnu', -1],
  ['accenteur alpin', 0]
])('retrouve %s sans changer son identifiant', (query, expected) => {
  expect(searchBirds(index, query)[0]?.value).toBe(expected)
})
it('conserve les correspondances exactes avant les suggestions', () => {
  const birds = birdIndex([{text:'Merleau'}, {text:'Merle noir'}, {text:'Merle'}, {text:'Merle brun'}])
  expect(searchBirds(birds, 'merle')[0].text).toBe('Merle')
  expect(searchBirds(index, 'zz')).toEqual([])
  expect(searchBirds(index, '')).toEqual(birdsList)
})
