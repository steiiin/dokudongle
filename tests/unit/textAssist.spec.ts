import { beforeAll, describe, expect, test, vi } from 'vitest'
import { AutocorrectService } from '@/services/text-assist/AutocorrectService'
import { ConservativeCorrectionPolicy } from '@/services/text-assist/CorrectionPolicy'
import { SnippetService } from '@/services/text-assist/SnippetService'
import { ShortcutReplacementService } from '@/services/text-assist/ShortcutReplacementService'
import { TextAssistService } from './helpers/LegacyTextAssistService'
import { TextLearningService } from '@/services/text-assist/TextLearningService'
import { emptyTextAssistState, type TextAssistStateRepositoryLike } from '@/services/text-assist/persistence'
import { isCompletionDelimiter, wordAroundCursor } from '@/services/text-assist/text'
import medicalAutocorrectAudit from './fixtures/medical-autocorrect.json'
import type {
  ImeDictionary,
  TextAssistPersistedState,
  TextInputChange,
  TextInputSnapshot,
  TextMutation,
} from '@/services/text-assist/types'

class MemoryRepository implements TextAssistStateRepositoryLike {
  state: TextAssistPersistedState = emptyTextAssistState()
  saveNow = vi.fn(async () => undefined)
  scheduleSave = vi.fn()
  async initialize() { return this.state }
  getState() { return this.state }
}

const snapshot = (text: string, cursor = text.length, isComposing = false): TextInputSnapshot => ({
  text,
  selectionStart: cursor,
  selectionEnd: cursor,
  isComposing,
})

const change = (
  sessionId: string,
  beforeText: string,
  afterText: string,
  cursor = afterText.length,
  isComposing = false,
): TextInputChange => ({
  sessionId,
  contextId: 'situation',
  before: snapshot(beforeText, beforeText.length, isComposing),
  after: snapshot(afterText, cursor, isComposing),
  inputType: 'insertText',
  data: afterText[cursor - 1] ?? null,
})

const applyMutation = (text: string, mutation: TextMutation): string =>
  text.slice(0, mutation.start) + mutation.replacement + text.slice(mutation.end)

describe('autocorrect suggestion lookup', () => {
  const setup = (suggestions: Record<string, string[]> = {}, correct = false) => {
    const spell = {
      initialize: vi.fn(async () => undefined),
      correct: vi.fn(async () => correct),
      suggest: vi.fn(async (word: string) => suggestions[word] ?? []),
      addWord: vi.fn(async () => undefined),
      rebuild: vi.fn(async () => undefined),
      dispose: vi.fn(async () => undefined),
    }
    return { spell, service: new AutocorrectService(new MemoryRepository(), undefined, spell) }
  }

  test('merges suggestions in lookup order and deduplicates before limiting', async () => {
    const { service } = setup({
      patinet: ['paletti', 'paletti'],
      Patinet: ['paletti', 'Patient', 'PATIENT', 'Patin et'],
    })
    const candidates = await service.getSpellingCandidates('patinet', 3)
    expect(candidates.map(candidate => candidate.replacement)).toEqual(['paletti', 'Patient', 'PATIENT'])
    expect(candidates.every(candidate => candidate.original === 'patinet')).toBe(true)
  })

  test('duplicate suggestions and local words do not make a correction ambiguous', async () => {
    const { service } = setup({
      krankehaus: ['Krankenhaus', 'Krankenhaus'],
      Krankehaus: ['Krankenhaus'],
    })
    const result = await service.correctAfterDelimiter(
      change('duplicate', 'krankehaus', 'krankehaus '), ['Krankenhaus'],
    )
    expect(result?.mutation.replacement).toBe('Krankenhaus')
  })

  test('rejects equally close candidates from the combined lookups', async () => {
    const { service } = setup({ abcdef: ['abcdeg'], Abcdef: ['Abcdeh'] })
    expect(await service.correctAfterDelimiter(change('ambiguous', 'abcdef', 'abcdef '))).toBeNull()
  })

  test('keeps differently cased candidates distinct for ambiguity checks', async () => {
    const { service } = setup({ beispiel: ['Beispiel'], Beispiel: ['BEISPIEL'] })
    expect(await service.correctAfterDelimiter(change('case-ambiguous', 'beispiel', 'beispiel '))).toBeNull()
  })

  test.each(['morgen', 'Patient'])('does not query suggestions for correct word %s', async word => {
    const { service, spell } = setup({}, true)
    expect(await service.getSpellingCandidates(word)).toEqual([])
    expect(await service.correctAfterDelimiter(change('valid', word, `${word} `))).toBeNull()
    expect(spell.suggest).not.toHaveBeenCalled()
  })

  test.each(['Patinet', 'PATINET'])('queries an uppercase initial only once per operation: %s', async word => {
    const { service, spell } = setup()
    await service.getSpellingCandidates(word)
    expect(spell.suggest.mock.calls).toEqual([[word]])
    spell.suggest.mockClear()
    await service.correctAfterDelimiter(change('uppercase', word, `${word} `))
    expect(spell.suggest.mock.calls).toEqual([[word]])
  })

  test('discards obsolete spelling results without registering an undo correction', async () => {
    const { service, spell } = setup()
    let finish!: (value: string[]) => void
    const pending = new Promise<string[]>(resolve => { finish = resolve })
    spell.suggest.mockImplementation(() => pending)
    let current = true
    const result = service.correctAfterDelimiter(change('obsolete', 'patinet', 'patinet '), [], () => current)
    await vi.waitFor(() => expect(spell.suggest).toHaveBeenCalled())
    current = false
    finish(['Patient'])
    expect(await result).toBeNull()
    expect(service.tryUndo('obsolete', snapshot('Patient '))).toBeNull()
  })

  test('capitalizes an umlaut while preserving the rest of the input', async () => {
    const { service, spell } = setup()
    await service.getSpellingCandidates('äRztin')
    expect(spell.suggest.mock.calls).toEqual([['äRztin'], ['ÄRztin']])
  })
})

describe('conservative correction policy', () => {
  const policy = new ConservativeCorrectionPolicy()

  test('rejects equal-distance ambiguous candidates', () => {
    expect(policy.choose('Schmerzne', ['Schmerze', 'Schmerzen', 'Schmerzte'])).toBeNull()
  })

  test('allows one preferred medical candidate to resolve a tie', () => {
    const preferred = new Set(['schmerzen'])
    expect(policy.choose('Schmerzne', ['Schmerze', 'Schmerzen', 'Schmerzte'], preferred)?.replacement).toBe('Schmerzen')
  })

  test('accepts one case-only candidate with full confidence', () => {
    expect(policy.choose('krankenhaus', ['Krankenhaus', '-krankenhaus'])).toEqual({
      original: 'krankenhaus',
      replacement: 'Krankenhaus',
      confidence: 1,
    })
  })

  test('rejects ambiguous case-only candidates', () => {
    expect(policy.choose('beispiel', ['Beispiel', 'BEISPIEL'])).toBeNull()
  })
})

