import {readFileSync} from 'node:fs'
import {expect, it} from 'vitest'

it('livre les deux sous-ensembles Roboto en WOFF2 sans police distante', () => {
  const css = readFileSync('src/assets/fonts/roboto.css', 'utf8')
  expect(readFileSync('index.html', 'utf8') + css).not.toMatch(/fonts\.(googleapis|gstatic)/)
  const files = Array.from(css.matchAll(/url\(\.\/(.+?\.woff2)\)/g), match => match[1])
  expect(files).toHaveLength(2)
  for (const file of files) expect(readFileSync('src/assets/fonts/' + file).toString('ascii', 0, 4)).toBe('wOF2')
})
