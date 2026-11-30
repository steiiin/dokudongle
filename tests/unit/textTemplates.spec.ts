import { describe, expect, test, vi } from 'vitest'
import { SnippetService } from '@/services/text-assist/SnippetService'
import { TextAssistService } from '@/services/text-assist/TextAssistService'
import { emptyTextAssistState } from '@/services/text-assist/persistence'
import { templateInsertion, templatesForContext, type TextTemplate } from '@/services/text-assist/templates'
import type { TextInputSnapshot, TextInputChange, TextMutation } from '@/services/text-assist/types'

const snapshot = (text: string, start = text.length, end = start): TextInputSnapshot => ({
  text, selectionStart: start, selectionEnd: end, isComposing: false,
})
const apply = (text: string, mutation: TextMutation) => text.slice(0, mutation.start) + mutation.replacement + text.slice(mutation.end)
const plain: TextTemplate = { kind: 'template', id: 'remain', label: 'Verbleib vor Ort', text: 'Verbleib vor Ort' }
const location: TextTemplate = { kind: 'template', id: 'hospital', label: 'Zielklinik', text: 'Zielklinik ', followUp: 'locations' }

describe('template catalog and insertion', () => {
  test('exposes the starter menus in Situation and Verlauf', () => {
    expect(templatesForContext('situation')).toMatchObject([{
      kind: 'template', label: 'Bei Eintreffen', text: 'Bei Eintreffen ',
      followUp: { kind: 'words', words: [
        'sitzend', 'liegend', 'in Rückenlage', 'in Bauchlage', 'stehend',
        'in Stabiler Seitenlage', 'in Embryonalstellung', 'im Fahrzeug',
      ] },
    }])
    expect(templatesForContext('treatment.tasks')).toMatchObject([{
      kind: 'category', label: 'Ergebnis', children: [plain, location],
    }])
  })

  test.each([
    ['', 0, 0, 'Verbleib vor Ort'],
    ['Patient', 3, 3, 'Patient Verbleib vor Ort'],
    ['Patient Ende', 3, 3, 'Patient Verbleib vor Ort Ende'],
    ['Patient', 0, 0, 'Verbleib vor Ort Patient'],
    ['Patient', 7, 7, 'Patient Verbleib vor Ort'],
    ['Alt Ende', 0, 3, 'Verbleib vor Ort Ende'],
    ['Ärztin.', 2, 2, 'Ärztin Verbleib vor Ort.'],
    ['Jean-Luc', 5, 5, 'Jean-Luc Verbleib vor Ort'],
    ['eins\nzwei', 5, 5, 'eins\nVerbleib vor Ort zwei'],
  ])('inserts into %j at %i:%i', (text, start, end, expected) => {
    const mutation = templateInsertion(snapshot(text, start, end), plain)
    expect(apply(text, mutation)).toBe(expected)
    expect(mutation.cursor).toBe(mutation.start + mutation.replacement.length)
  })

  test('reserves a separated query before existing text', () => {
    const mutation = templateInsertion(snapshot('Ende', 0), location)
    expect(apply('Ende', mutation)).toBe('Zielklinik  Ende')
    expect(mutation.cursor).toBe('Zielklinik '.length)
  })
})

const setup = (prefix = 'Vorher Zielklinik ', suffix = ' nachher') => {
  const state = emptyTextAssistState()
  const service = new TextAssistService({
    initialize: async () => state, getState: () => state, scheduleSave: vi.fn(), saveNow: vi.fn(async () => undefined),
  })
  vi.spyOn(service.autocorrect, 'initialize').mockResolvedValue(undefined)
  const normal = vi.spyOn(service.suggestions, 'getSuggestions').mockResolvedValue([])
  const correct = vi.spyOn(service.autocorrect, 'correctAfterDelimiter').mockResolvedValue(null)
  const snap = (query: string) => snapshot(prefix + query + suffix, prefix.length + query.length)
  service.startLocationFollowUp('a', snap(''))
  const input = (before: string, after: string, options = {}) => {
    const change: TextInputChange = {
      sessionId: 'a', contextId: 'treatment.tasks', before: snap(before), after: snap(after),
      inputType: 'insertText', data: after.slice(before.length),
    }
    return service.processInput({ ...change, ...options })
  }
  const suggestions = (query = '') => service.getSuggestions('a', 'treatment.tasks', snap(query))
  return { service, state, prefix, suffix, snap, input, suggestions, normal, correct }
}

