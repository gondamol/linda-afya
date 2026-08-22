import { describe, expect, it } from 'vitest'
import { parseSmsCommand } from '../smsCommands'

describe('parseSmsCommand', () => {
  it('detects STOP (EN + SW), case-insensitive', () => {
    expect(parseSmsCommand('STOP')).toBe('stop')
    expect(parseSmsCommand('stop')).toBe('stop')
    expect(parseSmsCommand('Acha')).toBe('stop')
    expect(parseSmsCommand('SITISHA')).toBe('stop')
    expect(parseSmsCommand('  stop please ')).toBe('stop')
  })

  it('detects START (EN + SW)', () => {
    expect(parseSmsCommand('START')).toBe('start')
    expect(parseSmsCommand('anza')).toBe('start')
    expect(parseSmsCommand('Endelea')).toBe('start')
  })

  it('returns null for anything else', () => {
    expect(parseSmsCommand('hello')).toBeNull()
    expect(parseSmsCommand('asante')).toBeNull()
    expect(parseSmsCommand('')).toBeNull()
    // a word merely containing "stop" should not trigger (leading keyword only)
    expect(parseSmsCommand('unstoppable')).toBeNull()
  })
})
