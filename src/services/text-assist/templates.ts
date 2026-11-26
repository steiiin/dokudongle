import type { TextInputSnapshot, TextMutation } from './types'
import { wordAroundCursor } from './text'

export type TemplateFollowUp = 'locations'

export interface TextTemplate {
  kind: 'template'
  id: string
  label: string
  text: string
  followUp?: TemplateFollowUp
}

export interface TemplateCategory {
  kind: 'category'
  id: string
  label: string
  children: readonly TemplateNode[]
}

export type TemplateNode = TextTemplate | TemplateCategory

const catalog: Readonly<Record<string, readonly TemplateNode[]>> = {
  'treatment.tasks': [{
    kind: 'category', id: 'result', label: 'Ergebnis', children: [
      { kind: 'template', id: 'remain', label: 'Verbleib vor Ort', text: 'Verbleib vor Ort' },
      { kind: 'template', id: 'hospital', label: 'Zielklinik', text: 'Zielklinik ', followUp: 'locations' },
    ],
  }],
}

export const templatesForContext = (contextId: string): readonly TemplateNode[] => catalog[contextId] ?? []

export const templateInsertion = (snapshot: TextInputSnapshot, template: TextTemplate): TextMutation => {
  let start = snapshot.selectionStart
  let end = snapshot.selectionEnd
  if (start === end) {
    const word = wordAroundCursor(snapshot.text, start)
    if (word && word.start < start && start < word.end) start = end = word.end
  }
  const before = snapshot.text.slice(0, start)
  const after = snapshot.text.slice(end)
  const leading = /[\p{L}\p{M}\p{N}_]$/u.test(before) ? ' ' : ''
  const trailing = /[\p{L}\p{M}\p{N}_]/u.test(Array.from(after)[0] ?? '')
    && (template.followUp || !/\s$/u.test(template.text)) ? ' ' : ''
  const replacement = leading + template.text + trailing
  return { start, end, replacement, cursor: start + replacement.length - (template.followUp ? trailing.length : 0) }
}
