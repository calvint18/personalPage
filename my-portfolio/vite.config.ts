import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { PROJECTS } from './src/data'

// Writes one HTML file per project page, so that a direct link works on any
// static host and shows the right title when shared.
function projectPages(): Plugin {
  return {
    name: 'project-pages',
    apply: 'build',
    closeBundle() {
      const html = readFileSync('dist/index.html', 'utf8')
      for (const p of PROJECTS) {
        const title = `${p.title} | Cal Thompson`
        const page = html
          .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
          .replace(/(property="og:title" content=")[^"]*/, `$1${title}`)
          .replace(/(name="description" content=")[^"]*/, `$1${p.summary}`)
          .replace(/(property="og:description" content=")[^"]*/, `$1${p.summary}`)
        mkdirSync(`dist/work/${p.slug}`, { recursive: true })
        writeFileSync(`dist/work/${p.slug}/index.html`, page)
      }
      copyFileSync('dist/index.html', 'dist/404.html')
    },
  }
}

export default defineConfig({ plugins: [react(), projectPages()] })
