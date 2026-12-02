import { onMounted, onBeforeUnmount } from 'vue'
import { gsap, prefersReducedMotion } from './gsap.js'

/**
 * Ejecuta animaciones GSAP dentro de un contexto ligado al componente:
 * todo (tweens, ScrollTriggers, SplitText) se revierte al desmontar.
 * Si el usuario prefiere menos movimiento, no se ejecuta nada.
 *
 * @param {import('vue').Ref<HTMLElement | null>} scopeRef
 * @param {(ctx: gsap.Context) => void} setup
 */
export function useGsap(scopeRef, setup) {
  let ctx = null
  let unmounted = false
  onMounted(async () => {
    if (prefersReducedMotion()) return
    // SplitText necesita las fuentes finales para medir bien las líneas
    await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))])
    if (unmounted || !scopeRef.value) return
    ctx = gsap.context((self) => setup(self), scopeRef.value)
  })
  onBeforeUnmount(() => {
    unmounted = true
    ctx?.revert()
  })
}
