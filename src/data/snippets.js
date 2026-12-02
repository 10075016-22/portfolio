/**
 * Fragmentos de código que muestra el mini editor de la sección de habilidades.
 * El código vive en data/snippets/<tech>.txt; aquí se define el nombre de archivo
 * que se ve en la pestaña y el lenguaje para el resaltado (highlight.js).
 */
const sources = import.meta.glob('./snippets/*.txt', { query: '?raw', import: 'default', eager: true })

const meta = {
  javascript: { file: 'about-me.js', lang: 'javascript' },
  vue: { file: 'Hello.vue', lang: 'xml' },
  php: { file: 'Developer.php', lang: 'php' },
  typescript: { file: 'developer.ts', lang: 'typescript' },
  node: { file: 'server.js', lang: 'javascript' },
  mysql: { file: 'top-stack.sql', lang: 'sql' },
  aws: { file: 'template.yaml', lang: 'yaml' },
  angular: { file: 'hello.component.ts', lang: 'typescript' },
  laravel: { file: 'routes/api.php', lang: 'php' },
  java: { file: 'Developer.java', lang: 'java' },
  mongodb: { file: 'top-stack.mongodb.js', lang: 'javascript' },
  docker: { file: 'Dockerfile', lang: 'dockerfile' },
  python: { file: 'developer.py', lang: 'python' },
  reactNative: { file: 'HelloScreen.jsx', lang: 'javascript' },
  ai: { file: 'ask-portfolio.ts', lang: 'typescript' },
}

/** @param {string} tech clave de data/technologies.js */
export function getSnippet(tech) {
  const m = meta[tech]
  const code = sources[`./snippets/${tech}.txt`]
  if (!m || !code) return null
  return { ...m, code: code.replace(/\n$/, '') }
}