describe('bounded location follow-up', () => {
  test('uses editable locations and changes only the follow-up range', async () => {
    const { state, service, snap, suggestions, prefix, suffix } = setup()
    state.locationSnippets.push({ id: 'wache', trigger: '@', label: 'Wache West', replacement: 'RW West', keywords: ['ww'] })
    expect(await suggestions()).toHaveLength(5)
    const matches = await suggestions('ww')
    expect(matches).toHaveLength(1)
    const mutation = service.applySuggestion('a', 'treatment.tasks', snap('ww'), matches[0])!
    expect(apply(snap('ww').text, mutation)).toBe(prefix + 'RW West' + suffix)
    expect(await service.getSuggestions('a', 'treatment.tasks', snapshot(apply(snap('ww').text, mutation), mutation.cursor))).toEqual([])
    expect(service.applySuggestion('a', 'treatment.tasks', snap('ww'), matches[0])).toBeNull()
  })

  test.each([' ', ',', '\n'])('expands a unique query on %j and preserves its surroundings', async delimiter => {
    const { input, snap, prefix, suffix, normal, correct } = setup()
    const result = await input('radebe', 'radebe' + delimiter)
    expect(apply(snap('radebe' + delimiter).text, result.mutation!)).toBe(prefix + 'KH Radebeul' + delimiter + suffix)
    expect(correct).not.toHaveBeenCalled()
    expect(normal).toHaveBeenCalledOnce()
  })

  test.each(['rade', 'zzzz', ''])('keeps ambiguous, unmatched, or empty query %j on delimiter and ends the mode', async query => {
    const { input, normal, correct, suggestions } = setup()
    expect((await input(query, query + ' ')).mutation).toBeUndefined()
    expect(correct).not.toHaveBeenCalled()
    await suggestions()
    expect(normal).toHaveBeenCalledTimes(2)
  })

  test('suppresses ordinary corrections while filtering and preserves pasted text', async () => {
    const { input, normal, correct } = setup()
    expect((await input('', 'rade')).suggestions).toHaveLength(2)
    expect(normal).not.toHaveBeenCalled()
    expect(correct).not.toHaveBeenCalled()
    expect((await input('rade', 'radebe more', { inputType: 'insertFromPaste' })).mutation).toBeUndefined()
    expect(normal).toHaveBeenCalledOnce()
  })

  test.each(['move', 'select', 'boundary', 'release', 'cancel'])('cancels on %s', async action => {
    const { service, snap, suggestions, normal } = setup()
    const candidate = (await suggestions('radebe'))[0]
    if (action === 'move') service.invalidateSession('a', snapshot(snap('radebe').text, 0))
    if (action === 'select') service.invalidateSession('a', snapshot(snap('radebe').text, 18, 20))
    if (action === 'boundary') await service.processInput({
      sessionId: 'a', contextId: 'treatment.tasks', before: snap(''), after: snapshot('Vorher Zielklinik nachher', 17), inputType: 'deleteContentBackward', data: null,
    })
    if (action === 'release') service.releaseSession('a', snap('radebe'))
    if (action === 'cancel') service.cancelLocationFollowUp('a')
    expect(service.applySuggestion('a', 'treatment.tasks', snap('radebe'), candidate)).toBeNull()
    await suggestions()
    expect(normal).toHaveBeenCalled()
  })

  test('retains the range when moving within it and defers composition', async () => {
    const { service, snap, input, suggestions, normal } = setup()
    const composing = { ...snap('rade'), isComposing: true }
    expect((await input('', 'rade', { after: composing })).suggestions).toEqual([])
    service.invalidateSession('a', composing, true)
    expect(await service.getSuggestions('a', 'treatment.tasks', composing)).toEqual([])
    service.invalidateSession('a', snapshot(snap('rade').text, snap('ra').selectionStart))
    expect(await suggestions('radebe')).toHaveLength(1)
    expect((await input('radebe', 'radebe ', { inputType: 'insertCompositionText' })).mutation?.replacement).toBe('KH Radebeul')
    expect(normal).toHaveBeenCalledOnce()
  })

  test('does not cross sessions or accept stale requests and removed candidates', async () => {
    const { service, state, suggestions, snap, normal } = setup()
    await service.getSuggestions('b', 'treatment.tasks', snap(''))
    expect(normal).toHaveBeenCalledOnce()
    const candidate = (await suggestions('radebe'))[0]
    state.locationSnippets = []
    expect(service.applySuggestion('a', 'treatment.tasks', snap('radebe'), candidate)).toBeNull()
    const result = await service.processInput({
      sessionId: 'a', contextId: 'treatment.tasks', before: snap(''), after: snap(' '), inputType: 'insertText', data: ' ',
    }, {}, 'default', { isCurrent: () => false })
    expect(result).toEqual({ suggestions: [] })
    state.locationSnippets = emptyTextAssistState().locationSnippets
    expect(await suggestions('radebe')).toHaveLength(1)
    const pending = suggestions('radebe')
    service.cancelLocationFollowUp('a')
    service.startLocationFollowUp('a', snap(''))
    expect(await pending).toEqual([])
  })

  test('manual @ lookup remains available', () => {
    expect(new SnippetService().getSuggestions('Ziel @radebe', 12)).toMatchObject([{ replacement: 'KH Radebeul', start: 5 }])
  })
})

