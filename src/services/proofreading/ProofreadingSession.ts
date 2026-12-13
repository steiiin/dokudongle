import type { TextInputChange, TextInputSnapshot } from '../text-assist/types'
import { damerauLevenshtein } from '../text-assist/text'
import { undoAfterBackwardDeletion } from '../text-assist/input-events'
import { abbreviationRanges, changedText, changedSegments, segmentText, shouldCheckChange, changeAllowsAutoCorrection } from './text'
import { getAutomaticReplacement, lexiconKey } from './policy'
import type { ProofreadingIssue, ProofreadingRequest, ProofreadingResult, ProofreadingSegment } from './types'

type Edit = { issue: ProofreadingIssue; replacement: string }
interface Job { request: ProofreadingRequest; text: string; automatic: ProofreadingSegment[] }
interface Options {
  id: string
  check(request: ProofreadingRequest): Promise<ProofreadingResult>
  snapshot(): TextInputSnapshot
  apply(snapshot: TextInputSnapshot): void
  publish(issues: ProofreadingIssue[]): void
  words(): { medical: string[]; user: string[] }
  reject?(issue: ProofreadingIssue, replacement: string): void
}
const key = (issue: ProofreadingIssue) => `${issue.ruleId}\0${issue.original}`

/** One outstanding request and one coalesced successor per editor. */
export class ProofreadingSession {
  private text = ''
  private revision = 0
  private generation = 0
  private enabled = false
  private running = false
  private pending?: Job
  private issues: ProofreadingIssue[] = []
  private ignored = new Set<string>()
  private rejected = new Set<string>()
  private transaction?: { before: TextInputSnapshot; after: string; cursor: number; edits: Edit[] }
  constructor(private readonly options: Options) {}
  get currentText() { return this.text }
  selectionChanged(snapshot: TextInputSnapshot) {
    if (this.transaction && (snapshot.selectionStart !== this.transaction.cursor || snapshot.selectionEnd !== this.transaction.cursor)) this.transaction = undefined
  }
  undoAfterDeletion(before: TextInputSnapshot, after: TextInputSnapshot, inputType: string): boolean {
    const transaction = this.transaction
    if (!transaction || before.text !== transaction.after || before.selectionStart !== transaction.cursor) return false
    const confirmed = undoAfterBackwardDeletion(before, after, inputType, () => ({ start: 0, end: before.text.length, replacement: '', cursor: 0 }))
    return !!confirmed && this.undo(true, before)
  }