describe('typing word boundaries', () => {
  test('finds the complete word around the caret, including multiline and joined words', () => {
    expect(wordAroundCursor('Alpha\nNot-Arzt Ende', 8)).toEqual({
      word: 'Not-Arzt',
      start: 6,
      end: 14,
    })
    expect(wordAroundCursor('Alpha\nNot-Arzt Ende', 13)?.word).toBe('Not-Arzt')
    expect(wordAroundCursor('Alpha, Ende', 6)).toBeNull()
  })

  test('treats whitespace and Unicode punctuation as completion delimiters but not word joiners', () => {
    for (const delimiter of [' ', '\n', '.', ',', ';', ':', '!', '?', ')', '„', '𐄀']) {
      expect(isCompletionDelimiter(delimiter)).toBe(true)
    }
    for (const joiner of ['-', "'", '’']) {
      expect(isCompletionDelimiter(joiner)).toBe(false)
    }
    expect(isCompletionDelimiter('a')).toBe(false)
  })
})

describe('shortcut replacements', () => {
  test('replaces the configured shortcut after space or punctuation', () => {
    const shortcuts = new ShortcutReplacementService()
    const afterSpace = shortcuts.replaceAfterDelimiter(change('shortcut-space', 'lt', 'lt '))
    expect(afterSpace).toEqual({ start: 0, end: 2, replacement: 'laut', cursor: 5 })
    expect(applyMutation('lt ', afterSpace!)).toBe('laut ')

    const afterPunctuation = shortcuts.replaceAfterDelimiter({
      sessionId: 'shortcut-punctuation',
      contextId: 'situation',
      before: snapshot('Ziel lt danach', 7),
      after: snapshot('Ziel lt, danach', 8),
      inputType: 'insertText',
      data: ',',
    })
    expect(afterPunctuation).toEqual({ start: 5, end: 7, replacement: 'laut', cursor: 10 })
    expect(applyMutation('Ziel lt, danach', afterPunctuation!)).toBe('Ziel laut, danach')
  })

  test('matches complete shortcuts regardless of casing', () => {
    const shortcuts = new ShortcutReplacementService()
    for (const typed of ['lt', 'Lt', 'LT']) {
      expect(shortcuts.replaceAfterDelimiter(change(`case-${typed}`, typed, `${typed} `)))
        .toMatchObject({ replacement: 'laut' })
    }
    for (const typed of ['halt', 'unbekannt']) {
      expect(shortcuts.replaceAfterDelimiter(change(`exact-${typed}`, typed, `${typed} `))).toBeNull()
    }
  })

  test('does not replace selections or text composed by an IME', () => {
    const shortcuts = new ShortcutReplacementService()
    expect(shortcuts.replaceAfterDelimiter({
      ...change('shortcut-selection', 'lt', 'lt '),
      before: { ...snapshot('lt'), selectionStart: 0, selectionEnd: 2 },
    })).toBeNull()
    expect(shortcuts.replaceAfterDelimiter(change('shortcut-ime', 'lt', 'lt ', 3, true))).toBeNull()
  })
})

describe('automatic-only text assist', () => {
  test('uses additional words as local accepted spellings and preferred correction targets', async () => {
    const service = new TextAssistService(new MemoryRepository())
    const dictionary = { words: [' DokuDongle ', '', 'DOKUDONGLE', 'two words'] }

    const exact = await service.processAutomaticInput(
      change('local-exact', 'DokuDongle', 'DokuDongle '),
      dictionary,
    )
    expect(exact).toBeNull()

    const casing = await service.processAutomaticInput(
      change('local-casing', 'dokudongle', 'dokudongle '),
      dictionary,
    )
    expect(casing).toMatchObject({ replacement: 'DokuDongle', cursor: 11 })

    const typo = await service.processAutomaticInput(
      change('local-typo', 'DokuDongel', 'DokuDongel '),
      dictionary,
    )
    expect(typo).toMatchObject({ replacement: 'DokuDongle', cursor: 11 })

    const withoutDictionary = await service.processAutomaticInput(
      change('local-isolation', 'DokuDongel', 'DokuDongel '),
    )
    expect(withoutDictionary).toBeNull()
  })

  test('keeps custom shortcuts local, lets them override defaults, and undoes without persistence', async () => {
    const repository = new MemoryRepository()
    const service = new TextAssistService(repository)
    const dictionary = { shortcuts: { dd: 'DokuDongle', lt: 'gemäß', empty: ' ' } }

    const custom = await service.processAutomaticInput(change('local-shortcut', 'dd', 'dd '), dictionary)
    expect(custom).toEqual({ start: 0, end: 2, replacement: 'DokuDongle', cursor: 11 })
    const expanded = applyMutation('dd ', custom!)
    const undone = service.handleAutomaticBackspace('local-shortcut', snapshot(expanded))
    expect(undone).toEqual({ start: 0, end: 11, replacement: 'dd', cursor: 2 })

    const overridden = await service.processAutomaticInput(change('override-shortcut', 'lt', 'lt '), dictionary)
    expect(overridden?.replacement).toBe('gemäß')

    const isolated = await service.processAutomaticInput(change('isolated-shortcut', 'dd', 'dd '))
    expect(isolated).toBeNull()
    expect(repository.state.rejectedCorrections).toEqual([])
    expect(repository.state.userDictionary).toEqual([])
    expect(repository.saveNow).not.toHaveBeenCalled()
  })
})

