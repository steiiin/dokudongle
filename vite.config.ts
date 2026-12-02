import Components from 'unplugin-vue-components/vite'
import legacy from '@vitejs/plugin-legacy'
import vue from '@vitejs/plugin-vue'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'path'
import { configDefaults, defineConfig, type Plugin } from 'vitest/config'

const VIRTUAL_DICTIONARY_DE = 'virtual:dictionary-de'
const RESOLVED_VIRTUAL_DICTIONARY_DE = `\0${VIRTUAL_DICTIONARY_DE}`
const VIRTUAL_MEDICAL_DE = 'virtual:medical-de'
const RESOLVED_VIRTUAL_MEDICAL_DE = `\0${VIRTUAL_MEDICAL_DE}`

const dictionaryEntries = (source: string): string[] => source.split(/\r?\n/)
  .slice(1)
  .filter(line => line.length > 0 && !/^\s/.test(line))

const dictionaryDeBrowserPlugin = (): Plugin => ({
  name: 'dictionary-de-browser',
  resolveId(id: string) {
    if (id === VIRTUAL_DICTIONARY_DE) return RESOLVED_VIRTUAL_DICTIONARY_DE
    if (id === VIRTUAL_MEDICAL_DE) return RESOLVED_VIRTUAL_MEDICAL_DE
    return null
  },
  async load(id: string) {
    if (id !== RESOLVED_VIRTUAL_DICTIONARY_DE && id !== RESOLVED_VIRTUAL_MEDICAL_DE) return null

    const medicalPath = fileURLToPath(new URL('./src/assets/dictionaries/medical.de.dic', import.meta.url))
    this.addWatchFile(medicalPath)
    const medicalEntries = dictionaryEntries(await readFile(medicalPath, 'utf8'))
    if (id === RESOLVED_VIRTUAL_MEDICAL_DE) {
      const formsPath = fileURLToPath(new URL('./src/assets/dictionaries/medical-forms.json', import.meta.url))
      this.addWatchFile(formsPath)
      const words: string[] = JSON.parse(await readFile(formsPath, 'utf8'))
      return `export default ${JSON.stringify(words)}`
    }

    const entryUrl = import.meta.resolve('dictionary-de')
    const packageDirectory = new URL('.', entryUrl)
    const dictionaryPath = fileURLToPath(new URL('./src/assets/dictionaries/de.dic', import.meta.url))
    this.addWatchFile(dictionaryPath)
    const [aff, source] = await Promise.all([
      readFile(fileURLToPath(new URL('index.aff', packageDirectory)), 'utf8'),
      readFile(dictionaryPath, 'utf8'),
    ])
    // Merge entries with their flags intact and recalculate the header so edits
    // to either source dictionary do not require maintaining its entry count.
    const entries = [...dictionaryEntries(source), ...medicalEntries]
    const dic = [String(entries.length), ...entries, ''].join('\n')

    return `export default ${JSON.stringify({ aff, dic })}`
  },
})

const explicitLingoTweakerWasmPlugin = (): Plugin => ({
  name: 'lingotweaker-explicit-wasm',
  enforce: 'pre',
  transform(code, id) {
    if (!id.replace(/\\/g, '/').endsWith('/lingotweaker-wasm/web/lt_wasm.js')) return null
    const fallback = "module_or_path = new URL('lt_wasm_bg.wasm', import.meta.url);"
    if (!code.includes(fallback)) throw new Error('Review LingoTweaker WASM loader after upgrading the pinned package.')
    return { code: code.replace(fallback, "throw new Error('Pass the verified local WASM bytes to initialize LingoTweaker.');"), map: null }
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  // The worker starts in the background. Avoid a dependency-optimizer page reload then.
  optimizeDeps: { exclude: ['lingotweaker-wasm'] },
  build: {
    cssMinify: 'esbuild',
    rolldownOptions: {
      onLog(level, log, defaultHandler) {
        if (level === 'warn' && log.plugin === 'rolldown:vite-resolve') {
          const match = log.message.replace(/\\/g, '/').match(
            /^Module "([^"]+)" has been externalized for browser compatibility, imported by "[^"]*\/node_modules\/hunspell-wasm\/([^"]+)"\./,
          )
          // We load dictionaries from strings, so Hunspell's filesystem APIs are
          // unused. Its WASM loader only imports `module` in the Node.js branch.
          if (match && (
            (match[1] === 'fs/promises' && match[2] === 'dist/Hunspell.js') ||
            (match[1] === 'module' && match[2] === 'wasm/hunspell.js')
          )) return
        }
        defaultHandler(level, log)
      },
    },
  },
  plugins: [
    dictionaryDeBrowserPlugin(),
    explicitLingoTweakerWasmPlugin(),
    vue(),
    legacy(),
    Components({
      dirs: ['src/components'],
      deep: true,
      resolvers: [
        (name) => {
          if (name.startsWith('Ion')) {
            return { name, from: '@ionic/vue' }
          }
        }
      ]
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  worker: {
    format: 'es',
    plugins: () => [dictionaryDeBrowserPlugin(), explicitLingoTweakerWasmPlugin()],
  },
  test: {
    exclude: [...configDefaults.exclude, 'tests/build/**'],
    globals: true,
    environment: 'jsdom'
  }
})