describe('custom template follow-ups', () => {
  const own = () => {
    const state = setup('Befund ', ' danach')
    state.service.startTemplateFollowUp('a', state.snap(''), { kind: 'words', words: ['wach', 'ansprechbar', 'wach und orientiert', ' schläfrig ', 'bewusstlos', 'stabil', 'wach'] })
    return state
  }
  test('adds a separator for follow-up templates without altering literal template whitespace', () => {
    const mutation = templateInsertion(snapshot('Ende', 0), { ...plain, text: 'Befund:', followUp: { kind: 'words', words: ['wach'] } })
    expect(apply('Ende', mutation)).toBe('Befund:  Ende')
    expect(mutation.cursor).toBe('Befund: '.length)
  })
  test('keeps list order for tied matches and inserts full phrases only in the bounded range', async () => {
    const { service, snap, suggestions, normal, prefix, suffix } = own()
    expect((await suggestions()).map(item => item.label)).toEqual(['wach', 'ansprechbar', 'wach und orientiert', 'schläfrig', 'bewusstlos'])
    const matches = await suggestions('wach')
    expect(matches.map(item => item.label)).toEqual(['wach', 'wach und orientiert'])
    const mutation = service.applySuggestion('a', 'situation', snap('wach'), matches[1])!
    expect(apply(snap('wach').text, mutation)).toBe(prefix + 'wach und orientiert' + suffix)
    expect(normal).not.toHaveBeenCalled()
    expect(service.applySuggestion('a', 'situation', snap('wach'), matches[1])).toBeNull()
  })
  test('completes a unique match on delimiter; leaves ambiguous queries and pastes alone', async () => {
    const first = own()
    expect((await first.input('ans', 'ans ')).mutation?.replacement).toBe('ansprechbar')
    expect(first.correct).not.toHaveBeenCalled()
    expect(first.normal).toHaveBeenCalledOnce()
    const ambiguous = own()
    expect((await ambiguous.input('wach', 'wach ')).mutation).toBeUndefined()
    expect(ambiguous.normal).toHaveBeenCalledOnce()
    const pasted = own()
    expect((await pasted.input('', 'ans mehr', { inputType: 'insertFromPaste' })).mutation).toBeUndefined()
    const pastedDelimiter = own()
    expect((await pastedDelimiter.input('ans', 'ans ', { inputType: 'insertFromPaste' })).mutation).toBeUndefined()
  })
  test('defers composition, isolates sessions, cancels outside its range and rejects earlier-session candidates', async () => {
    const { service, snap, suggestions, normal } = own()
    expect(await service.getSuggestions('a', 'situation', { ...snap(''), isComposing: true })).toEqual([])
    const candidate = (await suggestions('ans'))[0]
    expect(service.applySuggestion('b', 'situation', snap('ans'), candidate)).toBeNull()
    service.startTemplateFollowUp('a', snap(''), { kind: 'words', words: ['changed'] })
    expect(service.applySuggestion('a', 'situation', snap('ans'), candidate)).toBeNull()
    service.invalidateSession('a', snapshot(snap('').text, 0))
    expect(await suggestions('ans')).toEqual([])
    expect(normal).toHaveBeenCalledOnce()
  })
})
