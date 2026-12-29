import { normalizeTemplateWords, type TemplateFollowUp } from './templates'
import { TextAssistSettingsService } from './TextAssistSettingsService'
import type { AutocorrectService } from './AutocorrectService'
import { ref } from 'vue'
import { ImeAutocorrectService } from './ImeAutocorrectService'
import { SnippetService } from './SnippetService'
import { ShortcutReplacementService } from './ShortcutReplacementService'
import { SuggestionService } from './SuggestionService'
import { TextLearningService } from './TextLearningService'
import { TextAssistStateRepository, type TextAssistStateRepositoryLike } from './persistence'
import { UserDictionaryService } from './UserDictionaryService'
import type {
  AppliedCorrection,
  ImeAutocorrectFlag,
  AddUserWordResult,
  ImeDictionary,
  ImeMode,
  NewLocationSnippet,
  TextSnippet,
  TextAssistUpdate,
  TextContext,
  TextInputChange,
  TextInputSnapshot,
  TextMutation,
  TextSuggestion,
  UserDictionaryEntry,
} from './types'
import {
  isCompletionDelimiter,
  isDictionaryWord,
  normalizeDictionaryWord,
  normalizeKey,
  wordImmediatelyBefore,
  wordsBefore,
} from './text'

interface ResolvedImeDictionary {
  words: string[]
  shortcuts: Record<string, string>
  autocorrect: ImeAutocorrectFlag[]
}

interface InputProcessingOptions {
  onMutation?: (mutation: TextMutation) => void
  isCurrent?: () => boolean
}

interface ActiveTemplateFollowUp {
  source: TemplateFollowUp
  id: number
  prefix: string
  suffix: string
}

export class TextAssistService {
  private readonly settings: TextAssistSettingsService
  readonly repository: TextAssistStateRepositoryLike
  readonly autocorrect?: AutocorrectService
  readonly lexiconRevision = ref(0)
  readonly imeAutocorrect: ImeAutocorrectService
  readonly userDictionary: UserDictionaryService
  readonly snippets: SnippetService
  readonly shortcutReplacements: ShortcutReplacementService
  readonly learning: TextLearningService
  readonly suggestions: SuggestionService
  private initialization?: Promise<void>
  private readonly suggestionsAwaitingDelimiter = new Set<string>()
  private readonly acceptedLocationText = new Map<string, string>()
  private readonly templateFollowUps = new Map<string, ActiveTemplateFollowUp>()
  private followUpRevision = 0

  startLocationFollowUp(sessionId: string, snapshot: TextInputSnapshot): void {
    this.startTemplateFollowUp(sessionId, snapshot, 'locations')
  }

  startTemplateFollowUp(sessionId: string, snapshot: TextInputSnapshot, source: TemplateFollowUp): void {
    this.cancelTemplateFollowUp(sessionId)
    if (snapshot.isComposing || snapshot.selectionStart !== snapshot.selectionEnd) return
    this.invalidateSession(sessionId)
    this.templateFollowUps.set(sessionId, {
      source: source === 'locations' ? source : { kind: 'words', words: normalizeTemplateWords(source.words) },
      id: ++this.followUpRevision,
      prefix: snapshot.text.slice(0, snapshot.selectionStart),
      suffix: snapshot.text.slice(snapshot.selectionEnd),
    })
  }

  cancelLocationFollowUp(sessionId: string): void {
    this.cancelTemplateFollowUp(sessionId)
  }

  cancelTemplateFollowUp(sessionId: string): void {
    this.templateFollowUps.delete(sessionId)
  }

  private followUpQuery(sessionId: string, snapshot: TextInputSnapshot): { start: number; end: number; text: string } | null {
    const range = this.templateFollowUps.get(sessionId)
    if (!range) return null
    const start = range.prefix.length
    const end = snapshot.text.length - range.suffix.length
    if (end < start || !snapshot.text.startsWith(range.prefix) || !snapshot.text.endsWith(range.suffix)
      || snapshot.selectionStart !== snapshot.selectionEnd
      || snapshot.selectionStart < start || snapshot.selectionEnd > end) {
      this.cancelTemplateFollowUp(sessionId)
      return null
    }
    return { start, end, text: snapshot.text.slice(start, end) }
  }

