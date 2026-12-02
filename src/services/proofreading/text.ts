import type { TextInputChange } from '../text-assist/types'
import type { ProofreadingSegment } from './types'

const ABBREVIATIONS = /(?<![\p{L}\p{N}])(?:z\.\s*b\.|d\.\s*h\.|u\.\s*a\.|u\.\s*u\.|i\.\s*v\.|i\.\s*m\.|s\.\s*c\.|p\.\s*o\.|v\.\s*a\.|z\.\s*n\.|(?:Pat|Dr|Prof|bzw|ggf|ca|inkl|exkl|evtl|vgl|usw|etc|Nr|Abb|Anm|geb|li|re|bds|Min|Sek|Std|max|min|med|Tel)\.)(?!\p{L})/giu
const INITIALS = /(?<![\p{L}\p{N}])\p{Lu}\.(?=\s*(?:(?:von|van|de)\s+)?\p{Lu})/gu
const DATES = /\b\d{1,2}\.\s*\d{1,2}\.\s*\d{2,4}\b/gu
const DELIMITER = /[\s\p{P}]/u

export function abbreviationRanges(text: string): { start: number; end: number }[] {
  return Array.from(text.matchAll(ABBREVIATIONS), match => ({ start: match.index, end: match.index + match[0].length }))
}

export function segmentText(text: string): ProofreadingSegment[] {
  const protectedDots = new Set<number>()
  for (const expression of [ABBREVIATIONS, INITIALS, DATES]) {
    for (const match of text.matchAll(expression)) {
      for (let i = 0; i < match[0].length; i++) if (match[0][i] === '.') protectedDots.add(match.index + i)
    }
  }
  const segments: ProofreadingSegment[] = []
  let start = 0
  let startsSentence = true
  const append = (end: number, complete: boolean) => {
    const value = text.slice(start, end)
    if (value.trim()) segments.push({ start, end, text: value, complete, startsSentence })
  }
  for (let i = 0; i < text.length; i++) {
    const character = text[i]
    if (character === '.') {
      if (protectedDots.has(i) || (/\d/u.test(text[i - 1] ?? '') && /\d/u.test(text[i + 1] ?? '')) || text[i + 1] === '.') continue
      append(i + 1, true)
      start = i + 1
      startsSentence = true
    } else if (character === ';') {
      append(i + 1, true)
      start = i + 1
      startsSentence = false
    } else if (/[\r\n\u2028\u2029]/u.test(character)) {
      append(i, true)
      if (character === '\r' && text[i + 1] === '\n') i++
      start = i + 1
      startsSentence = false
    }
  }
  append(text.length, false)
  return segments
}

const insideSurrogate = (text: string, index: number) => /[\uD800-\uDBFF]/u.test(text[index - 1] ?? '') && /[\uDC00-\uDFFF]/u.test(text[index] ?? '')

export function changedText(before: string, after: string) {
  let start = 0
  while (start < before.length && start < after.length && before[start] === after[start]) start++
  if (insideSurrogate(before, start) || insideSurrogate(after, start)) start--
  let beforeEnd = before.length
  let afterEnd = after.length
  while (beforeEnd > start && afterEnd > start && before[beforeEnd - 1] === after[afterEnd - 1]) { beforeEnd--; afterEnd-- }
  if (insideSurrogate(before, beforeEnd)) beforeEnd++
  if (insideSurrogate(after, afterEnd)) afterEnd++
  return { start, beforeEnd, afterEnd, removed: before.slice(start, beforeEnd), inserted: after.slice(start, afterEnd) }
}

export function changedSegments(before: string, after: string): ProofreadingSegment[] {
  if (before === after) return []
  const change = changedText(before, after)
  const segments = segmentText(after)
  const touched = segments.filter(segment => segment.start <= change.afterEnd && segment.end >= change.start)
  if (!touched.length) {
    const previous = segments.filter(segment => segment.end <= change.start).at(-1)
    if (previous) touched.push(previous)
  }
  return touched
}

export function shouldCheckChange(change: TextInputChange): boolean {
  if (change.after.isComposing || change.before.text === change.after.text) return false
  const difference = changedText(change.before.text, change.after.text)
  return /^(?:delete|history|insertFrom|insertReplacement|insertParagraph|insertLineBreak)/u.test(change.inputType)
    || change.before.isComposing || !!difference.removed || DELIMITER.test(difference.inserted)
}

export function changeAllowsAutoCorrection(change: TextInputChange): boolean {
  return shouldCheckChange(change) && /^(?:insertText|insertCompositionText|insertParagraph|insertLineBreak)$/u.test(change.inputType)
    && DELIMITER.test(changedText(change.before.text, change.after.text).inserted)
}

export function utf8OffsetToUtf16(text: string, offset: number): number {
  if (!Number.isInteger(offset) || offset < 0) throw new RangeError('Invalid UTF-8 offset')
  if (offset === 0) return 0
  let bytes = 0
  let units = 0
  for (const character of text) {
    const code = character.codePointAt(0)!
    bytes += code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4
    units += character.length
    if (bytes === offset) return units
    if (bytes > offset) throw new RangeError('UTF-8 offset splits a character')
  }
  throw new RangeError('UTF-8 offset exceeds text length')
}

export function utf8RangeToUtf16(text: string, start: number, end: number) {
  if (end < start) throw new RangeError('Invalid UTF-8 range')
  return { start: utf8OffsetToUtf16(text, start), end: utf8OffsetToUtf16(text, end) }
}
