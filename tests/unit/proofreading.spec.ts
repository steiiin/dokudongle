import { describe, expect, test, vi } from 'vitest'
import { segmentText, changedSegments, utf8RangeToUtf16, shouldCheckChange, changeAllowsAutoCorrection } from '@/services/proofreading/text'
import { getAutomaticReplacement } from '@/services/proofreading/policy'
import { ProofreadingSession } from '@/services/proofreading/ProofreadingSession'
import { ProofreadingManager } from '@/services/proofreading/ProofreadingManager'
import { adaptMatches } from '@/services/proofreading/matches'
import { TextAssistService } from '@/services/text-assist/TextAssistService'
import { emptyTextAssistState } from '@/services/text-assist/persistence'
import medical from '@/assets/dictionaries/medical-forms.json'
import type { ProofreadingIssue, ProofreadingRequest, ProofreadingResult } from '@/services/proofreading/types'
import type { TextInputChange, TextInputSnapshot } from '@/services/text-assist/types'

const snapshot = (text: string, cursor = text.length): TextInputSnapshot => ({ text, selectionStart: cursor, selectionEnd: cursor, isComposing: false })
const change = (before: string, after: string, inputType = 'insertText'): TextInputChange => ({
  sessionId: 'editor', contextId: 'situation', before: snapshot(before), after: snapshot(after), inputType, data: ' ',
})
const issue = (original = 'Patietn', replacements = ['Patient'], start = 0): ProofreadingIssue => ({
  start, end: start + original.length, original, replacements, ruleId: 'GERMAN_SPELLER_RULE', kind: 'spelling', message: 'Schreibweise prüfen', action: 'suggest',
})
const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve() }
// Suggestions observed with the bundled LingoTweaker 0.2.8 engine for "Schnerzen".
const schnerzenSuggestions = [
  'Gneisen', 'Scherzen', 'Schneisen', 'Schmerzen', 'Schwärzen', 'Schnäuzen', 'Schnäpsen',
  'Schwarzen', 'Schweren', 'Schnellen', 'Gleisen', 'Grenzen', 'Schnecken', 'Schneiden',
  'Scherben', 'Schwersten', 'Generälen', 'Genesen', 'Gnesen', 'Glänzen',
]

describe('proofreading ranges and encoding', () => {
  test.each([
    ['Pat. wach. Weiter.', ['Pat. wach.', ' Weiter.']],
    ['z. B. wach; müde', ['z. B. wach;', ' müde']],
    ['wach\r\nmüde', ['wach', 'müde']],
    ['Am 01.12.2026 um 3.5 Uhr.', ['Am 01.12.2026 um 3.5 Uhr.']],
    ['A. von Müller; 1,5 mg i. v.', ['A. von Müller;', ' 1,5 mg i. v.']],
    ['Was? Wach! Ja, jetzt: gut.', ['Was? Wach! Ja, jetzt: gut.']],
  ])('segments %s', (text, expected) => expect(segmentText(text).map(part => part.text)).toEqual(expected))
  test('keeps the left completed segment and checks a deleted boundary', () => {
    expect(changedSegments('wach müde', 'wach; müde').map(part => part.text)).toContain('wach;')
    expect(changedSegments('wach. müde.', 'wach müde.').map(part => part.text)).toEqual(['wach müde.'])
    expect(changedSegments('wach', 'wach\r\n')[0]).toMatchObject({ start: 0, end: 4, complete: true })
    expect(segmentText('Wach; müde')[1].startsSentence).toBe(false)
  })
  test('uses UTF-16 indices without splitting Unicode bytes or normalizing text', () => {
    expect(utf8RangeToUtf16('🙂 ä.', 5, 7)).toEqual({ start: 3, end: 4 })
    expect(utf8RangeToUtf16('a\u0308', 0, 3)).toEqual({ start: 0, end: 2 })
    for (const byte of [1, 2, 3, 6]) expect(() => utf8RangeToUtf16('🙂 ä.', 0, byte)).toThrow()
  })
  test('paste/deletion annotate, typed punctuation can correct, composition cannot', () => {
    for (const type of ['insertFromPaste', 'insertReplacementText', 'deleteContentBackward', 'historyUndo']) {
      expect(shouldCheckChange(change('x', 'Text.', type))).toBe(true)
      expect(changeAllowsAutoCorrection(change('x', 'Text.', type))).toBe(false)
    }
    expect(changeAllowsAutoCorrection(change('Text', 'Text,'))).toBe(true)
    const composing = change('x', 'Text '); composing.after.isComposing = true
    expect(shouldCheckChange(composing)).toBe(false)
  })
  test('adapts byte offsets and suppresses protocol abbreviation false positives', () => {
    const match = { range: { start: 5, end: 7 }, rule_id: 'GERMAN_SPELLER_RULE', message: '<b>Fehler</b>', suggestions: [{ value: 'a' }], issue_type: 'Misspelling', match_type: 'UnknownWord', category_id: 'TYPOS' }
    expect(adaptMatches({ text: '🙂 ä.', start: 10, end: 15, complete: true, startsSentence: true }, [match])[0]).toMatchObject({ start: 13, end: 14, original: 'ä', message: 'Fehler' })
    expect(adaptMatches(segmentText('Pat. wach')[0], [{ ...match, range: { start: 0, end: 3 } }])).toEqual([])
  })
})

