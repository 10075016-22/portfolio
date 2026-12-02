import { provide, inject, nextTick } from 'vue'
import { useDark } from '@vueuse/core'

const THEME_KEY = Symbol('portfolioTheme')

export function providePortfolioTheme() {
  const isDark = useDark({
    storageKey: 'portfolio-theme',
    valueDark: 'dark',
    valueLight: '',
  })

  /**
   * Cambia el tema con un círculo que se expande desde el botón pulsado
   * (View Transitions API). Sin soporte o con movimiento reducido, cambia al instante.
   * @param {MouseEvent} [event]
   */
  function toggleTheme(event) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduced) {
      isDark.value = !isDark.value
      return
    }

    const x = event?.clientX ?? window.innerWidth - 60
    const y = event?.clientY ?? 40
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const toDark = !isDark.value

    document.documentElement.dataset.themeTransition = toDark ? 'to-dark' : 'to-light'
    const transition = document.startViewTransition(async () => {
      isDark.value = toDark
      await nextTick()
    })

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
          filter: ['brightness(1.6) saturate(1.4)', 'brightness(1) saturate(1)'],
        },
        { duration: 1100, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
      )
      document.documentElement.animate(
        { transform: ['scale(1)', 'scale(0.96)'], filter: ['blur(0px)', 'blur(6px)'] },
        { duration: 1100, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-old(root)' },
      )
    })
    transition.finished.finally(() => delete document.documentElement.dataset.themeTransition)
  }

  const theme = { isDark, toggleTheme }
  provide(THEME_KEY, theme)
  return theme
}

export function usePortfolioTheme() {
  const t = inject(THEME_KEY)
  if (!t) {
    throw new Error('usePortfolioTheme() requires providePortfolioTheme() in App')
  }
  return t
}
