/**
 * Experiencia laboral, de la más reciente a la más antigua.
 * - start / end: 'YYYY-MM'. `end: null` significa "presente".
 * - role / level: claves de i18n (cargos.*)
 * - Ubicación y logros: i18n en `experience.items.<id>.location` y `.highlights` (lista)
 * - stack: claves de data/technologies.js
 */
export const experience = [
  {
    id: 'taggley',
    company: 'Taggley Network Inc.',
    start: '2026-02',
    end: null,
    role: 'cargos.ingenieroSoftware',
    stack: ['reactNative', 'typescript', 'swift', 'react', 'python', 'fastapi', 'webrtc', 'docker'],
  },
  {
    id: 'homepower',
    company: 'Homepower SAS',
    start: '2025-11',
    end: '2026-07',
    role: 'cargos.frontend',
    level: 'cargos.semisenior',
    stack: ['angular', 'nx', 'stencil', 'typescript', 'vitest', 'jest', 'docker'],
  },
  {
    id: 'techboss',
    company: 'Techboss SAS',
    start: '2022-09',
    end: '2025-07',
    role: 'cargos.fullstacks',
    stack: ['vue', 'typescript', 'php', 'node', 'webrtc', 'mongodb', 'redis', 'docker', 'aws'],
  },
  {
    id: 'sipremcol',
    company: 'Sipremcol',
    start: '2021-09',
    end: '2022-09',
    role: 'cargos.ingenieroDesarrollo',
    stack: ['php', 'vue', 'node', 'mysql'],
  },
  {
    id: 'gmp',
    company: 'Graphic Market Company',
    start: '2021-08',
    end: '2021-10',
    role: 'cargos.backend',
    stack: ['node', 'vue', 'typescript'],
  },
  {
    id: 'inxait',
    company: 'Inxait Corp',
    start: '2020-12',
    end: '2021-06',
    role: 'cargos.backend',
    level: 'cargos.junior',
    stack: ['laravel', 'vue', 'html'],
  },
  {
    id: 'ies',
    company: 'Intelligent Electronic Solutions',
    start: '2020-04',
    end: '2021-03',
    role: 'cargos.desarrolladorSoftware',
    stack: ['java', 'spring', 'angular'],
  },
  {
    id: 'sstec',
    company: 'SSTEC',
    start: '2020-01',
    end: '2020-03',
    role: 'cargos.desarrolladorSoftware',
    stack: ['javascript', 'node', 'electron'],
  },
  {
    id: 'gera',
    company: 'Inversiones GERA SAS',
    start: '2019-07',
    end: '2019-12',
    role: 'cargos.desarrolladorWeb',
    stack: ['java', 'vue', 'php'],
  },
]
