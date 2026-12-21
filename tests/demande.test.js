import {it, expect} from 'vitest'
import {createSSRApp} from 'vue'
import {renderToString} from 'vue/server-renderer'
import Page from '@/views/DeletionPage.vue'

it('permet la demande et son annulation hors session sans envoyer de données', async () => {
  const app = createSSRApp(Page)
  app.component('RouterLink', {render: () => null})
  const html = await renderToString(app)
  expect(html.match(/mailto:contact@plumesenvue.fr/g)).toHaveLength(3)
  expect(html).toContain('sept jours')
  expect(html).not.toContain('body=')
})
