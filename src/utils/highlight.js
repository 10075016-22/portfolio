import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import php from 'highlight.js/lib/languages/php'
import sql from 'highlight.js/lib/languages/sql'
import yaml from 'highlight.js/lib/languages/yaml'
import java from 'highlight.js/lib/languages/java'
import python from 'highlight.js/lib/languages/python'
import dockerfile from 'highlight.js/lib/languages/dockerfile'

// Solo registramos los lenguajes que usa data/snippets.js
Object.entries({ javascript, typescript, xml, php, sql, yaml, java, python, dockerfile }).forEach(([name, lang]) =>
  hljs.registerLanguage(name, lang),
)

/**
 * Devuelve el código resaltado como una lista de líneas HTML.
 * Los spans que cruzan varias líneas se cierran y reabren en cada una.
 */
export function highlightLines(code, language) {
  const html = hljs.highlight(code, { language }).value
  const open = []
  return html.split('\n').map((line) => {
    const prefix = open.join('')
    const tags = line.match(/<span[^>]*>|<\/span>/g) ?? []
    tags.forEach((tag) => (tag === '</span>' ? open.pop() : open.push(tag)))
    return prefix + line + '</span>'.repeat(open.length)
  })
}
