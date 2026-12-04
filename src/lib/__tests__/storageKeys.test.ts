import { describe, expect, it } from 'vitest'
import { DB_NAME, DEFAULT_CHP_EMAIL_DOMAIN, FHIR_SYSTEMS, STORAGE_KEYS } from '../storageKeys'
import { db } from '../../db/db'
import { generateStudyId } from '../../db/ids'

describe('internal identifiers', () => {
  it('uses the linda-afya namespace everywhere', () => {
    expect(DB_NAME).toBe('linda-afya')
    for (const key of Object.values(STORAGE_KEYS)) expect(key).toMatch(/^linda-afya:/)
    for (const sys of Object.values(FHIR_SYSTEMS)) expect(sys).toMatch(/^urn:linda-afya:/)
    expect(DEFAULT_CHP_EMAIL_DOMAIN).toBe('chp.linda-afya.app')
  })

  it('has no duplicate localStorage keys', () => {
    const keys = Object.values(STORAGE_KEYS)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('opens the Dexie database under DB_NAME', () => {
    expect(db.name).toBe(DB_NAME)
  })

  it('defaults study ids to the LA prefix', () => {
    expect(generateStudyId()).toMatch(/^LA-/)
  })
})
