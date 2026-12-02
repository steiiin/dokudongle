import { expect, test, vi } from 'vitest'
const native = vi.hoisted(() => ({ setSuggestionsDisabled: vi.fn().mockResolvedValue(undefined) }))
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'android' }, registerPlugin: () => native }))
import { setInputSuggestionsOwner, updateInputSuggestionsOwner, clearInputSuggestionsOwner } from '@/plugins/input-suggestions'
test('only the focused owner controls the keyboard, including queued mode changes', async () => {
  await setInputSuggestionsOwner('first', true)
  await setInputSuggestionsOwner('second', true)
  await clearInputSuggestionsOwner('first')
  expect(native.setSuggestionsDisabled).toHaveBeenCalledTimes(1)
  await updateInputSuggestionsOwner('second', false)
  expect(native.setSuggestionsDisabled).toHaveBeenLastCalledWith({ disabled: false })
  await Promise.all([updateInputSuggestionsOwner('second', true), updateInputSuggestionsOwner('second', false)])
  expect(native.setSuggestionsDisabled).toHaveBeenCalledTimes(2)
  await clearInputSuggestionsOwner('second')
  expect(native.setSuggestionsDisabled).toHaveBeenCalledTimes(2)
})
