import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

function listFiles(rel: string): string[] {
  const dir = join(ROOT, rel)
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((entry) => {
    const childRel = `${rel}/${entry}`
    return statSync(join(ROOT, childRel)).isDirectory() ? listFiles(childRel) : [childRel]
  })
}

const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

describe('guardrail: no external requests (offline, no CDN fonts)', () => {
  it('src and index.html contain no http(s) URL', () => {
    const files = ['index.html', ...listFiles('src')].filter((f) => /\.(ts|tsx|css|html)$/.test(f))
    const offenders = files.filter((f) => /https?:\/\//.test(read(f)))
    expect(offenders).toEqual([])
  })

  it('built dist/ contains no http(s) URL that can trigger a request', () => {
    const files = ['dist/index.html', ...listFiles('dist')]
      .filter((f, i, all) => all.indexOf(f) === i && /\.(html|css|js)$/.test(f))
    expect(files.length, 'dist/ missing: run `npm run build` before `npm test`').toBeGreaterThan(0)
    // Inert by construction: XML namespace identifiers (never fetched) and the
    // React error-decoder link that React ships inside its error message strings.
    const inert = /https?:\/\/(www\.w3\.org\/|react\.dev\/errors\/)/g
    const offenders = files.filter((f) => {
      const text = read(f).replace(inert, '')
      return /https?:\/\//.test(text)
    })
    expect(offenders).toEqual([])
  })
})

describe('guardrail: palette has one home', () => {
  it('raw hex colours appear only in src/styles/tokens.css', () => {
    const files = listFiles('src').filter((f) => /\.(ts|tsx|css)$/.test(f) && f !== 'src/styles/tokens.css')
    const offenders = files.filter((f) => /(^|[\s"'(,:])#[0-9a-fA-F]{3,8}\b/m.test(read(f)))
    expect(offenders).toEqual([])
  })
})
