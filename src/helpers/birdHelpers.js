import {birdsList} from "@/conf/birds";

export function findBirdInBirdsList(value) {
  return birdsList.find((bird) => {
    return bird.value === value
  })
}

const french = new Intl.Collator('fr')
export const sortBirds = {
  id: (a, b) => french.compare(findBirdInBirdsList(a).text, findBirdInBirdsList(b).text),
  count: (a, b) => a - b
}
