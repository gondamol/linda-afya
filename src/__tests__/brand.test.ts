import { describe, expect, it } from 'vitest'
import { BRAND } from '../brand'
import { STRINGS } from '../i18n/strings'

describe('brand config', () => {
  it('names the product Linda Afya', () => {
    expect(BRAND.name).toBe('Linda Afya')
  })

  it('keeps the home-screen short name within the 12-character launcher limit', () => {
    expect(BRAND.shortName.length).toBeLessThanOrEqual(12)
  })

  it('feeds the app_name UI string in both languages', () => {
    expect(STRINGS.app_name.en).toBe(BRAND.name)
    expect(STRINGS.app_name.sw).toBe(BRAND.name)
  })

  it('uses valid hex colours for the manifest', () => {
    expect(BRAND.colors.theme).toMatch(/^#[0-9a-fA-F]{6}$/)
    expect(BRAND.colors.background).toMatch(/^#[0-9a-fA-F]{6}$/)
  })
})
