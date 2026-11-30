import { defineStore } from 'pinia'
import { loadStoredValue, saveStoredValue } from './persistence'
import {
  TEMPLATE_FIELDS, cloneTemplates, normalizeTemplateWords, templatesForContext, validTemplates,
  type TemplateContextId, type TemplateNode,
} from '@/services/text-assist/templates'

export const TEMPLATE_SETTINGS_KEY = 'text_template_settings_v1'
export interface TemplateSettings { version: 1; fields: Record<TemplateContextId, TemplateNode[]> }

function normalize(nodes: readonly TemplateNode[]): TemplateNode[] {
  return cloneTemplates(nodes).map(node => node.kind === 'category'
    ? { ...node, label: node.label.trim(), children: normalize(node.children) }
    : { ...node, label: node.label.trim(), ...(typeof node.followUp === 'object'
      ? { followUp: { kind: 'words', words: normalizeTemplateWords(node.followUp.words) } } : {}) })
}

export function hydrateTemplateSettings(value: unknown): TemplateSettings {
  const candidate = value as Partial<TemplateSettings> | null
  return {
    version: 1,
    fields: Object.fromEntries(Object.keys(TEMPLATE_FIELDS).map(key => {
      const nodes = candidate?.version === 1 ? candidate.fields?.[key as TemplateContextId] : undefined
      return [key, normalize(validTemplates(nodes) ? nodes : templatesForContext(key))]
    })) as TemplateSettings['fields'],
  }
}

export const useTemplateSettingsStore = defineStore('template-settings', {
  state: () => ({ config: hydrateTemplateSettings(null), saving: false }),
  actions: {
    async hydrate() {
      this.config = hydrateTemplateSettings(await loadStoredValue(TEMPLATE_SETTINGS_KEY))
    },
    async saveField(contextId: TemplateContextId, nodes: readonly TemplateNode[]) {
      if (this.saving) throw new Error('Die Vorlagen werden bereits gespeichert.')
      if (!Object.hasOwn(TEMPLATE_FIELDS, contextId) || !validTemplates(nodes)) {
        throw new Error('Bitte Bezeichnungen, Vorlagentexte und Wortlisten vollständig ausfüllen.')
      }
      this.saving = true
      try {
        const next = hydrateTemplateSettings(this.config)
        next.fields[contextId] = normalize(nodes)
        await saveStoredValue(TEMPLATE_SETTINGS_KEY, next)
        this.config = next
      } finally { this.saving = false }
    },
  },
})