describe('IME autocorrect flags', () => {
  test.each(['interactive', 'automatic'])('capitalizes live and expands case-insensitive shortcuts in the %s entry point', async mode => {
    const service = new TextAssistService(new MemoryRepository())
    const dictionary: ImeDictionary = { autocorrect: ['capitalize'] }
    let text = ''
    for (const [inserted, expected] of [
      ['h', 'H'], ['a', 'Ha'], [' ', 'HA '], ['w', 'HA W'], ['o', 'HA Wo'],
      [' ', 'HA Wo '], ['p', 'HA Wo P'], ['a', 'HA Wo Pa'], ['t', 'HA Wo Pat'],
      ['.', 'HA Wo Patient.'],
    ]) {
      const input = change('live-sequence', text, text + inserted)
      const mutation = mode === 'interactive'
        ? (await service.processInput(input, dictionary)).mutation
        : await service.processAutomaticInput(input, dictionary)
      text = mutation ? applyMutation(input.after.text, mutation) : input.after.text
      expect(text).toBe(expected)
    }
  })

  test('uses the last normalized local shortcut ahead of the stored shortcuts', async () => {
    const repository = new MemoryRepository()
    repository.state.shortcutReplacements = { pat: 'First', PAT: 'Stored' }
    const service = new TextAssistService(repository)
    expect(await service.processAutomaticInput(change('stored', 'Pat', 'Pat ')))
      .toMatchObject({ replacement: 'Stored' })
    const mutation = await service.processAutomaticInput(change('local', 'PAT', 'PAT,'), {
      shortcuts: { Pat: 'First local', pat: 'Second local', ' Pat ': 'Last local' },
    })
    expect(mutation).toMatchObject({ replacement: 'Last local' })
    expect(applyMutation('PAT,', mutation!)).toBe('Last local,')
  })

  test.each(['interactive', 'automatic'])('keeps a live capitalization undone while continuing the same word (%s)', async mode => {
    const service = new TextAssistService(new MemoryRepository())
    const dictionary: ImeDictionary = { autocorrect: ['capitalize'] }
    const process = async (before: string, after: string) => {
      const input = change('live-undo', before, after)
      const mutation = mode === 'interactive'
        ? (await service.processInput(input, dictionary)).mutation
        : await service.processAutomaticInput(input, dictionary)
      return mutation ? applyMutation(after, mutation) : after
    }
    const undo = (text: string) => mode === 'interactive'
      ? service.handleBackspace('live-undo', snapshot(text))
      : service.handleAutomaticBackspace('live-undo', snapshot(text))
    expect(await process('', 'w')).toBe('W')
    expect(applyMutation('W', undo('W')!)).toBe('w')
    expect(undo('w')).toBeNull()
    expect(await process('w', 'wo')).toBe('wo')
    expect(await process('wo', 'wo ')).toBe('wo ')
    expect(await process('wo ', 'wo m')).toBe('wo M')
  })

  test('capitalizes the completed field prefix and preserves delimiters, suffixes, and carets', async () => {
    const service = new TextAssistService(new MemoryRepository())
    const dictionary = {
      autocorrect: ['unknown', 'capitalize', 'capitalize'],
    } as unknown as ImeDictionary
    const atEnd = await service.processAutomaticInput(
      change('capitalize-end', '  max', '  max '),
      dictionary,
    )

    expect(atEnd).toEqual({ start: 0, end: 5, replacement: 'Max', cursor: 4 })
    expect(applyMutation('  max ', atEnd!)).toBe('Max ')

    const inMiddle = await service.processAutomaticInput({
      sessionId: 'capitalize-middle',
      contextId: 'contact.name',
      before: snapshot('max Rest', 3),
      after: snapshot('max, Rest', 4),
      inputType: 'insertText',
      data: ',',
    }, { autocorrect: ['capitalize'] })

    expect(inMiddle).toEqual({ start: 0, end: 3, replacement: 'Max', cursor: 4 })
    expect(applyMutation('max, Rest', inMiddle!)).toBe('Max, Rest')
  })

  test('formats a completed telephone prefix with the legacy grouping', async () => {
    const service = new TextAssistService(new MemoryRepository())
    const mutation = await service.processAutomaticInput(
      change('phone', '0151-1234567', '0151-1234567 '),
      { autocorrect: ['phone'] },
    )

    expect(mutation).toEqual({ start: 0, end: 12, replacement: '0151 123 4567', cursor: 14 })
    expect(applyMutation('0151-1234567 ', mutation!)).toBe('0151 123 4567 ')
  })

  test('composes shortcut replacement with configured field normalization', async () => {
    const service = new TextAssistService(new MemoryRepository())
    const mutation = await service.processAutomaticInput(
      change('shortcut-capitalize', 'dd', 'dd '),
      {
        shortcuts: { dd: 'dokuDongle' },
        autocorrect: ['capitalize'],
      },
    )

    expect(mutation).toEqual({ start: 0, end: 2, replacement: 'DokuDongle', cursor: 11 })
    expect(applyMutation('dd ', mutation!)).toBe('DokuDongle ')
  })

  test('immediate Backspace restores the exact pre-transform text and invalidation disables undo', async () => {
    const service = new TextAssistService(new MemoryRepository())
    const mutation = await service.processAutomaticInput(
      change('profile-undo', '  max', '  max '),
      { autocorrect: ['capitalize'] },
    )
    const corrected = applyMutation('  max ', mutation!)

    const undo = service.handleAutomaticBackspace('profile-undo', snapshot(corrected))
    expect(undo).toEqual({ start: 0, end: 4, replacement: '  max', cursor: 5 })
    expect(applyMutation(corrected, undo!)).toBe('  max')
    expect(service.handleAutomaticBackspace('profile-undo', snapshot('  max'))).toBeNull()

    const invalidatedMutation = await service.processAutomaticInput(
      change('profile-invalidated', 'max', 'max '),
      { autocorrect: ['capitalize'] },
    )
    const invalidatedText = applyMutation('max ', invalidatedMutation!)
    service.invalidateAutomaticSession('profile-invalidated')
    expect(service.handleAutomaticBackspace('profile-invalidated', snapshot(invalidatedText))).toBeNull()
  })

  test('applies flags without a delimiter but not during composition or selection replacement', async () => {
    const service = new TextAssistService(new MemoryRepository())
    const dictionary = { autocorrect: ['capitalize'] as const }

    expect(await service.processAutomaticInput(change('no-delimiter', 'ma', 'max'), dictionary))
      .toMatchObject({ replacement: 'Max', cursor: 3 })
    expect(await service.processAutomaticInput(change('composing', 'max', 'max ', 4, true), dictionary)).toBeNull()
    expect(await service.processAutomaticInput({
      ...change('selection', 'max', 'max '),
      before: { ...snapshot('max'), selectionStart: 0, selectionEnd: 3 },
    }, dictionary)).toBeNull()
  })
})

