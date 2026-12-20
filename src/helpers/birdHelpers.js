import {format} from "date-fns"
import {birdsList} from "@/conf/birds";

export function findBirdInBirdsList(value) {
  return birdsList.find((bird) => {
    return bird.value === value
  })
}

const french = new Intl.Collator('fr')
export const sortBirds = {
  id: (a, b) => {
    return french.compare(findBirdInBirdsList(a).text, findBirdInBirdsList(b).text)
  },
  count: (a, b) => {
    return a - b
  }
}

export function createObservedBird(id, coordinates) {
  const bird = {id, date: format(new Date(), "yyyy-MM-dd'T'HH:mm"), customId: crypto.randomUUID()}
  const {latitude, longitude} = coordinates ?? {}
  if (Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
      Number.isFinite(longitude) && Math.abs(longitude) <= 180) {
    Object.assign(bird, {latitude, longitude})
  }
  return bird
}

// Une correction a posteriori ne donne ni l’heure du relevé ni sa position.
export function createRetrospectiveBird(id) {
  return {id, customId: crypto.randomUUID(), date: null}
}

export function sightingTime(date) {
  return date ? 'Observé à ' + format(new Date(date), 'HH:mm') : 'Heure inconnue'
}