  private followUpSuggestions(sessionId: string, snapshot: TextInputSnapshot): TextSuggestion[] {
    const query = this.followUpQuery(sessionId, snapshot)
    if (!query) return []
    const followUp = this.templateFollowUps.get(sessionId)!
    return this.followUpMatches(followUp.source, query.text).map(suggestion => ({
      ...suggestion, id: `follow-up:${followUp.id}:${suggestion.id}`, start: query.start, end: query.end,
    }))
  }

  private followUpMatches(source: TemplateFollowUp, text: string): TextSuggestion[] {
    if (source === 'locations') return this.snippets.getLocationSuggestions(text)
    const query = normalizeKey(text.trim())
    return source.words.map((word, index) => {
      const key = normalizeKey(word)
      const score = !query ? 70 : key.startsWith(query) ? 100
        : key.split(/\s+/u).some(part => part.startsWith(query)) ? 90 : key.includes(query) ? 80 : 0
      return {
        id: `template-word:${index}`, label: word, replacement: word,
        type: 'phrase' as const, source: 'template' as const,
        score, start: 0, end: text.length,
      }
    }).filter(item => item.score > 0).sort((a, b) => b.score - a.score)
  }

  private async processTemplateFollowUp(change: TextInputChange, options: InputProcessingOptions): Promise<TextAssistUpdate> {
    const before = this.followUpQuery(change.sessionId, change.before)
    const after = this.followUpQuery(change.sessionId, change.after)
    if (!before || !after) return { suggestions: [] }
    const delimiter = Array.from(after.text).find(isCompletionDelimiter)
    if (!delimiter) return { suggestions: this.followUpSuggestions(change.sessionId, change.after).slice(0, 5) }

    // Only a single typed delimiter completes a query; pasted text is preserved.
    const canComplete = change.inputType.startsWith('insert')
      && change.inputType !== 'insertFromPaste' && change.inputType !== 'insertFromDrop'
      && change.before.selectionStart === before.end
      && change.after.selectionStart === after.end && after.text === before.text + delimiter
      && !!before.text.trim()
    const source = this.templateFollowUps.get(change.sessionId)!.source
    const matches = canComplete ? this.followUpMatches(source, before.text) : []
    this.cancelTemplateFollowUp(change.sessionId)
    let mutation: TextMutation | undefined
    if (matches.length === 1) {
      mutation = {
        start: before.start, end: before.end, replacement: matches[0].replacement,
        cursor: before.start + matches[0].replacement.length + delimiter.length,
      }
      this.recordSuggestionUsage(change.contextId, change.before, { ...matches[0], start: before.start, end: before.end })
      options.onMutation?.(mutation)
    }
    const snapshot = mutation ? this.snapshotAfterMutation(change.after, mutation) : change.after
    return { mutation, suggestions: await this.getSuggestions(change.sessionId, change.contextId, snapshot) }
  }

  constructor(repository: TextAssistStateRepositoryLike = new TextAssistStateRepository(), legacyAutocorrect?: AutocorrectService) {
    this.repository = repository
    this.autocorrect = legacyAutocorrect
    this.imeAutocorrect = new ImeAutocorrectService()
    this.userDictionary = new UserDictionaryService(repository, {
      addUserWord: async word => {
        this.lexiconRevision.value++
        await this.autocorrect?.addUserWord(word)
      },
      rebuildUserWords: async () => {
        this.lexiconRevision.value++
        await this.autocorrect?.rebuildUserWords()
      },
    })
    this.settings = new TextAssistSettingsService(repository)
    this.snippets = new SnippetService(() => repository.getState().locationSnippets)
    this.shortcutReplacements = new ShortcutReplacementService(() => repository.getState().shortcutReplacements)
    this.learning = new TextLearningService(repository)
    this.suggestions = new SuggestionService(this.autocorrect, this.snippets, this.learning, this.userDictionary)
  }

  initialize(): Promise<void> {
    if (!this.initialization) {
      this.initialization = Promise.all([
        this.repository.initialize(),
        this.autocorrect?.initialize(),
        this.learning.initialize(),
      ]).then(() => undefined)
    }
    return this.initialization
  }

