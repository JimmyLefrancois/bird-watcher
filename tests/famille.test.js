import {expect, it} from 'vitest'
import {createSSRApp} from 'vue'
import {renderToString} from 'vue/server-renderer'
import Notice from '@/components/FamilyNotice.vue'

it('explique le parcours familial sans collecter de date de naissance', async () => {
  const page = await renderToString(createSSRApp(Notice))
  expect(page).toContain('15 ans')
  expect(page).toContain('parent')
  expect(page).toContain('/confidentialite')
  expect(page).not.toContain('<input')
})
