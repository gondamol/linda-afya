import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getPublicUser, publicAuthAvailable } from '../publicAuth'
import { pullSelfScreens, pushAllSelfScreens, syncSelfScreens } from '../../db/selfSync'

afterEach(() => vi.unstubAllGlobals())

describe('public auth — safe, network-free behaviour', () => {
  it('publicAuthAvailable returns a boolean without throwing', () => {
    expect(typeof publicAuthAvailable()).toBe('boolean')
  })

  it('getPublicUser resolves to null when there is no active session', async () => {
    await expect(getPublicUser()).resolves.toBeNull()
  })

  it('self-sync helpers no-op (no network) when the device is offline', async () => {
    // Force offline so the cloud guard short-circuits regardless of config.
    vi.stubGlobal('navigator', { ...globalThis.navigator, onLine: false })
    await expect(pushAllSelfScreens('u1')).resolves.toBeUndefined()
    await expect(pullSelfScreens('u1')).resolves.toBe(0)
    await expect(syncSelfScreens('u1')).resolves.toBeUndefined()
  })
})