  initializeAutomatic(): Promise<void> {
    return this.autocorrect?.initialize() ?? this.repository.initialize().then(() => undefined)
  }

  async processInput(
    change: TextInputChange,
    dictionary: ImeDictionary = {},
    mode: ImeMode = 'default',
    options: InputProcessingOptions = {},
  ): Promise<TextAssistUpdate> {
    await this.initialize()
    if (options.isCurrent?.() === false) return { suggestions: [] }
    if (change.before.isComposing || change.after.isComposing) return { suggestions: [] }

    if (mode === 'default' && this.templateFollowUps.has(change.sessionId)) {
      return this.processTemplateFollowUp(change, options)
    }

    if (mode === 'locations') {
      this.invalidateAutomaticSession(change.sessionId)
      const mutation = this.completeLocationAfterDelimiter(change)
      const snapshot = mutation ? this.snapshotAfterMutation(change.after, mutation) : change.after
      if (mutation) this.acceptedLocationText.set(change.sessionId, snapshot.text)
      if (mutation) options.onMutation?.(mutation)
      return { mutation, suggestions: await this.getSuggestions(change.sessionId, change.contextId, snapshot, mode) }
    }

    if (this.suggestionsAwaitingDelimiter.has(change.sessionId) && this.insertsCompletionDelimiter(change)) {
      this.suggestionsAwaitingDelimiter.delete(change.sessionId)
    }
    this.acceptPendingAutomaticChange(change.sessionId, change.before)
    const resolvedDictionary = this.resolveImeDictionary(dictionary)
    const snippetCompletion = this.completeSnippetAfterDelimiter(change)
    const shortcutMutation = snippetCompletion.active
      ? null
      : this.shortcutReplacements.replaceAfterDelimiter(change, resolvedDictionary.shortcuts)
    const corrected = !snippetCompletion.active && !shortcutMutation && this.insertsCompletionDelimiter(change)
      ? await this.autocorrect?.correctAfterDelimiter(change, resolvedDictionary.words, options.isCurrent)
      : null
    if (options.isCurrent?.() === false) return { suggestions: [] }
    const baseMutation = snippetCompletion.mutation ?? shortcutMutation ?? corrected?.mutation
    const imeAutocorrectMutation = this.imeAutocorrect.correctInput(
      change,
      resolvedDictionary.autocorrect,
      baseMutation,
    )
    const mutation = imeAutocorrectMutation ?? baseMutation
    let snapshot = change.after
    if (mutation) snapshot = this.snapshotAfterMutation(change.after, mutation)
    else if (!snippetCompletion.active) this.learnCompletedInput(change)
    // Publish the correction before waiting for asynchronous spelling suggestions.
    if (mutation) options.onMutation?.(mutation)

    return {
      mutation,
      suggestions: await this.getSuggestions(change.sessionId, change.contextId, snapshot),
    }
  }

  async processAutomaticInput(change: TextInputChange, dictionary: ImeDictionary = {}): Promise<TextMutation | null> {
    await this.initializeAutomatic()
    if (change.before.isComposing || change.after.isComposing) return null

    this.imeAutocorrect.accept(change.sessionId)
    this.shortcutReplacements.invalidate(change.sessionId)
    this.autocorrect?.invalidate(change.sessionId)
    const resolvedDictionary = this.resolveImeDictionary(dictionary)
    const shortcutMutation = this.shortcutReplacements.replaceAfterDelimiter(change, resolvedDictionary.shortcuts)
    const corrected = !shortcutMutation && this.insertsCompletionDelimiter(change)
      ? await this.autocorrect?.correctAfterDelimiter(change, resolvedDictionary.words)
      : null
    const baseMutation = shortcutMutation ?? corrected?.mutation
    return this.imeAutocorrect.correctInput(
      change,
      resolvedDictionary.autocorrect,
      baseMutation,
    ) ?? baseMutation ?? null
  }