describe('text assist integration', () => {
  const repository = new MemoryRepository()
  const service = new TextAssistService(repository)

  beforeAll(async () => {
    await service.initialize()
  })

  test.each(medicalAutocorrectAudit.fixes)(
    'preserves medical term $word instead of $previousReplacement',
    async ({ word }) => {
      for (const delimiter of [' ', '.', ',']) {
        const sessionId = `medical-regression-${word}-${delimiter}`
        const before = `Befund: ${word}`
        const input = change(sessionId, before, before + delimiter)
        const update = await service.processInput(input)
        expect(update.mutation, `${word}${delimiter}`).toBeUndefined()
        expect(await service.processAutomaticInput(input), `${word}${delimiter}`).toBeNull()
      }
    },
  )

  test.each(['hausnitruf', 'Hausnitruf'])('corrects %s to Hausnotruf after a delimiter', async typed => {
    for (const delimiter of [' ', '.', ',']) {
      const input = change(`hausnotruf-${typed}-${delimiter}`, typed, typed + delimiter)
      const update = await service.processInput(input)
      expect(update.mutation).toMatchObject({ replacement: 'Hausnotruf' })
      expect(applyMutation(input.after.text, update.mutation!)).toBe(`Hausnotruf${delimiter}`)
      expect(await service.processAutomaticInput(input)).toMatchObject({ replacement: 'Hausnotruf' })
    }
    expect(service.autocorrect.isMedicalWord('Hausnotruf')).toBe(true)
  })

  test('rejects Hausmitruf and excludes it from spelling candidates', async () => {
    for (const word of ['Hausmitruf', 'hausmitruf', 'HAUSMITRUF']) {
      expect(await service.autocorrect.isCorrect(word), word).toBe(false)
    }
    for (const typed of ['hausnitruf', 'Hausnitruf']) {
      const candidates = await service.autocorrect.getSpellingCandidates(typed, Number.POSITIVE_INFINITY)
      expect(candidates.map(candidate => candidate.replacement)).toContain('Hausnotruf')
      expect(candidates.map(candidate => candidate.replacement)).not.toContain('Hausmitruf')
    }
  })

  test.each([
    'Hausnotruf', 'Hausnotrufe', 'Hausnotrufen', 'Hausnotrufs', 'Hausnotrufes',
    'Haus', 'mit', 'Ruf', 'Notruf',
  ])('preserves valid word %s after excluding Hausmitruf', async word => {
    expect(await service.autocorrect.isCorrect(word)).toBe(true)
    const input = change(`hausnotruf-valid-${word}`, word, `${word} `)
    expect((await service.processInput(input)).mutation).toBeUndefined()
    expect(await service.processAutomaticInput(input)).toBeNull()
  })

  test('preserves medical regression words and their plurals after rebuilding user words', async () => {
    await service.autocorrect.rebuildUserWords()
    for (const word of ['Schienung', 'Schienungen', 'Leberzirrhose', 'Leberzirrhosen']) {
      for (const delimiter of [' ', '.', ',']) {
        const input = change(`medical-rebuilt-${word}-${delimiter}`, word, word + delimiter)
        expect((await service.processInput(input)).mutation).toBeUndefined()
        expect(await service.processAutomaticInput(input)).toBeNull()
      }
    }
  })

  test.each([' ', '.', ','])('only capitalizes schienung before delimiter %j', async delimiter => {
    const input = change(`schienung-case-${delimiter}`, 'schienung', `schienung${delimiter}`)
    const update = await service.processInput(input)
    expect(update.mutation).toMatchObject({ replacement: 'Schienung' })
    expect(applyMutation(input.after.text, update.mutation!)).toBe(`Schienung${delimiter}`)
    expect(await service.processAutomaticInput(input)).toMatchObject({ replacement: 'Schienung' })
  })

  test.each([' ', '.', ','])('only capitalizes leberzirrhose before delimiter %j', async delimiter => {
    const input = change(`leberzirrhose-case-${delimiter}`, 'leberzirrhose', `leberzirrhose${delimiter}`)
    const update = await service.processInput(input)
    expect(update.mutation).toMatchObject({ replacement: 'Leberzirrhose' })
    expect(applyMutation(input.after.text, update.mutation!)).toBe(`Leberzirrhose${delimiter}`)
    expect(await service.processAutomaticInput(input)).toMatchObject({ replacement: 'Leberzirrhose' })
  })

  test.each([
    ['KoP', 'KoPlaWu'],
    ['Demenz', 'Demenz-WG'],
    ['Demenz', 'DemenzWG'],
  ])('offers medical completion for %s without Hunspell flags', async (prefix, word) => {
    const suggestions = await service.getSuggestions('medical-completion', 'situation', snapshot(prefix))
    expect(suggestions).toEqual(expect.arrayContaining([
      expect.objectContaining({ source: 'medical', label: word, replacement: word }),
    ]))
    expect(service.autocorrect.isMedicalWord(word)).toBe(true)
    expect(service.autocorrect.getMedicalWords().every(entry => !entry.includes('/'))).toBe(true)
  })

  test('corrects supported German and medical typos only after a delimiter', async () => {
    const german = await service.processInput(change('german', 'Krankehaus', 'Krankehaus '))
    expect(german.mutation).toMatchObject({ replacement: 'Krankenhaus', cursor: 12 })
    expect(applyMutation('Krankehaus ', german.mutation!)).toBe('Krankenhaus ')

    const medical = await service.processInput(change('medical', 'Patietn', 'Patietn '))
    expect(medical.mutation).toMatchObject({ replacement: 'Patient', cursor: 8 })
    expect(applyMutation('Patietn ', medical.mutation!)).toBe('Patient ')

    const valid = await service.processInput(change('valid', 'Patient', 'Patient '))
    expect(valid.mutation).toBeUndefined()
  })

  test('leaves removed or ambiguous medical terms unchanged', async () => {
    for (const term of ['Tachykardje', 'Tachykardie']) {
      const update = await service.processInput(change(`unsupported-${term}`, term, `${term} `))
      expect(update.mutation).toBeUndefined()
    }
  })

  test('prefers the newly included medical spelling Schmerzen', async () => {
    const update = await service.processInput(change('medical-schmerzen', 'Schmerzne', 'Schmerzne '))
    expect(update.mutation?.replacement).toBe('Schmerzen')
  })

  test.each(['patinet', 'Patinet'])('corrects %s with Hunspell and restores it on Backspace', async typed => {
    const localService = new TextAssistService(new MemoryRepository())
    const sessionId = `typo-case-${typed}`
    const update = await localService.processInput(change(sessionId, typed, `${typed} `))
    expect(update.mutation).toEqual({ start: 0, end: 7, replacement: 'Patient', cursor: 8 })
    const corrected = applyMutation(`${typed} `, update.mutation!)
    expect(corrected).toBe('Patient ')
    const undo = localService.handleBackspace(sessionId, snapshot(corrected))
    expect(undo).toMatchObject({ replacement: typed, cursor: 7 })
    expect(applyMutation(corrected, undo!)).toBe(typed)
  })

  test('offers Patient for a lowercase typo using Hunspell', async () => {
    const candidates = await service.autocorrect.getSpellingCandidates('patinet')
    expect(candidates).toEqual(expect.arrayContaining([
      expect.objectContaining({ original: 'patinet', replacement: 'Patient' }),
    ]))
  })

  test('preserves punctuation, suffix and caret when correcting a lowercase typo', async () => {
    const update = await service.processInput(change('typo-case-middle', 'patinet Rest', 'patinet, Rest', 8))
    expect(update.mutation).toEqual({ start: 0, end: 7, replacement: 'Patient', cursor: 8 })
    expect(applyMutation('patinet, Rest', update.mutation!)).toBe('Patient, Rest')
  })

  test('applies configured shortcuts before spelling autocorrection', async () => {
    const update = await service.processInput(change('shortcut-precedence', 'lt', 'lt '))
    expect(update.mutation).toEqual({ start: 0, end: 2, replacement: 'laut', cursor: 5 })
    expect(applyMutation('lt ', update.mutation!)).toBe('laut ')
  })

  test('combines field-local dictionaries with full suggestions and global snippets', async () => {
    const localService = new TextAssistService(new MemoryRepository())

    const shortcut = await localService.processInput(
      change('full-local-shortcut', 'dd', 'dd '),
      { shortcuts: { dd: 'DokuDongle' } },
    )
    expect(shortcut.mutation).toMatchObject({ replacement: 'DokuDongle', cursor: 11 })

    const localWord = await localService.processInput(
      change('full-local-word', 'DokuDongel', 'DokuDongel '),
      { words: ['DokuDongle'] },
    )
    expect(localWord.mutation).toMatchObject({ replacement: 'DokuDongle', cursor: 11 })

    const snippets = await localService.getSuggestions(
      'full-location-snippet',
      'single-line',
      snapshot('@uni'),
    )
    expect(snippets).toHaveLength(1)
    expect(snippets[0]).toMatchObject({ type: 'snippet', replacement: 'Uniklinik Dresden' })
  })

  test('capitalizes unambiguous German nouns and compounds after a delimiter', async () => {
    for (const [typed, expected] of [
      ['krankenhaus', 'Krankenhaus'],
      ['rettungsdienst', 'Rettungsdienst'],
      ['patient', 'Patient'],
    ]) {
      const update = await service.processInput(change(`case-${typed}`, typed, `${typed} `))
      expect(update.mutation).toMatchObject({ replacement: expected, cursor: expected.length + 1 })
      expect(applyMutation(`${typed} `, update.mutation!)).toBe(`${expected} `)
    }

    const punctuation = await service.processInput(change(
      'case-punctuation',
      'krankenhaus Rest',
      'krankenhaus, Rest',
      12,
    ))
    expect(punctuation.mutation).toMatchObject({ start: 0, end: 11, replacement: 'Krankenhaus', cursor: 12 })
    expect(applyMutation('krankenhaus, Rest', punctuation.mutation!)).toBe('Krankenhaus, Rest')
  })

  test('leaves valid ambiguous lowercase and uppercase forms unchanged', async () => {
    const lowercase = await service.processInput(change('ambiguous-lower', 'morgen', 'morgen '))
    expect(lowercase.mutation).toBeUndefined()

    const uppercase = await service.processInput(change('valid-uppercase', 'KRANKENHAUS', 'KRANKENHAUS '))
    expect(uppercase.mutation).toBeUndefined()
  })

  test('leaves mixed case unchanged when Hunspell offers distinct case-only variants', async () => {
    const candidates = await service.autocorrect.getSpellingCandidates('pATIENT', 10)
    expect(candidates.map(candidate => candidate.replacement)).toEqual(expect.arrayContaining(['Patient', 'PATIENT']))
    const update = await service.processInput(change('ambiguous-mixed-case', 'pATIENT', 'pATIENT '))
    expect(update.mutation).toBeUndefined()
  })

  test('offers capitalized compound spelling while the word is being typed', async () => {
    const suggestions = await service.getSuggestions(
      'compound-suggestion',
      'situation',
      snapshot('krankenhaus'),
    )
    expect(suggestions[0]).toMatchObject({ replacement: 'Krankenhaus', source: 'spelling' })
  })

  test('preserves the suffix and caret for a correction in the middle', async () => {
    const update = await service.processInput(change('middle', 'Krankehaus Text', 'Krankehaus, Text', 11))
    expect(update.mutation).toMatchObject({ start: 0, end: 10, replacement: 'Krankenhaus', cursor: 12 })
    expect(applyMutation('Krankehaus, Text', update.mutation!)).toBe('Krankenhaus, Text')
  })

  test('corrects after Unicode punctuation and preserves initial capitalization', async () => {
    const punctuation = await service.processInput(change('punctuation', 'Patietn', 'Patietn𐄀'))
    expect(punctuation.mutation).toMatchObject({ replacement: 'Patient', cursor: 9 })
    expect(applyMutation('Patietn𐄀', punctuation.mutation!)).toBe('Patient𐄀')
  })

  test('immediate Backspace restores the typo and only works once', async () => {
    const update = await service.processInput(change('undo', 'Krankehaus', 'Krankehaus '))
    const corrected = applyMutation('Krankehaus ', update.mutation!)
    const undo = service.handleBackspace('undo', snapshot(corrected, update.mutation!.cursor))
    expect(undo).toMatchObject({ replacement: 'Krankehaus', cursor: 10 })
    expect(applyMutation(corrected, undo!)).toBe('Krankehaus')
    expect(service.handleBackspace('undo', snapshot('Krankehaus'))).toBeNull()
  })

  test('immediate Backspace restores a shortcut without recording a spelling rejection', async () => {
    const shortcutRepository = new MemoryRepository()
    const shortcutService = new TextAssistService(shortcutRepository)
    const update = await shortcutService.processInput(change('shortcut-undo', 'lt', 'lt,'))
    const expanded = applyMutation('lt,', update.mutation!)

    expect(expanded).toBe('laut,')
    const undo = shortcutService.handleBackspace('shortcut-undo', snapshot(expanded))
    expect(undo).toEqual({ start: 0, end: 5, replacement: 'lt', cursor: 2 })
    expect(applyMutation(expanded, undo!)).toBe('lt')
    expect(shortcutService.handleBackspace('shortcut-undo', snapshot('lt'))).toBeNull()
    expect(shortcutRepository.state.rejectedCorrections).toEqual([])
    expect(shortcutRepository.state.userDictionary).toEqual([])
  })

  test('cursor activity invalidates immediate shortcut undo', async () => {
    const shortcutService = new TextAssistService(new MemoryRepository())
    const update = await shortcutService.processInput(change('shortcut-moved', 'lt', 'lt '))
    const expanded = applyMutation('lt ', update.mutation!)

    shortcutService.invalidateSession('shortcut-moved', snapshot(expanded, expanded.length - 1))
    expect(shortcutService.handleBackspace('shortcut-moved', snapshot(expanded))).toBeNull()
  })

  test('cursor or selection activity invalidates immediate correction undo', async () => {
    const update = await service.processInput(change('moved', 'Rettungsdient', 'Rettungsdient '))
    const corrected = applyMutation('Rettungsdient ', update.mutation!)
    service.invalidateSession('moved', snapshot(corrected, corrected.length - 1))
    expect(service.handleBackspace('moved', snapshot(corrected, corrected.length))).toBeNull()
  })

  test('two rejected corrections add the original to the learned dictionary', async () => {
    for (const sessionId of ['learn-1', 'learn-2']) {
      const update = await service.processInput(change(sessionId, 'Patietn', 'Patietn '))
      const corrected = applyMutation('Patietn ', update.mutation!)
      service.handleBackspace(sessionId, snapshot(corrected, update.mutation!.cursor))
      await vi.waitFor(async () => {
        const rejection = repository.state.rejectedCorrections.find(entry => entry.original === 'Patietn')
        expect(rejection?.rejectionCount).toBe(sessionId === 'learn-1' ? 1 : 2)
      })
    }
    expect(await service.userDictionary.getWords()).toContain('Patietn')
    await service.removeUserWord('Patietn')
    expect(await service.userDictionary.getWords()).not.toContain('Patietn')
    expect(repository.state.rejectedCorrections.some(entry => entry.original === 'Patietn')).toBe(false)
  })

  test('two rejected capitalization corrections preserve the lowercase user preference', async () => {
    const preferenceRepository = new MemoryRepository()
    const preferenceService = new TextAssistService(preferenceRepository)

    for (const sessionId of ['case-reject-1', 'case-reject-2']) {
      const update = await preferenceService.processInput(change(sessionId, 'krankenhaus', 'krankenhaus '))
      const corrected = applyMutation('krankenhaus ', update.mutation!)
      preferenceService.handleBackspace(sessionId, snapshot(corrected, update.mutation!.cursor))
      await vi.waitFor(() => {
        const rejection = preferenceRepository.state.rejectedCorrections[0]
        expect(rejection?.rejectionCount).toBe(sessionId === 'case-reject-1' ? 1 : 2)
      })
    }

    expect(await preferenceService.userDictionary.getWords()).toContain('krankenhaus')
    const suppressed = await preferenceService.processInput(change(
      'case-preference',
      'krankenhaus',
      'krankenhaus ',
    ))
    expect(suppressed.mutation).toBeUndefined()
  })

  test('does not correct during active IME composition', async () => {
    const update = await service.processInput(change('ime', 'Schmerzne', 'Schmerzne ', 10, true))
    expect(update.mutation).toBeUndefined()
    expect(update.suggestions).toEqual([])
  })

  test('ranks repeated contextual next words in the shared suggestion API', async () => {
    service.learning.recordSequence(['Patient', 'wurde', 'in', 'die', 'Notaufnahme'], 'prediction')
    service.learning.recordSequence(['Patient', 'wurde', 'in', 'die', 'Notaufnahme'], 'prediction')
    const suggestions = await service.getSuggestions('prediction-session', 'prediction', snapshot('Patient wurde in die '))
    expect(suggestions[0]).toMatchObject({ replacement: 'Notaufnahme', type: 'word' })
  })
})

