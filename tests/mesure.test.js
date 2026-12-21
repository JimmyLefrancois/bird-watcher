import {readFileSync} from 'node:fs'
import {expect, it} from 'vitest'

it('ne démarre aucune mesure GA4 à l’ouverture ou à la réinitialisation', () => {
  for (const file of ['index.html', 'src/main.js', 'src/conf/firebase.js', 'src/views/Auth/AccountView.vue']) {
    expect(readFileSync(file, 'utf8')).not.toMatch(/googletagmanager|google-analytics|firebase\/analytics|gtag\s*\(|measurementId/i)
  }
})