  handleBackspace(sessionId: string, snapshot: TextInputSnapshot): TextMutation | null {
    const revertedImeAutocorrect = this.imeAutocorrect.tryUndo(sessionId, snapshot)
    if (revertedImeAutocorrect) {
      this.shortcutReplacements.invalidate(sessionId)
      const correction = this.autocorrect?.invalidate(sessionId)
      if (correction) void this.recordRejection(correction)
      return revertedImeAutocorrect
    }
    const revertedShortcut = this.shortcutReplacements.tryUndo(sessionId, snapshot)
    if (revertedShortcut) return revertedShortcut
    const undone = this.autocorrect?.tryUndo(sessionId, snapshot)
    if (!undone) return null
    void this.recordRejection(undone.correction)
    return undone.mutation
  }

  handleAutomaticBackspace(sessionId: string, snapshot: TextInputSnapshot): TextMutation | null {
    const revertedImeAutocorrect = this.imeAutocorrect.tryUndo(sessionId, snapshot)
    if (revertedImeAutocorrect) {
      this.shortcutReplacements.invalidate(sessionId)
      this.autocorrect?.invalidate(sessionId)
      return revertedImeAutocorrect
    }
    const revertedShortcut = this.shortcutReplacements.tryUndo(sessionId, snapshot)
    if (revertedShortcut) return revertedShortcut
    return this.autocorrect?.tryUndo(sessionId, snapshot)?.mutation ?? null
  }

  invalidateAutomaticSession(sessionId: string): void {
    this.imeAutocorrect.invalidate(sessionId)
    this.shortcutReplacements.invalidate(sessionId)
    this.autocorrect?.invalidate(sessionId)
  }

  async getSuggestions(sessionId: string, contextId: string, snapshot: TextInputSnapshot, mode: ImeMode = 'default'): Promise<TextSuggestion[]> {
    const followUp = this.templateFollowUps.get(sessionId)
    await this.initialize()
    if (followUp !== this.templateFollowUps.get(sessionId)) return []
    if (mode === 'default' && followUp) {
      if (snapshot.isComposing) return []
      return this.followUpSuggestions(sessionId, snapshot).slice(0, 5)
    }
    if (mode === 'locations') {
      if (this.isLocationSuppressed(sessionId, snapshot.text) || snapshot.isComposing
        || snapshot.selectionStart !== snapshot.selectionEnd) return []
      return this.snippets.getLocationSuggestions(snapshot.text).slice(0, 5)
    }
    if (snapshot.isComposing || snapshot.selectionStart !== snapshot.selectionEnd
      || this.suggestionsAwaitingDelimiter.has(sessionId)) return []
    const cursor = snapshot.selectionStart
    const words = wordsBefore(snapshot.text, cursor, 2)
    const current = wordImmediatelyBefore(snapshot.text, cursor)?.word ?? ''
    const context: TextContext = {
      text: snapshot.text,
      cursor,
      currentWord: current,
      previousWord: words.length > 1 ? words.at(-2) : words.at(-1),
      sessionId,
      contextId,
    }
    const suggestions = await this.suggestions.getSuggestions(context)
    return this.suggestionsAwaitingDelimiter.has(sessionId) ? [] : suggestions
  }

