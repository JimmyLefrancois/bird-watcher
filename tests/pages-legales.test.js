import {it, expect, vi} from 'vitest'
import {createSSRApp} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {pages} from '@/conf/legal'
import LegalPage from '@/views/LegalPage.vue'
const route = vi.hoisted(() => ({name: ''}))
vi.mock('vue-router', () => ({useRoute: () => route}))
it.each(pages)('affiche $path sans compte', async ({path}) => {
  route.name = path.slice(1)
  const app = createSSRApp(LegalPage)
  app.component('RouterLink', {render: () => null})
  const html = await renderToString(app)
  expect(html).toContain('mailto:contact@plumesenvue.fr')
  expect(html).toContain('<h2')
  if (path === '/confidentialite') expect(html).toContain('CNIL')
})
