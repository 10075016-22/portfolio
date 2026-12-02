/**
 * Proyectos destacados, del más reciente al más antiguo.
 * - id: también es la clave de i18n en `projects.items.<id>` (title, description, fullDescription)
 * - status (opcional): inProduction | inDevelopment | paused | finished
 * - stack: claves de data/technologies.js
 * - categories: claves usadas por los filtros (ver projectFilters)
 * - features: claves de i18n
 */
export const projects = [
  {
    id: 'prestamos',
    image: '/projects/ControlPrestamos.webp',
    status: 'inDevelopment',
    stack: ['nextjs', 'react', 'typescript', 'postgresql', 'docker', 'tailwind'],
    categories: ['react', 'typescript'],
    demo: '',
    github: '',
    features: [
      'projectsfeatures.prestamosCalendario',
      'projectsfeatures.prestamosPagos',
      'projectsfeatures.prestamosInversionistas',
      'projectsfeatures.prestamosContabilidad',
      'projectsfeatures.gestionRoles',
    ],
  },
  {
    id: 'quakewatch',
    image: '/projects/QuakeWatch.webp',
    stack: ['react'],
    categories: ['react'],
    demo: '',
    github: '',
    features: [
      'projectsfeatures.quakeTiempoReal',
      'projectsfeatures.quakeMapa',
      'projectsfeatures.quakeFiltros',
      'projectsfeatures.quakeUbicacion',
    ],
  },
  {
    id: 'things',
    image: '/projects/Things-2.webp',
    stack: ['nextjs', 'react'],
    categories: ['react'],
    demo: '',
    github: '',
    features: [
      'projectsfeatures.thingsColecciones',
      'projectsfeatures.thingsEncargos',
      'projectsfeatures.diseñoResponsive',
      'projectsfeatures.multiidioma',
    ],
  },
  {
    id: 'regisst',
    image: '/projects/regisst.webp',
    status: 'inProduction',
    stack: ['vue', 'typescript', 'pinia', 'laravel', 'mysql', 'aws'],
    categories: ['vue', 'laravel', 'typescript'],
    demo: '',
    github: '',
    features: [
      'projectsfeatures.gestionDocumentos',
      'projectsfeatures.gestionUsuarios',
      'projectsfeatures.gestionRoles',
      'projectsfeatures.gestionPermisos',
    ],
  },
  {
    id: 'millersDesigns',
    image: '/projects/miller-designs.webp',
    status: 'inProduction',
    stack: ['react', 'typescript', 'tailwind', 'laravel'],
    categories: ['react', 'laravel', 'typescript'],
    demo: 'https://millers-designs.com/',
    github: '',
    features: ['projectsfeatures.diseñoResponsive'],
  },
  {
    id: 'naafar',
    image: '/projects/naafar.webp',
    status: 'finished',
    stack: ['vue', 'laravel', 'mysql', 'wompi'],
    categories: ['vue', 'laravel'],
    demo: '',
    github: '',
    features: [
      'projectsfeatures.gestionSorteos',
      'projectsfeatures.gestionPremios',
      'projectsfeatures.gestionUsuarios',
      'projectsfeatures.gestionGanadores',
      'projectsfeatures.gestionEnvioCorreos',
      'projectsfeatures.integracionWompi',
    ],
  },
]

/** Filtros de la sección de proyectos: claves de data/technologies.js */
export const projectFilters = ['react', 'vue', 'laravel', 'typescript']