describe('suggestions after location selection', () => {
  const setup = () => {
    const service = new TextAssistService(new MemoryRepository())
    const candidates = [{
      id: 'next:test', label: 'weiter', replacement: 'weiter', type: 'word' as const,
      start: 0, end: 0, score: 1, source: 'learned' as const,
    }]
    vi.spyOn(service.suggestions, 'getSuggestions').mockResolvedValue(candidates)
    const query = 'Ziel @uni'
    const location = service.snippets.getSuggestions(query, query.length)[0]
    const mutation = service.applySuggestion('location', 'situation', snapshot(query), location)!
    const text = applyMutation(query, mutation)
    return { service, candidates, text, location }
  }

  test('hides repeated refreshes only in the session that selected a location', async () => {
    const { service, candidates, text } = setup()
    expect(await service.getSuggestions('location', 'situation', snapshot(text))).toEqual([])
    expect(await service.getSuggestions('location', 'situation', snapshot(text))).toEqual([])
    expect(await service.getSuggestions('other', 'situation', snapshot(text))).toEqual(candidates)
  })

  test.each(['x', '-', "'", '’'])('keeps suggestions hidden when appending %s', async inserted => {
    const { service, text } = setup()
    expect((await service.processInput(change('location', text, text + inserted))).suggestions).toEqual([])
  })

  test('keeps suggestions hidden through backward deletion', async () => {
    const { service, text } = setup()
    const update = await service.processInput({
      ...change('location', text, text.slice(0, -1)), inputType: 'deleteContentBackward', data: null,
    })
    expect(update.suggestions).toEqual([])
    expect(await service.getSuggestions('location', 'situation', snapshot(text.slice(0, -1)))).toEqual([])
  })

  test.each([' ', '.', ',', '\n', '𐄀', ' und weiter'])('resumes suggestions after inserting %j', async inserted => {
    const { service, candidates, text } = setup()
    const after = text + inserted
    expect((await service.processInput({
      ...change('location', text, after), data: null,
    })).suggestions).toEqual(candidates)
    expect(await service.getSuggestions('location', 'situation', snapshot(after))).toEqual(candidates)
  })

  test('ignores existing suffix delimiters when inserting letters in the middle', async () => {
    const { service, text } = setup()
    const update = await service.processInput({
      ...change('location', text + ', Ende', text + 'x, Ende', text.length + 1),
      before: snapshot(text + ', Ende', text.length),
    })
    expect(update.suggestions).toEqual([])
  })

  test('resets suppression on ordinary session invalidation', async () => {
    const { service, candidates, text } = setup()
    service.invalidateSession('location', snapshot(text, 0))
    expect(await service.getSuggestions('location', 'situation', snapshot(text))).toEqual(candidates)
  })

  test('preserves suppression through composition until a delimiter is committed', async () => {
    const { service, candidates, text } = setup()
    service.invalidateSession('location', snapshot(text), true)
    expect((await service.processInput(change('location', text, text + ' ', text.length + 1, true))).suggestions).toEqual([])
    expect(await service.getSuggestions('location', 'situation', snapshot(text))).toEqual([])
    expect((await service.processInput({
      ...change('location', text, text + 'ä'), inputType: 'insertCompositionText',
    })).suggestions).toEqual([])
    expect((await service.processInput({
      ...change('location', text + 'ä', text + 'ä '), inputType: 'insertCompositionText',
    })).suggestions).toEqual(candidates)
  })

  test('does not suppress suggestions for a rejected stale location selection', async () => {
    const { service, candidates, location } = setup()
    expect(service.applySuggestion('other', 'situation', snapshot('Unrelated'), location)).toBeNull()
    expect(await service.getSuggestions('other', 'situation', snapshot('Unrelated'))).toEqual(candidates)
  })

  test.each([' ', ','])('allows suggestions when %j automatically completes a location', async delimiter => {
    const { service, candidates } = setup()
    const update = await service.processInput(change('automatic', '@uni', '@uni' + delimiter))
    expect(update.mutation?.replacement).toBe('Uniklinik Dresden')
    expect(update.suggestions).toEqual(candidates)
  })
})