  applySuggestion(
    sessionId: string,
    contextId: string,
    snapshot: TextInputSnapshot,
    suggestion: TextSuggestion,
    mode: ImeMode = 'default',
  ): TextMutation | null {
    if (suggestion.type === 'symbol') {
      if (mode !== 'default' || snapshot.isComposing) return null
      this.invalidateSession(sessionId, snapshot)
      return {
        start: snapshot.selectionStart,
        end: snapshot.selectionEnd,
        replacement: suggestion.replacement,
        cursor: snapshot.selectionStart + suggestion.replacement.length,
      }
    }
    if (mode === 'default' && suggestion.id.startsWith('follow-up:')) {
      if (snapshot.isComposing) return null
      const current = this.followUpSuggestions(sessionId, snapshot).find(candidate => candidate.id === suggestion.id)
      if (!current) return null
      this.cancelLocationFollowUp(sessionId)
      this.recordSuggestionUsage(contextId, snapshot, current)
      return { start: current.start, end: current.end, replacement: current.replacement, cursor: current.start + current.replacement.length }
    }
    if (mode === 'locations') {
      if (snapshot.isComposing || snapshot.selectionStart !== snapshot.selectionEnd || suggestion.type !== 'snippet') return null
      const current = this.snippets.getLocationSuggestions(snapshot.text).find(candidate => candidate.id === suggestion.id)
      if (!current) return null
      this.invalidateAutomaticSession(sessionId)
      this.acceptedLocationText.set(sessionId, current.replacement)
      return { start: 0, end: snapshot.text.length, replacement: current.replacement, cursor: current.replacement.length }
    }
    this.acceptPendingAutomaticChange(sessionId, snapshot)

    let currentSuggestion = suggestion
    if (suggestion.type === 'snippet') {
      if (snapshot.isComposing || snapshot.selectionStart !== snapshot.selectionEnd) return null
      const characterAfterCursor = Array.from(snapshot.text.slice(snapshot.selectionStart)).at(0) ?? ''
      if (characterAfterCursor && !isCompletionDelimiter(characterAfterCursor)) return null
      const currentSnippet = this.snippets
        .getSuggestions(snapshot.text, snapshot.selectionStart)
        .find(candidate => candidate.id === suggestion.id)
      if (!currentSnippet) return null
      currentSuggestion = currentSnippet
    }

    if ('source' in suggestion && suggestion.source === 'dictionary') {
      if (snapshot.isComposing || snapshot.selectionStart !== snapshot.selectionEnd) return null
      const match = this.userDictionary.getCompletions(snapshot.text, snapshot.selectionStart)
        .find(({ entry }) => `dictionary:${entry.normalized}` === suggestion.id)
      if (!match) return null
      currentSuggestion = { ...suggestion, start: match.start, end: match.end, replacement: match.entry.word }
    }

    this.recordSuggestionUsage(contextId, snapshot, currentSuggestion)
    if (currentSuggestion.type === 'snippet') this.suggestionsAwaitingDelimiter.add(sessionId)
    return {
      start: currentSuggestion.start,
      end: currentSuggestion.end,
      replacement: currentSuggestion.replacement,
      cursor: currentSuggestion.start + currentSuggestion.replacement.length,
    }
  }

  completeLocationOnBlur(sessionId: string, contextId: string, snapshot: TextInputSnapshot): TextMutation | null {
    if (!this.snippets.getLocationQuery(snapshot.text)) return null
    const matches = this.snippets.getLocationSuggestions(snapshot.text)
    if (matches.length !== 1 || matches[0].replacement === snapshot.text) return null
    return this.applySuggestion(sessionId, contextId, snapshot, matches[0], 'locations')
  }

  invalidateSession(sessionId: string, snapshot?: TextInputSnapshot, preserveSuggestionSuppression = false): void {
    if (!snapshot) this.cancelLocationFollowUp(sessionId)
    else if (!preserveSuggestionSuppression) this.followUpQuery(sessionId, snapshot)
    if (snapshot) this.isLocationSuppressed(sessionId, snapshot.text)
    else this.acceptedLocationText.delete(sessionId)
    if (!preserveSuggestionSuppression) this.suggestionsAwaitingDelimiter.delete(sessionId)
    this.imeAutocorrect.invalidate(sessionId)
    this.shortcutReplacements.invalidate(sessionId)
    const correction = this.autocorrect?.invalidate(sessionId)
    if (correction && snapshot) this.learnAcceptedCorrection(correction, snapshot.text)
  }

  releaseSession(sessionId: string, snapshot: TextInputSnapshot): void {
    this.cancelLocationFollowUp(sessionId)
    this.invalidateSession(sessionId, snapshot)
    this.acceptedLocationText.delete(sessionId)
  }

  getShortcutReplacements(): Promise<Record<string, string>> { return this.settings.getShortcuts() }
  addShortcutReplacement(shortcut: string, replacement: string): Promise<void> { return this.settings.addShortcut(shortcut, replacement) }
  updateShortcutReplacement(original: string, shortcut: string, replacement: string): Promise<void> { return this.settings.updateShortcut(original, shortcut, replacement) }
  removeShortcutReplacement(shortcut: string): Promise<void> { return this.settings.removeShortcut(shortcut) }
  resetShortcutReplacements(): Promise<void> { return this.settings.resetShortcuts() }
  getLocationSnippets(): Promise<TextSnippet[]> { return this.settings.getLocations() }
  addLocationSnippet(snippet: NewLocationSnippet): Promise<void> { return this.settings.addLocation(snippet) }
  updateLocationSnippet(id: string, snippet: NewLocationSnippet): Promise<void> { return this.settings.updateLocation(id, snippet) }
  removeLocationSnippet(id: string): Promise<void> { return this.settings.removeLocation(id) }
  resetLocationSnippets(): Promise<void> { return this.settings.resetLocations() }

