import type { TextInputSnapshot, TextMutation } from './types'
import { normalizeKey, wordAroundCursor } from './text'

export type TemplateFollowUp = 'locations' | { kind: 'words'; words: string[] }

export const TEMPLATE_FIELDS = {
  situation: 'Situation',
  'abcde.bleeding': 'Blutung',
  'sampler.symptoms': 'Symptome',
  'sampler.pler': 'PLER',
  'treatment.tasks': 'Verlauf',
} as const
export type TemplateContextId = keyof typeof TEMPLATE_FIELDS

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

// Also works on Vue proxies; structuredClone does not.
export const cloneTemplates = (nodes: readonly TemplateNode[]): TemplateNode[] => nodes.map(node => node.kind === 'category'
  ? { ...node, children: cloneTemplates(node.children) }
  : { ...node, ...(typeof node.followUp === 'object' ? { followUp: { kind: 'words', words: [...node.followUp.words] } } : {}) })

export const normalizeTemplateWords = (words: readonly string[]): string[] => {
  const seen = new Set<string>()
  return words.map(word => word.trim()).filter(word => {
    const key = normalizeKey(word)
    if (!word || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function validTemplates(value: unknown): value is TemplateNode[] {
  const ids = new Set<string>()
  const visit = (nodes: unknown): boolean => Array.isArray(nodes) && nodes.every(node => {
    if (!node || typeof node.id !== 'string' || !node.id.trim() || ids.has(node.id)
      || typeof node.label !== 'string' || !node.label.trim()) return false
    ids.add(node.id)
    if (node.kind === 'category') return visit(node.children)
    if (node.kind !== 'template' || typeof node.text !== 'string' || !node.text.trim()) return false
    return node.followUp === undefined || node.followUp === 'locations'
      || (node.followUp?.kind === 'words' && Array.isArray(node.followUp.words)
        && node.followUp.words.every((word: unknown) => typeof word === 'string')
        && normalizeTemplateWords(node.followUp.words).length > 0)
  })
  return visit(value)
}

export function visibleTemplates(nodes: readonly TemplateNode[]): TemplateNode[] {
  return nodes.flatMap<TemplateNode>(node => {
    if (node.kind === 'template') return [node]
    const children = visibleTemplates(node.children)
    return children.length ? [{ ...node, children }] : []
  })
}

export interface TemplateRow { node: TemplateNode; parentId: string | null; depth: number; path: string }
export function templateRows(nodes: readonly TemplateNode[], parentId: string | null = null, depth = 0, path = ''): TemplateRow[] {
  return nodes.flatMap(node => {
    const labelPath = path ? `${path} / ${node.label}` : node.label
    return [{ node, parentId, depth, path: labelPath },
      ...(node.kind === 'category' ? templateRows(node.children, node.id, depth + 1, labelPath) : [])]
  })
}

export function templateParentOptions(nodes: readonly TemplateNode[], id: string): TemplateRow[] {
  const node = templateRows(nodes).find(row => row.node.id === id)?.node
  const excluded = new Set([id, ...(node?.kind === 'category' ? templateRows(node.children).map(row => row.node.id) : [])])
  return templateRows(nodes).filter(row => row.node.kind === 'category' && !excluded.has(row.node.id))
}

/** Removing a category promotes its children, rather than deleting their templates. */
export function removeTemplateNode(nodes: readonly TemplateNode[], id: string): TemplateNode[] {
  return nodes.flatMap(node => node.id === id ? (node.kind === 'category' ? cloneTemplates(node.children) : [])
    : [node.kind === 'category' ? { ...node, children: removeTemplateNode(node.children, id) } : node])
}

export function moveTemplateNode(nodes: readonly TemplateNode[], id: string, parentId: string | null): TemplateNode[] {
  const rows = templateRows(nodes)
  const source = rows.find(row => row.node.id === id)
  if (!source || source.parentId === parentId
    || (parentId !== null && !templateParentOptions(nodes, id).some(row => row.node.id === parentId))) return cloneTemplates(nodes)
  const extract = (items: readonly TemplateNode[]): TemplateNode[] => items.filter(node => node.id !== id)
    .map(node => node.kind === 'category' ? { ...node, children: extract(node.children) } : node)
  const insert = (items: readonly TemplateNode[]): TemplateNode[] => items.map(node => node.kind === 'category'
    ? { ...node, children: node.id === parentId ? [...node.children, source.node] : insert(node.children) } : node)
  const next = extract(nodes)
  return cloneTemplates(parentId === null ? [...next, source.node] : insert(next))
}

/** Dragging only changes sibling order; parent changes use the explicit picker. */
export function reorderTemplateNodes(nodes: readonly TemplateNode[], from: number, to: number): TemplateNode[] {
  const rows = templateRows(nodes)
  const source = rows[from]
  const target = rows[to]
  if (!source || !target || source.parentId !== target.parentId) return cloneTemplates(nodes)
  const reorder = (items: readonly TemplateNode[], parentId: string | null): TemplateNode[] => {
    const next = cloneTemplates(items)
    if (parentId === source.parentId) {
      const start = next.findIndex(node => node.id === source.node.id)
      const end = next.findIndex(node => node.id === target.node.id)
      next.splice(end, 0, ...next.splice(start, 1))
      return next
    }
    return next.map(node => node.kind === 'category' ? { ...node, children: reorder(node.children, node.id) } : node)
  }
  return reorder(nodes, null)
}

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
  const separator = template.followUp && !/\s$/u.test(template.text) ? ' ' : ''
  const replacement = leading + template.text + separator + trailing
  return { start, end, replacement, cursor: start + replacement.length - (template.followUp ? trailing.length : 0) }
}