  configure(enabled: boolean, generation: number) {
    this.enabled = enabled
    this.generation = generation
    this.revision++
    this.pending = undefined
    this.transaction = undefined
    this.publish([])
  }
  observe(text: string) {
    if (text === this.text) return
    const change = changedText(this.text, text)
    const offset = change.afterEnd - change.beforeEnd
    this.text = text
    if (this.transaction && text !== this.transaction.after) this.transaction = undefined
    this.revision++
    this.pending = undefined
    this.publish(this.issues.flatMap(issue => issue.end <= change.start ? [issue]
      : issue.start >= change.beforeEnd ? [{ ...issue, start: issue.start + offset, end: issue.end + offset }] : []))
  }
  refresh() {
    this.observe(this.options.snapshot().text)
    this.enqueue(segmentText(this.text), [])
  }
  change(change: TextInputChange) {
    this.observe(change.after.text)
    if (!shouldCheckChange(change)) return
    const segments = changedSegments(change.before.text, change.after.text)
    const difference = changedText(change.before.text, change.after.text)
    this.enqueue(segments, changeAllowsAutoCorrection(change) ? segments.filter(segment => segment.start < difference.afterEnd) : [])
  }
  ignore(issue: ProofreadingIssue) {
    this.ignored.add(key(issue))
    this.publish(this.issues.filter(candidate => key(candidate) !== key(issue)))
  }
  replace(issue: ProofreadingIssue, replacement: string): boolean {
    if (!this.issues.includes(issue) || !issue.replacements.includes(replacement)) return false
    return this.apply([{ issue, replacement }])
  }
  undo(backspace = false, previous?: TextInputSnapshot): boolean {
    const transaction = this.transaction
    const current = previous ?? this.options.snapshot()
    if (!transaction || current.isComposing || current.text !== transaction.after) return false
    if (backspace && (current.selectionStart !== current.selectionEnd || current.selectionStart !== transaction.cursor)) return false
    for (const edit of transaction.edits) {
      this.rejected.add(key(edit.issue))
      this.options.reject?.(edit.issue, edit.replacement)
    }
    this.transaction = undefined
    const restored = { ...transaction.before }
    if (backspace && restored.selectionStart === restored.selectionEnd && /[\s\p{P}]/u.test(restored.text[restored.selectionStart - 1] ?? '')) {
      restored.text = restored.text.slice(0, restored.selectionStart - 1) + restored.text.slice(restored.selectionStart)
      restored.selectionStart--; restored.selectionEnd--
    }
    this.observe(restored.text)
    this.options.apply(restored)
    this.refresh()
    return true
  }
  private publish(issues: ProofreadingIssue[]) { this.issues = issues; this.options.publish(issues) }
  private enqueue(segments: ProofreadingSegment[], automatic: ProofreadingSegment[]) {
    if (!this.enabled || this.options.snapshot().isComposing || !segments.length) return
    // A previous in-flight request may become stale: include all text in its successor.
    if (this.running) segments = segmentText(this.text)
    this.pending = { text: this.text, automatic, request: {
      sessionId: this.options.id, revision: this.revision, generation: this.generation, segments,
    } }
    void this.drain()
  }
  private async drain() {
    if (this.running) return
    this.running = true
    try {
      while (this.pending) {
        const job = this.pending
        this.pending = undefined
        try {
          const result = await this.options.check(job.request)
          const snapshot = this.options.snapshot()
          if (!this.enabled || snapshot.isComposing || snapshot.text !== job.text || result.sessionId !== this.options.id
            || result.revision !== this.revision || result.generation !== this.generation) continue
          const words = this.options.words()
          const medical = new Set(words.medical.map(lexiconKey))
          const user = new Set(words.user.map(lexiconKey))
          // Phrases suppress only spelling matches wholly inside a complete accepted phrase.
          const acceptedRanges: { start: number; end: number }[] = []
          for (const word of [...words.medical, ...words.user]) {
            const escaped = word.split(/\s+/u).map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')
            const expression = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${escaped}(?![\\p{L}\\p{M}\\p{N}])`, 'giu')
            for (const match of job.text.matchAll(expression)) acceptedRanges.push({ start: match.index!, end: match.index! + match[0].length })
          }
          const edits: Edit[] = []
          const abbreviations = abbreviationRanges(job.text)
          const incoming = result.issues.filter(issue => job.text.slice(issue.start, issue.end) === issue.original
            && !this.ignored.has(key(issue)) && !(issue.kind === 'spelling'
              && acceptedRanges.some(range => range.start <= issue.start && range.end >= issue.end)))
          for (const issue of incoming) {
            if (issue.kind === 'spelling') {
              const extra = [...words.medical, ...words.user].filter(word => damerauLevenshtein(word, issue.original) <= 2)
              issue.replacements = [...new Set([...issue.replacements, ...extra])].sort((a, b) =>
                damerauLevenshtein(a, issue.original) - damerauLevenshtein(b, issue.original)
                || Number(medical.has(lexiconKey(b))) - Number(medical.has(lexiconKey(a))))
            }
            const segment = job.request.segments.find(range => range.start <= issue.start && range.end >= issue.end)
            // Grammar ranges can omit an abbreviation's final dot (e.g. "Pat").
            const touchesAbbreviation = abbreviations.some(range => range.start < issue.end && range.end > issue.start)
            const replacement = segment && !touchesAbbreviation ? getAutomaticReplacement(issue, {
              segmentComplete: segment.complete, startsSentence: segment.startsSentence,
              atSegmentStart: job.text.slice(segment.start, issue.start).trim().length === 0,
              protocolFragment: !segment.complete, medicalWords: medical, userWords: user,
            }) : null
            issue.action = replacement == null ? 'suggest' : 'auto'
            if (replacement != null && !this.rejected.has(key(issue))
              && job.automatic.some(range => range.start <= issue.start && range.end >= issue.end)) edits.push({ issue, replacement })
          }
          this.publish([...this.issues.filter(issue => !job.request.segments.some(segment => issue.start < segment.end && issue.end > segment.start)), ...incoming])
          if (edits.length) this.apply(edits)
        } catch { /* The manager exposes failure and retry; editing remains available. */ }
      }
    } finally { this.running = false }
  }
  private apply(edits: Edit[]): boolean {
    const before = this.options.snapshot()
    if (!this.enabled || before.isComposing || before.text !== this.text) return false
    const sorted = edits.slice().sort((a, b) => a.issue.start - b.issue.start || a.issue.end - b.issue.end)
    // Overlapping findings require the user's choice; never choose by incidental rule order.
    const compatible = sorted.filter(edit => !sorted.some(other => other !== edit && other.issue.start < edit.issue.end && other.issue.end > edit.issue.start))
    if (!compatible.length || compatible.some(edit => before.text.slice(edit.issue.start, edit.issue.end) !== edit.issue.original)) return false
    const mapPosition = (position: number) => {
      let offset = 0
      for (const { issue, replacement } of compatible) {
        if (position < issue.start) break
        if (position < issue.end) return issue.start + offset + Math.min(position - issue.start, replacement.length)
        offset += replacement.length - (issue.end - issue.start)
      }
      return position + offset
    }
    let text = before.text
    for (const { issue, replacement } of compatible.slice().reverse()) text = text.slice(0, issue.start) + replacement + text.slice(issue.end)
    this.observe(text)
    this.transaction = { before, after: text, cursor: mapPosition(before.selectionStart), edits: compatible }
    this.options.apply({ text, selectionStart: mapPosition(before.selectionStart), selectionEnd: mapPosition(before.selectionEnd), isComposing: false })
    this.refresh()
    return true
  }
}
