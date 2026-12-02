import { Capacitor, registerPlugin } from '@capacitor/core'

interface InputSuggestionsPlugin {
  setSuggestionsDisabled(options: { disabled: boolean }): Promise<void>
}

const InputSuggestions = registerPlugin<InputSuggestionsPlugin>('InputSuggestions')

let activeOwner: string | null = null
let revision = 0
let appliedDisabled: boolean | undefined
let nativeQueue = Promise.resolve()

export function setInputSuggestionsOwner(owner: string, disabled: boolean): Promise<void> {
  activeOwner = owner
  return applySuggestionsDisabled(disabled)
}

export function updateInputSuggestionsOwner(owner: string, disabled: boolean): Promise<void> {
  return owner === activeOwner ? applySuggestionsDisabled(disabled) : Promise.resolve()
}

export function clearInputSuggestionsOwner(owner: string): Promise<void> {
  if (owner !== activeOwner) return Promise.resolve()
  activeOwner = null
  return applySuggestionsDisabled(false)
}

export async function setInputSuggestionsDisabled(disabled: boolean): Promise<void> {
  if (activeOwner !== null) return
  return applySuggestionsDisabled(disabled)
}

function applySuggestionsDisabled(disabled: boolean): Promise<void> {
  const request = ++revision
  if (Capacitor.getPlatform() !== 'android') return Promise.resolve()
  nativeQueue = nativeQueue.then(async () => {
    if (request !== revision || appliedDisabled === disabled) return
    await InputSuggestions.setSuggestionsDisabled({ disabled })
    appliedDisabled = disabled
  }).catch(error => {
    console.warn('Could not update Android input suggestions mode', error)
  })
  return nativeQueue
}
