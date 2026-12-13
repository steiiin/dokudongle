import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gunzipSync, gzipSync } from 'node:zlib'
import init, { LtEngine } from '../node_modules/lingotweaker-wasm/web/lt_wasm.js'
import { createHunspellFromStrings } from 'hunspell-wasm'

const root = new URL('../', import.meta.url)
const read = path => readFile(new URL(path, root))
const manifest = JSON.parse(await read('public/proofreading/manifest.json'))
const pack = gunzipSync(await read(`public/${manifest.pack.url}`))
const wasmBytes = gunzipSync(await read(`public/${manifest.wasm.url}`))
const started = performance.now()
const wasm = await init({ module_or_path: wasmBytes })
const instantiated = performance.now()
const engine = new LtEngine('de-DE', pack, JSON.stringify({ variant: 'de-DE', picky: false, disabledRules: ['UPPERCASE_SENTENCE_START'] }))
const ready = performance.now()
assert.deepEqual(JSON.parse(engine.compile_failures_json()), [])
const cases = [
  ['Der Patietn ist wach.', 'GERMAN_SPELLER_RULE', 'Patient'],
  ['Die Patient ist wach.', 'SIMPLE_AGREEMENT_MAS', 'Der Patient'],
  ['Der Patient sind wach.', 'DE_SUBJECT_VERB_AGREEMENT', 'ist'],
  ['Der Patient ist ist wach.', 'GERMAN_WORD_REPEAT_RULE', 'ist'],
  ['Der Patient hat schmerzen.', 'SCHNUPFEN_SUBST', 'Schmerzen'],
  ['Schnerzen', 'GERMAN_SPELLER_RULE', 'Schmerzen'],
  ['Schnerzen', 'GERMAN_SPELLER_RULE', 'Scherzen'],
  ['Schmerzen', null, null],
  ['Scherzen', null, null],
  ['Leberzirrhose Leberzirrhosen Schienung Schienungen Tremor Reflux.', null, null],
]
const checks = cases.map(([text, rule, replacement]) => {
  const start = performance.now()
  const matches = JSON.parse(engine.check_matches_json(text)).matches
  const ms = performance.now() - start
  if (rule) assert(matches.some(match => match.rule_id === rule && match.suggestions.some(value => value.value === replacement)), text)
  else assert.deepEqual(matches, [], text)
  const warm = performance.now()
  engine.check_matches_json(text)
  return { text, firstMs: ms, warmMs: performance.now() - warm, rules: matches.map(match => match.rule_id) }
})
const extra = ['Der Patient ist ist wach.', 'Der der Patient ist wach.', 'Patient hat hat Schmerzen.', 'Der Patient hat schmerzen.', 'krankenhaus ']
const ruleFixtures = extra.map(text => ({ text, matches: JSON.parse(engine.check_matches_json(text)).matches }))
const wasmMemoryMiB = wasm.memory.buffer.byteLength / 1024 / 1024
engine.free()
const entries = source => source.toString().split(/\r?\n/).filter((line, index) => line && !(index === 0 && /^\d+$/.test(line)) && !line.startsWith('#'))
const [aff, standard, medical] = await Promise.all([read('node_modules/dictionary-de/index.aff'), read('src/assets/dictionaries/de.dic'), read('src/assets/dictionaries/medical.de.dic')])
const dictionary = [...entries(standard), ...entries(medical)]
const hunspellStart = performance.now()
const legacy = await createHunspellFromStrings(aff.toString(), `${dictionary.length}\n${dictionary.join('\n')}\n`)
const hunspellReady = performance.now()
const suggestions = legacy.getSpellingSuggestions('Patietn')
assert(suggestions.includes('Patient'))
const hunspellCheckMs = performance.now() - hunspellReady
// Compare the allocated linear WASM memories, rather than combined process RSS.
const hunspellWasmMemoryMiB = legacy.wasmModule.HEAPU8.buffer.byteLength / 1024 / 1024
const hunspellWasmGzipBytes = gzipSync(await read('node_modules/hunspell-wasm/wasm/hunspell.wasm'), { level: 9 }).byteLength
legacy.dispose()
console.log(JSON.stringify({ node: process.version, platform: process.platform, arch: process.arch,
  assets: { packGzipBytes: manifest.pack.bytes, wasmGzipBytes: manifest.wasm.bytes },
  lingoTweaker: { instantiateMs: instantiated - started, constructMs: ready - instantiated, wasmMemoryMiB, checks },
  hunspell: { initializeMs: hunspellReady - hunspellStart, suggestionMs: hunspellCheckMs,
    dictionaryBytes: standard.length + medical.length + aff.length, wasmMemoryMiB: hunspellWasmMemoryMiB, wasmGzipBytes: hunspellWasmGzipBytes }, ruleFixtures,
}, null, 2))