  async getUserDictionaryEntries(): Promise<UserDictionaryEntry[]> {
    return this.userDictionary.getEntries()
  }

  async addUserWord(word: string): Promise<AddUserWordResult> {
    return this.userDictionary.addWord(word)
  }

  async removeUserWord(word: string): Promise<void> {
    await this.userDictionary.removeWord(word)
  }

  flush(): Promise<void> {
    return this.repository.saveNow()
  }

  private acceptPendingAutomaticChange(sessionId: string, snapshot: TextInputSnapshot): void {
    this.imeAutocorrect.accept(sessionId)
    this.shortcutReplacements.invalidate(sessionId)
    const correction = this.autocorrect?.invalidate(sessionId)
    if (correction) this.learnAcceptedCorrection(correction, snapshot.text)
  }

  private resolveImeDictionary(dictionary: ImeDictionary): ResolvedImeDictionary {
    const words = new Map<string, string>()
    for (const candidate of dictionary.words ?? []) {
      const word = normalizeDictionaryWord(candidate)
      if (!word || !isDictionaryWord(word)) continue
      const key = normalizeKey(word)
      if (!words.has(key)) words.set(key, word)
    }

    const shortcuts: Record<string, string> = {}
    for (const [rawTrigger, rawReplacement] of Object.entries(dictionary.shortcuts ?? {})) {
      const trigger = normalizeDictionaryWord(rawTrigger)
      const replacement = normalizeDictionaryWord(rawReplacement)
      if (!trigger || !replacement || !isDictionaryWord(trigger)) continue
      shortcuts[normalizeKey(trigger)] = replacement
    }

    const autocorrect: ImeAutocorrectFlag[] = []
    for (const flag of dictionary.autocorrect ?? []) {
      if (flag !== 'capitalize' && flag !== 'phone') continue
      if (!autocorrect.includes(flag)) autocorrect.push(flag)
    }

    return { words: [...words.values()], shortcuts, autocorrect }
  }

  private learnAcceptedCorrection(correction: AppliedCorrection, text: string): void {
    const previous = wordsBefore(text, correction.start, 4)
    this.learning.recordCompletedWord(correction.replacement, correction.contextId, previous)
  }

  private learnCompletedInput(change: TextInputChange): void {
    if (!change.inputType.startsWith('insert')) return
    const cursor = change.after.selectionStart
    if (cursor !== change.after.selectionEnd || cursor === 0) return
    const delimiter = Array.from(change.after.text.slice(0, cursor)).at(-1) ?? ''
    if (!isCompletionDelimiter(delimiter)) return
    const word = wordImmediatelyBefore(change.after.text, cursor - delimiter.length)
    if (!word) return
    this.learning.recordCompletedWord(word.word, change.contextId, wordsBefore(change.after.text, word.start, 4))
  }

  private insertsCompletionDelimiter(change: TextInputChange): boolean {
    if (!change.inputType.startsWith('insert')) return false
    // Die tatsächliche Textänderung ermitteln: IMEs können event.data auslassen oder vorhandenen Text ersetzen.
    const before = change.before.text
    const after = change.after.text
    let start = 0
    while (start < before.length && start < after.length && before[start] === after[start]) start += 1
    let beforeEnd = before.length
    let afterEnd = after.length
    while (beforeEnd > start && afterEnd > start && before[beforeEnd - 1] === after[afterEnd - 1]) {
      beforeEnd -= 1
      afterEnd -= 1
    }
    return Array.from(after.slice(start, afterEnd)).some(isCompletionDelimiter)
  }