describe('location-only IME', () => {
  const setup = () => {
    const repository = new MemoryRepository()
    const service = new TextAssistService(repository)
    // Location lookup must work without consulting the spelling engine.
    vi.spyOn(service.autocorrect, 'initialize').mockResolvedValue(undefined)
    return { repository, service }
  }
  const suggestions = (service: TextAssistService, text: string, session = 'location') =>
    service.getSuggestions(session, 'ziel', snapshot(text), 'locations')

  test.each(['uni', '@uni', 'UKD', 'Uniklinik Dre', '  @uni  '])('finds locations for %j', async query => {
    const { service } = setup()
    expect(await suggestions(service, query)).toMatchObject([
      { type: 'snippet', replacement: 'Uniklinik Dresden', start: 0, end: query.length },
    ])
  })

  test('uses the live @ collection, including custom non-hospital locations, and limits the empty query', async () => {
    const { repository, service } = setup()
    expect(await suggestions(service, '')).toHaveLength(5)
    repository.state.locationSnippets.push(
      { id: 'custom', trigger: '@', label: 'Wache West', replacement: 'RW West', keywords: ['ww'], category: 'station' },
      { id: 'other', trigger: '#', label: 'Wache Ost', replacement: 'RW Ost' },
    )
    expect(await suggestions(service, 'ww')).toMatchObject([{ replacement: 'RW West' }])
    expect(await suggestions(service, 'Wache Ost')).toEqual([])
    repository.state.locationSnippets = []
    expect(await suggestions(service, '')).toEqual([])
  })

  test('never falls back to word suggestions or automatic corrections', async () => {
    const { service } = setup()
    const general = vi.spyOn(service.suggestions, 'getSuggestions')
    const correction = vi.spyOn(service.autocorrect, 'correctAfterDelimiter')
    const shortcut = vi.spyOn(service.shortcutReplacements, 'replaceAfterDelimiter')
    const flags = vi.spyOn(service.imeAutocorrect, 'correctInput')
    const update = await service.processInput(change('location', 'zzzz', 'zzzz '), {
      shortcuts: { zzzz: 'DokuDongle' }, autocorrect: ['capitalize'],
    }, 'locations')
    expect(update).toEqual({ mutation: undefined, suggestions: [] })
    for (const spy of [general, correction, shortcut, flags]) expect(spy).not.toHaveBeenCalled()
  })

  test.each([' ', ',', '𐄀'])('automatically completes a unique location with delimiter %j', async delimiter => {
    const { service } = setup()
    const update = await service.processInput(change('location', 'ukd', `ukd${delimiter}`), {}, 'locations')
    expect(applyMutation(`ukd${delimiter}`, update.mutation!)).toBe(`Uniklinik Dresden${delimiter}`)
    expect(update.mutation?.cursor).toBe(`Uniklinik Dresden${delimiter}`.length)
    expect(update.suggestions).toEqual([])
    expect(await suggestions(service, `Uniklinik Dresden${delimiter}`)).toEqual([])
  })

  test.each(['', '@', 'rad', 'zzzz', 'KH'])('preserves empty, ambiguous or unmatched input %j', async query => {
    const { service } = setup()
    expect((await service.processInput(change('location', query, `${query} `), {}, 'locations')).mutation).toBeUndefined()
  })

  test('filters a multiword query after an ambiguous space', async () => {
    const { service } = setup()
    const update = await service.processInput(change('location', 'KH ', 'KH Radeb'), {}, 'locations')
    expect(update.mutation).toBeUndefined()
    expect(update.suggestions).toMatchObject([{ replacement: 'KH Radebeul' }])
  })

  test('does not complete composition, selection replacement, middle edits or pasted words', async () => {
    const { service } = setup()
    const base = change('location', 'ukd', 'ukd ')
    for (const input of [
      { ...base, before: snapshot('ukd', 3, true) },
      { ...base, after: snapshot('ukd ', 4, true) },
      { ...base, before: { ...base.before, selectionStart: 0 } },
      { ...base, after: { ...base.after, selectionStart: 0 } },
      { ...base, before: snapshot('ukd suffix', 3), after: snapshot('ukd  suffix', 4) },
      change('location', '', 'ukd '),
    ]) {
      expect((await service.processInput(input, {}, 'locations')).mutation).toBeUndefined()
    }
  })

  test('revalidates clicked locations and replaces the whole field even with a moved caret', async () => {
    const { repository, service } = setup()
    const candidate = (await suggestions(service, 'uni'))[0]
    expect(service.applySuggestion('location', 'ziel', snapshot('zzzz'), candidate, 'locations')).toBeNull()
    expect(service.applySuggestion('location', 'ziel', snapshot('uni', 3, true), candidate, 'locations')).toBeNull()
    expect(service.applySuggestion('location', 'ziel', { ...snapshot('uni'), selectionStart: 0 }, candidate, 'locations')).toBeNull()
    const live = '  @Uniklinik Dre '
    expect(service.applySuggestion('location', 'ziel', snapshot(live, 4), candidate, 'locations')).toEqual({
      start: 0, end: live.length, replacement: 'Uniklinik Dresden', cursor: 17,
    })
    repository.state.locationSnippets = []
    expect(service.applySuggestion('location', 'ziel', snapshot('uni'), candidate, 'locations')).toBeNull()
  })

  test('keeps accepted suggestions hidden through selection and focus changes until text changes', async () => {
    const { service } = setup()
    const candidate = (await suggestions(service, 'uni'))[0]
    service.applySuggestion('location', 'ziel', snapshot('uni'), candidate, 'locations')
    service.invalidateSession('location', snapshot('Uniklinik Dresden', 2))
    expect(await suggestions(service, 'Uniklinik Dresden')).toEqual([])
    expect((await service.processInput(change('location', 'Uniklinik Dresden', 'Uniklinik Dresden'), {}, 'locations')).suggestions).toEqual([])
    expect(await suggestions(service, 'Uniklinik Dre')).toHaveLength(1)
    service.applySuggestion('location', 'ziel', snapshot('uni'), candidate, 'locations')
    service.releaseSession('location', snapshot('Uniklinik Dresden'))
    expect(await suggestions(service, 'Uniklinik Dresden')).toHaveLength(1)
  })

  test('preserves further spaces after an accepted location and resumes suggestions on text changes', async () => {
    const { service } = setup()
    const candidate = (await suggestions(service, 'uni'))[0]
    service.applySuggestion('location', 'ziel', snapshot('uni'), candidate, 'locations')
    for (const spaces of [' ', '  ']) {
      const update = await service.processInput(change('location', `Uniklinik Dresden${spaces.slice(1)}`, `Uniklinik Dresden${spaces}`), {}, 'locations')
      expect(update.mutation).toBeUndefined()
      expect(update.suggestions).toHaveLength(1)
    }
  })
})

