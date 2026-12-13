import { damerauLevenshtein } from '../text-assist/text'
import type { ProofreadingIssue, ProofreadingPolicyContext } from './types'

export const AUTO_GRAMMAR_RULES = new Set([
  'DE_CASE', 'SCHNUPFEN_SUBST', 'SIMPLE_AGREEMENT_MAS', 'DE_SUBJECT_VERB_AGREEMENT', 'GERMAN_WORD_REPEAT_RULE',
])
const NEGATION = /(?<!\p{L})(?:kein(?:e|en|em|er|es)?|nicht|ohne|negativ|verneint|nein|nie|weder|noch|ausgeschlossen)(?!\p{L})/iu
const UNIT = /(?<!\p{L})(?:mg|g|kg|µg|μg|ug|ng|ml|l|dl|mm|cm|m|km|mmhg|bpm|mmol|mol|ie|iu|sek|min|std|°c|°f)(?!\p{L})/iu
const WORDS = /[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu
export const lexiconKey = (value: string): string => value.normalize('NFC').toLocaleLowerCase('de-DE').trim()
const protectedText = (value: string): boolean => /\p{N}/u.test(value) || NEGATION.test(value) || UNIT.test(value)
  || /(?<!\p{L})\p{Lu}{2,}(?!\p{L})/u.test(value) || /(?<!\p{L})(?:[\p{L}]{1,3}\.)/u.test(value)

export function getAutomaticReplacement(issue: ProofreadingIssue, context: ProofreadingPolicyContext): string | null {
  if (protectedText(issue.original) || context.userWords?.has(lexiconKey(issue.original))) return null
  const candidates = [...new Set(issue.replacements)].filter(candidate => candidate !== issue.original)
  let replacement: string | undefined
  const caseOnly = candidates.filter(candidate => lexiconKey(candidate) === lexiconKey(issue.original))
  if (issue.kind === 'spelling') {
    if (caseOnly.length === 1) replacement = caseOnly[0]
    else if (!caseOnly.length && Array.from(issue.original).length >= 5) {
      const nearest = candidates.filter(candidate => damerauLevenshtein(issue.original, candidate) === 1)
      if (nearest.length === 1) replacement = nearest[0]
      else {
        const medical = nearest.filter(candidate => context.medicalWords?.has(lexiconKey(candidate)))
        if (medical.length === 1) replacement = medical[0]
      }
    }
  } else if (issue.kind === 'grammar' && AUTO_GRAMMAR_RULES.has(issue.ruleId) && candidates.length === 1) {
    if (issue.ruleId === 'DE_CASE' && context.atSegmentStart && (!context.startsSentence || context.protocolFragment)) return null
    if (context.segmentComplete || (issue.ruleId === 'DE_CASE' && caseOnly.length === 1)) replacement = candidates[0]
  }
  if (replacement === undefined || protectedText(replacement)) return null
  const replacedWords = new Set((replacement.match(WORDS) ?? []).map(lexiconKey))
  if ((issue.original.match(WORDS) ?? []).some(word => {
    const key = lexiconKey(word)
    return (context.medicalWords?.has(key) || context.userWords?.has(key)) && !replacedWords.has(key)
  })) return null
  return replacement
}