describe('correction policy', () => {
  const context = { segmentComplete: true, medicalWords: new Set(medical.map(word => word.toLowerCase())) }
  test('corrects only a unique nearest spelling, irrespective of suggestion order', () => {
    expect(getAutomaticReplacement(issue('Patietn', ['Patin', 'Patient']), context)).toBe('Patient')
    expect(getAutomaticReplacement(issue('Feler', ['Fehler', 'Feder']), context)).toBeNull()
    expect(getAutomaticReplacement(issue('der', ['Der']), context)).toBe('Der')
    expect(getAutomaticReplacement(issue('krankehaus', ['kranke Haus', 'Krankenhaus']), context)).toBeNull()
  })
  test('resolves a spelling tie using medical vocabulary regardless of engine order', () => {
    for (const replacements of [schnerzenSuggestions, [...schnerzenSuggestions].reverse()]) {
      expect(getAutomaticReplacement(issue('Schnerzen', replacements), context)).toBe('Schmerzen')
    }
  })
  test('keeps unresolved medical and capitalization ties manual', () => {
    expect(getAutomaticReplacement(issue('Feler', ['Fehler', 'Feder']), {
      ...context, medicalWords: new Set(['fehler', 'feder']),
    })).toBeNull()
    expect(getAutomaticReplacement(issue('schnerzen', ['scherzen', 'schmerzen', 'Schmerzen']), context)).toBeNull()
    expect(getAutomaticReplacement(issue('schmerzen', ['Schmerzen', 'SCHMERZEN']), context)).toBeNull()
  })
  test('retains distance, casing, length and protected-word rules with medical preference', () => {
    expect(getAutomaticReplacement(issue('Feler', ['Fehler', 'Fieber']), {
      ...context, medicalWords: new Set(['fieber']),
    })).toBe('Fehler')
    expect(getAutomaticReplacement(issue('schnerzen', ['scherzen', 'schmerzen']), context)).toBe('schmerzen')
    expect(getAutomaticReplacement(issue('schmerzen', ['Scherzen', 'Schmerzen']), context)).toBe('Schmerzen')
    expect(getAutomaticReplacement(issue('Hert', ['Herz', 'Herd']), {
      ...context, medicalWords: new Set(['herz']),
    })).toBeNull()
    expect(getAutomaticReplacement(issue('SCHNERZEN', ['SCHERZEN', 'SCHMERZEN']), context)).toBeNull()
    expect(getAutomaticReplacement(issue('Schnerzen', schnerzenSuggestions), {
      ...context, userWords: new Set(['schnerzen']),
    })).toBeNull()
  })
  test.each(['Leberzirrhose', 'Schienung', 'Tremor', 'Reflux', 'keine', 'nicht', 'ASS', 'RR', '1,5 mg', 'i.v.'])('protects %s', word => {
    expect(getAutomaticReplacement(issue(word, [word + 's']), context)).toBeNull()
  })
  test('requires a completed segment for tested article and verb rules', () => {
    for (const finding of [
      { ...issue('Die Patient', ['Der Patient']), kind: 'grammar' as const, ruleId: 'SIMPLE_AGREEMENT_MAS' },
      { ...issue('sind', ['ist']), kind: 'grammar' as const, ruleId: 'DE_SUBJECT_VERB_AGREEMENT' },
    ]) {
      expect(getAutomaticReplacement(finding, context)).toBe(finding.replacements[0])
      expect(getAutomaticReplacement(finding, { ...context, segmentComplete: false })).toBeNull()
    }
    expect(getAutomaticReplacement({ ...issue('hat hat', ['hat, hat']), kind: 'grammar', ruleId: 'KOMMA_ZWISCHEN_HAUPT_UND_NEBENSATZ_2' }, context)).toBeNull()
  })
})

