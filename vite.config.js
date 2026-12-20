import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: './', // läuft unter /hunger/ und an der Wurzel einer Subdomain
  plugins: [react()],
  css: {
    transformer: 'postcss'  // Lightning CSS deaktivieren
  }
})
