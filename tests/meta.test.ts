import { describe, expect, it } from 'vitest'
import { APP_NAME, APP_VERSION } from '../src/lib/meta'

describe('scaffold meta', () => {
  it('exposes a non-empty app name', () => {
    expect(APP_NAME.length).toBeGreaterThan(0)
  })

  it('starts at the scaffold version', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/)
  })
})
