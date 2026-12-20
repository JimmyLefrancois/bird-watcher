import {expect, it} from 'vitest'
import {createSSRApp, h} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {createVuetify} from 'vuetify'
import AnonymousInformations from '@/views/AnonymousInformations.vue'

it('regroupe le titre et la mention Invité dans la commande du dialogue', async () => {
  const app = createSSRApp({
    render: () => h(AnonymousInformations, null, {default: () => 'Plumes en vue'})
  }).use(createVuetify())
  const html = await renderToString(app)
  const button = html.match(/<button[^>]*>.*?<\/button>/s)?.[0]
  expect(button).toContain('aria-haspopup="dialog"')
  expect(button).toContain('<small class="guest-label">(Invité)</small>')
  expect(button.replace(/<[^>]+>/g, '')).toMatch(/Plumes en vue\s*\(Invité\)/)
})
