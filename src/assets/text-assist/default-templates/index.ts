import type { TemplateNode } from '@/services/text-assist/templates'

const defaultTemplates: Readonly<Record<string, readonly TemplateNode[]>> = {
  situation: [{
    kind: 'template',
    id: 'arrival',
    label: 'Bei Eintreffen',
    text: 'Beim Eintreffen ',
    followUp: {
      kind: 'words',
      words: [
        'sitzend',
        'liegend',
        'in Rückenlage',
        'in Bauchlage',
        'stehend',
        'in Stabiler Seitenlage',
        'in Embryonalstellung',
        'im Fahrzeug',
      ],
    },
  }],
  'treatment.tasks': [{
    kind: 'category', id: 'result', label: 'Ergebnis', children: [
      { kind: 'template', id: 'remain', label: 'Verbleib vor Ort', text: 'Verbleib vor Ort' },
      { kind: 'template', id: 'hospital', label: 'Zielklinik', text: 'Zielklinik ', followUp: 'locations' },
    ],
  }],
}

export default defaultTemplates