  private isLocationSuppressed(sessionId: string, text: string): boolean {
    if (this.acceptedLocationText.get(sessionId) === text) return true
    this.acceptedLocationText.delete(sessionId)
    return false
  }

  private completeLocationAfterDelimiter(change: TextInputChange): TextMutation | undefined {
    const { before, after } = change
    if (!change.inputType.startsWith('insert') || before.selectionStart !== before.text.length
      || before.selectionEnd !== before.text.length || after.selectionStart !== after.text.length
      || after.selectionEnd !== after.text.length || !after.text.startsWith(before.text)) return
    const inserted = after.text.slice(before.text.length)
    if (!isCompletionDelimiter(inserted) || !this.snippets.getLocationQuery(before.text)) return
    const matches = this.snippets.getLocationSuggestions(before.text)
    if (matches.length !== 1) return
    const replacement = matches[0].replacement
    if (before.text.trim() === replacement) return
    return { start: 0, end: before.text.length, replacement, cursor: replacement.length + inserted.length }
  }

  private completeSnippetAfterDelimiter(change: TextInputChange): { active: boolean; mutation?: TextMutation } {
    if (!change.inputType.startsWith('insert')) return { active: false }
    if (change.before.selectionStart !== change.before.selectionEnd) return { active: false }
    if (change.after.selectionStart !== change.after.selectionEnd) return { active: false }

    const insertionStart = change.before.selectionStart
    const insertedLength = change.after.text.length - change.before.text.length
    if (insertedLength <= 0) return { active: false }
    const inserted = change.after.text.slice(insertionStart, insertionStart + insertedLength)
    if (!isCompletionDelimiter(inserted)) return { active: false }
    if (change.after.selectionStart !== insertionStart + inserted.length) return { active: false }
    const expectedText = change.before.text.slice(0, insertionStart)
      + inserted
      + change.before.text.slice(insertionStart)
    if (change.after.text !== expectedText) return { active: false }

    const active = this.snippets.getActiveQuery(change.before.text, insertionStart)
    if (!active) return { active: false }
    const suggestions = this.snippets.getSuggestions(change.before.text, insertionStart)
    if (suggestions.length !== 1) return { active: true }
    const suggestion = suggestions[0]
    this.recordSuggestionUsage(change.contextId, change.before, suggestion)
    return {
      active: true,
      mutation: {
        start: suggestion.start,
        end: suggestion.end,
        replacement: suggestion.replacement,
        cursor: suggestion.start + suggestion.replacement.length + inserted.length,
      },
    }
  }

  private recordSuggestionUsage(contextId: string, snapshot: TextInputSnapshot, suggestion: TextSuggestion): void {
    const history = wordsBefore(snapshot.text, suggestion.start, 4)
    const insertedWords = wordsBefore(suggestion.replacement, suggestion.replacement.length, 20)
    if (insertedWords.length > 0) this.learning.recordSequence(insertedWords, contextId, history)
  }

  async recordRejection(correction: AppliedCorrection): Promise<void> {
    const state = this.repository.getState()
    const originalKey = normalizeKey(correction.original)
    const suggestedKey = normalizeKey(correction.replacement)
    let rejection = state.rejectedCorrections.find(entry =>
      normalizeKey(entry.original) === originalKey && normalizeKey(entry.suggested) === suggestedKey)
    if (!rejection) {
      rejection = { original: correction.original, suggested: correction.replacement, rejectionCount: 0 }
      state.rejectedCorrections.push(rejection)
    }
    rejection.rejectionCount += 1
    const total = state.rejectedCorrections
      .filter(entry => normalizeKey(entry.original) === originalKey)
      .reduce((sum, entry) => sum + entry.rejectionCount, 0)
    if (total >= 2) await this.userDictionary.addWord(correction.original, 'learned')
    else await this.repository.saveNow()
  }

  private snapshotAfterMutation(snapshot: TextInputSnapshot, mutation: TextMutation): TextInputSnapshot {
    return {
      text: snapshot.text.slice(0, mutation.start) + mutation.replacement + snapshot.text.slice(mutation.end),
      selectionStart: mutation.cursor,
      selectionEnd: mutation.cursor,
      isComposing: false,
    }
  }
}

export const textAssistService = new TextAssistService()