function editor() {
  let current = snapshot('')
  let issues: ProofreadingIssue[] = []
  const requests: { request: ProofreadingRequest; resolve(result: ProofreadingResult): void }[] = []
  const reject = vi.fn()
  const words = { medical, user: [] as string[] }
  const session = new ProofreadingSession({ id: 'editor', snapshot: () => current,
    apply: value => { current = value }, publish: value => { issues = value }, words: () => words, reject,
    check: request => new Promise(resolve => requests.push({ request, resolve })),
  })
  session.configure(true, 0)
  return {
    session, requests, words, reject, get current() { return current }, get issues() { return issues },
    type(before: string, after: string, type = 'insertText') { current = snapshot(after); session.change(change(before, after, type)) },
    result(index: number, findings: ProofreadingIssue[]) { requests[index].resolve({ ...requests[index].request, issues: findings }) },
  }
}
describe('editor scheduling and transactions', () => {
  test('ranks medical suggestions first for pasted text while retaining selectable alternatives', async () => {
    const e = editor(); e.type('', 'Schnerzen ', 'insertFromPaste')
    e.result(0, [issue('Schnerzen', schnerzenSuggestions)]); await flush()
    expect(e.current.text).toBe('Schnerzen ')
    expect(e.issues[0].replacements.slice(0, 2)).toEqual(['Schmerzen', 'Scherzen'])
    expect(e.issues[0].replacements).toEqual(expect.arrayContaining(schnerzenSuggestions))
    expect(e.session.replace(e.issues[0], 'Scherzen')).toBe(true)
    expect(e.current.text).toBe('Scherzen ')
  })
  test('autocorrects a medical tie at word completion and respects undo rejection', async () => {
    const e = editor(); e.type('Schnerzen', 'Schnerzen ')
    e.result(0, [issue('Schnerzen', schnerzenSuggestions)]); await flush()
    expect(e.current.text).toBe('Schmerzen ')
    expect(e.current.selectionStart).toBe('Schmerzen '.length)
    expect(e.session.undo()).toBe(true)
    expect(e.current.text).toBe('Schnerzen ')
    e.result(1, [issue('Schnerzen', schnerzenSuggestions)]); await flush()
    e.type('Schnerzen ', 'Schnerzen .')
    e.result(2, [issue('Schnerzen', schnerzenSuggestions)]); await flush()
    expect(e.current.text).toBe('Schnerzen .')
    expect(e.reject).toHaveBeenCalledWith(expect.objectContaining({ original: 'Schnerzen' }), 'Schmerzen')
  })
  test('preserves closer general candidates and engine order for remaining ties', async () => {
    const e = editor(); e.words.medical = ['Fieber']
    e.type('', 'Feler ', 'insertFromPaste')
    e.result(0, [issue('Feler', ['Fieber', 'Feder', 'Fehler'])]); await flush()
    expect(e.issues[0].replacements).toEqual(['Feder', 'Fehler', 'Fieber'])
    expect(e.issues[0].action).toBe('suggest')
  })
  test('ranks lowercase medical variants without resolving casing ambiguity automatically', async () => {
    const e = editor(); e.type('schnerzen', 'schnerzen ')
    e.result(0, [issue('schnerzen', ['scherzen', 'schmerzen'])]); await flush()
    expect(e.current.text).toBe('schnerzen ')
    expect(e.issues[0].replacements).toEqual(['schmerzen', 'Schmerzen', 'scherzen'])
    expect(e.issues[0].action).toBe('suggest')
  })
  test.each(['Scherzen', 'Schmerzen'])('preserves correctly spelled %s', async word => {
    const e = editor(); e.type(word, `${word} `)
    e.result(0, []); await flush()
    expect(e.current.text).toBe(`${word} `)
    expect(e.issues).toEqual([])
  })
  test('coalesces requests and rejects stale text even after returning to the same spelling', async () => {
    const e = editor(); e.type('Patietn', 'Patietn '); e.type('Patietn ', 'Patietn .'); e.type('Patietn .', 'Patietn ')
    expect(e.requests).toHaveLength(1)
    e.result(0, [issue()]); await flush()
    expect(e.current.text).toBe('Patietn '); expect(e.requests).toHaveLength(2)
    e.result(1, [issue()]); await flush()
    expect(e.current.text).toBe('Patietn ') // The last edit deleted punctuation: annotate only.
    expect(e.issues).toHaveLength(1)
  })
  test('applies compatible changes as one transaction and does not immediately recorrect undo', async () => {
    const e = editor(); e.type('Patietn Patietn', 'Patietn Patietn ')
    e.result(0, [issue(), issue('Patietn', ['Patient'], 8)]); await flush()
    expect(e.current.text).toBe('Patient Patient ')
    expect(e.current.selectionStart).toBe(16)
    expect(e.session.undo()).toBe(true)
    expect(e.current.text).toBe('Patietn Patietn ')
    e.result(1, []); await flush()
    e.type('Patietn Patietn ', 'Patietn Patietn .')
    // Drain the pending annotation before the latest typed-trigger request.
    e.result(2, [issue()]); await flush()
    e.result(3, [issue(), issue('Patietn', ['Patient'], 8)]); await flush()
    expect(e.current.text).toBe('Patietn Patietn .')
    expect(e.reject).toHaveBeenCalledTimes(2)
  })
  test('accepts user phrases, suggests medical words and refuses stale popovers', async () => {
    const e = editor(); e.words.user.push('Morbus Eigenwort')
    e.type('', 'Morbus Eigenwort Schienugn ', 'insertFromPaste')
    e.result(0, [issue('Eigenwort', [], 7), issue('Schienugn', [], 17)]); await flush()
    expect(e.issues).toHaveLength(1)
    expect(e.issues[0].replacements).toContain('Schienung')
    const finding = e.issues[0]
    e.type(e.current.text, 'Anderer Text', 'insertFromPaste')
    expect(e.session.replace(finding, 'Schienung')).toBe(false)
  })
  test('invalidates active results on mode change and ignores overlapping automatic edits', async () => {
    const e = editor(); e.type('Patietn', 'Patietn ')
    e.session.configure(false, 1); e.result(0, [issue()]); await flush()
    expect(e.current.text).toBe('Patietn '); expect(e.issues).toEqual([])
    e.session.configure(true, 2); e.type('Patietn ', 'Patietn .')
    e.result(1, [issue(), issue()]); await flush()
    expect(e.current.text).toBe('Patietn .')
  })
  test('does not autocorrect the unchanged right segment after inserting a semicolon', async () => {
    const e = editor(); e.type('Wach Patietn', 'Wach; Patietn')
    e.result(0, [issue('Patietn', ['Patient'], 6)]); await flush()
    expect(e.current.text).toBe('Wach; Patietn')
  })
  test('keeps grammar findings inside medical abbreviations as suggestions', async () => {
    const e = editor(); e.type('Pat. wach', 'Pat. wach.')
    e.result(0, [{ ...issue('Pat', ['pat']), kind: 'grammar', ruleId: 'DE_CASE' }]); await flush()
    expect(e.current.text).toBe('Pat. wach.')
    expect(e.issues[0].action).toBe('suggest')
  })
})

test('lightweight assistance initializes and expands shortcuts without a spelling engine', async () => {
  const state = emptyTextAssistState()
  const service = new TextAssistService({ initialize: async () => state, getState: () => state, saveNow: async () => undefined, scheduleSave: vi.fn() })
  await service.initialize()
  expect(service.autocorrect).toBeUndefined()
  expect((await service.processInput(change('lt', 'lt '))).mutation?.replacement).toContain('laut')
})

test('the manager shares initialization and disposes/retries failed engines', async () => {
  const engine = { initialize: vi.fn().mockResolvedValue(undefined), check: vi.fn(), dispose: vi.fn() }
  const factory = vi.fn(() => engine)
  const manager = new ProofreadingManager(factory)
  await Promise.all([manager.initialize(), manager.initialize()])
  expect(factory).toHaveBeenCalledTimes(1)
  manager.dispose(); expect(engine.dispose).toHaveBeenCalledOnce()
  engine.initialize.mockRejectedValueOnce(new Error('offline'))
  await expect(manager.initialize()).rejects.toThrow('offline')
  expect(manager.state.status).toBe('error')
  manager.dispose(); await manager.initialize(); expect(manager.state.status).toBe('ready')
})
