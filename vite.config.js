import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')

// Legt sw.js (offline lesen) und teilen.php (Vorschau für geteilte Links) neben die App.
function serverFiles(env) {
  return {
    name: 'hunger-server-files',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = [
        // Schriftdateien nur für die Zeichen, die im Deutschen vorkommen
        ...Object.keys(bundle).filter(file => file.startsWith('assets/') && !/cyrillic|vietnamese|latin-ext/.test(file)),
        'favicon.png', 'Hunger.svg', 'placeholder.webp',
      ].sort()
      const worker = read('src/server/sw.js')
      const version = createHash('sha256').update(files.join() + worker + read('index.html')).digest('hex').slice(0, 10)
      this.emitFile({
        type: 'asset', fileName: 'sw.js',
        source: worker.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)),
      })
      this.emitFile({
        type: 'asset', fileName: 'teilen.php',
        source: read('src/server/teilen.php')
          .replace('__SUPABASE_URL__', env.VITE_SUPABASE_URL ?? '')
          .replace('__SUPABASE_ANON_KEY__', env.VITE_SUPABASE_ANON_KEY ?? ''),
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  base: './', // läuft unter /hunger/ und an der Wurzel einer Subdomain
  plugins: [react(), serverFiles(loadEnv(mode, import.meta.dirname, 'VITE_'))],
  css: {
    transformer: 'postcss'  // Lightning CSS deaktivieren
  }
}))
