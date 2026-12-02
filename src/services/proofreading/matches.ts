import { utf8RangeToUtf16, abbreviationRanges } from './text'
import type { EngineMatch, ProofreadingIssue, ProofreadingSegment } from './types'

export function adaptMatches(segment: ProofreadingSegment, matches: EngineMatch[]): ProofreadingIssue[] {
  return matches.flatMap(match => {
    if (match.picky || /style/i.test(match.issue_type) || (['STYLE', 'REDUNDANCY', 'CORRESPONDENCE'].includes(match.category_id) && match.rule_id !== 'GERMAN_WORD_REPEAT_RULE')) return []
    // Medical notes frequently contain fragments. Sentence-start capitalization
    // belongs to the field's explicit capitalization option, not the checker.
    if (match.rule_id === 'UPPERCASE_SENTENCE_START') return []
    const range = utf8RangeToUtf16(segment.text, match.range.start, match.range.end)
    const original = segment.text.slice(range.start, range.end)
    const spelling = match.match_type === 'UnknownWord' || /misspell|unknownword/i.test(match.issue_type)
    if (spelling && abbreviationRanges(segment.text).some(abbreviation => abbreviation.start <= range.start && abbreviation.end >= range.end)) return []
    return [{
      start: segment.start + range.start, end: segment.start + range.end, original,
      replacements: [...new Set(match.suggestions.map(suggestion => suggestion.value))],
      ruleId: match.rule_id, message: match.message.replace(/<[^>]*>/g, '').trim(),
      kind: spelling ? 'spelling' : /typograph/i.test(match.issue_type) ? 'typography' : 'grammar',
      action: 'suggest',
    } satisfies ProofreadingIssue]
  })
}