describe('snippets and usage learning', () => {
  test('filters @ locations and replaces the complete trigger expression', () => {
    const snippets = new SnippetService()
    expect(snippets.getSuggestions('@', 1)).toHaveLength(13)
    const filtered = snippets.getSuggestions('Ziel @uni jetzt', 9)
    expect(filtered.map(item => item.label)).toEqual(['Uniklinik Dresden'])
    expect(filtered[0]).toMatchObject({ start: 5, end: 9, replacement: 'Uniklinik Dresden' })
  })

  test('resolves a stale @ suggestion against the complete live query before applying it', () => {
    const service = new TextAssistService(new MemoryRepository())
    const staleSuggestion = service.snippets
      .getSuggestions('@', 1)
      .find(candidate => candidate.label === 'KH Radebeul')!
    const liveText = '@radebe'

    const mutation = service.applySuggestion(
      'stale-snippet',
      'situation',
      snapshot(liveText),
      staleSuggestion,
    )

    expect(mutation).toMatchObject({ start: 0, end: liveText.length, replacement: 'KH Radebeul' })
    expect(applyMutation(liveText, mutation!)).toBe('KH Radebeul')
  })

  test('ignores a stale @ suggestion when it no longer matches the live input', () => {
    const service = new TextAssistService(new MemoryRepository())
    const staleSuggestion = service.snippets
      .getSuggestions('@', 1)
      .find(candidate => candidate.label === 'KH Radebeul')!

    expect(service.applySuggestion(
      'obsolete-snippet',
      'situation',
      snapshot('Unrelated text'),
      staleSuggestion,
    )).toBeNull()
    expect(service.applySuggestion(
      'composing-snippet',
      'situation',
      snapshot('@radebe', '@radebe'.length, true),
      staleSuggestion,
    )).toBeNull()
    expect(service.applySuggestion(
      'moved-caret-snippet',
      'situation',
      snapshot('@radebe', 3),
      staleSuggestion,
    )).toBeNull()
    expect(service.applySuggestion(
      'selected-text-snippet',
      'situation',
      { ...snapshot('@radebe'), selectionStart: 0 },
      staleSuggestion,
    )).toBeNull()
  })

  test('automatically applies a unique @ location when space is inserted', async () => {
    const service = new TextAssistService(new MemoryRepository())
    const update = await service.processInput(change(
      'snippet-space',
      'Ziel @radebe',
      'Ziel @radebe ',
    ))

    expect(update.mutation).toMatchObject({
      start: 5,
      end: 12,
      replacement: 'KH Radebeul',
      cursor: 'Ziel KH Radebeul '.length,
    })
    expect(applyMutation('Ziel @radebe ', update.mutation!)).toBe('Ziel KH Radebeul ')
  })

  test('preserves punctuation, suffix, and caret when completing a unique @ location in the middle', async () => {
    const service = new TextAssistService(new MemoryRepository())
    const update = await service.processInput({
      sessionId: 'snippet-punctuation',
      contextId: 'situation',
      before: snapshot('Ziel @radebe danach', 12),
      after: snapshot('Ziel @radebe, danach', 13),
      inputType: 'insertText',
      data: ',',
    })

    expect(update.mutation).toMatchObject({
      start: 5,
      end: 12,
      replacement: 'KH Radebeul',
      cursor: 'Ziel KH Radebeul,'.length,
    })
    expect(applyMutation('Ziel @radebe, danach', update.mutation!)).toBe('Ziel KH Radebeul, danach')
  })

  test('does not automatically apply ambiguous or unmatched @ location queries', async () => {
    const service = new TextAssistService(new MemoryRepository())
    for (const [sessionId, query] of [
      ['snippet-ambiguous', '@rad'],
      ['snippet-unmatched', '@zzzz'],
    ]) {
      const update = await service.processInput(change(
        sessionId,
        `Ziel ${query}`,
        `Ziel ${query} `,
      ))
      expect(update.mutation).toBeUndefined()
    }
  })

  test('combines global and field bigram and phrase statistics after two uses', () => {
    const repository = new MemoryRepository()
    const learning = new TextLearningService(repository)
    learning.recordSequence(['Patient', 'wurde', 'in', 'die', 'Notaufnahme'], 'situation')
    expect(learning.getNextWordCandidates('die', 'situation')).toEqual([])
    learning.recordSequence(['Patient', 'wurde', 'in', 'die', 'Notaufnahme'], 'situation')

    const next = learning.getNextWordCandidates('die', 'situation')
    expect(next[0]).toMatchObject({ word: 'Notaufnahme', globalCount: 2, contextCount: 2 })
    expect(learning.getPhraseCompletions(['Patient', 'wurde', 'in', 'die'], 'situation')[0].replacement).toBe('Notaufnahme')
    expect(learning.getNextWordCandidates('die', 'treatment.tasks')[0]).toMatchObject({
      word: 'Notaufnahme',
      globalCount: 2,
      contextCount: 0,
    })
  })
})
