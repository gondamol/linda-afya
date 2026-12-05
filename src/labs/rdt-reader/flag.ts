// Feature flag for the test-strip reader research prototype. OFF by default.
// On when the build sets VITE_LABS_RDT_READER=true, or when someone turns it
// on for one device from the prototype screen (stored locally).

import { STORAGE_KEYS } from '../../lib/storageKeys'

export function rdtReaderEnabled(): boolean {
  if (import.meta.env?.VITE_LABS_RDT_READER === 'true') return true
  try {
    return localStorage.getItem(STORAGE_KEYS.labsRdtReader) === 'on'
  } catch {
    return false
  }
}

export function setRdtReaderEnabled(on: boolean): void {
  try {
    if (on) localStorage.setItem(STORAGE_KEYS.labsRdtReader, 'on')
    else localStorage.removeItem(STORAGE_KEYS.labsRdtReader)
  } catch {
    /* private mode: stays off */
  }
}
