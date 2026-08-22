import { describe, expect, it } from 'vitest'
import { pushAvailable, urlBase64ToUint8Array } from '../push'

describe('urlBase64ToUint8Array', () => {
  it('decodes unpadded base64url to the right bytes', () => {
    // "YQ" (base64url, no padding) decodes to the single byte 'a' (0x61).
    expect(Array.from(urlBase64ToUint8Array('YQ'))).toEqual([97])
  })

  it('handles the base64url alphabet (- and _) without throwing', () => {
    const out = urlBase64ToUint8Array('a-_b')
    expect(out).toBeInstanceOf(Uint8Array)
    expect(out.length).toBeGreaterThan(0)
  })

  it('decodes a realistic VAPID-length key to 65 bytes', () => {
    // P-256 public keys are 65 bytes → 87 base64url chars.
    const key = 'B' + 'A'.repeat(86)
    expect(urlBase64ToUint8Array(key).length).toBe(65)
  })
})

describe('pushAvailable', () => {
  it('returns a boolean without throwing', () => {
    expect(typeof pushAvailable()).toBe('boolean')
  })
})
