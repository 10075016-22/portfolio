import { gsap } from './gsap.js'

/*
 * Efecto "genio" de macOS para minimizar una ventana hacia un destino.
 *
 * El DOM no permite deformar un elemento con una malla, así que la ventana se
 * clona en franjas horizontales. En cada frame, cada franja se coloca y se
 * estrecha según dos curvas (borde izquierdo y derecho) que van desde los
 * lados de la ventana hasta el destino:
 *   1. Los bordes se curvan: el lado cercano al destino se afina hacia él.
 *   2. La ventana se desliza por ese embudo: primero el borde cercano, después
 *      el lejano, hasta que todo queda comprimido en el destino.
 */

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)

/**
 * @param {HTMLElement} el ventana a animar (se oculta mientras dura el efecto)
 * @param {DOMRect} target rectángulo de destino (la tarjeta)
 * @param {object} [options]
 * @param {boolean} [options.reverse] true = la ventana sale del destino (restaurar)
 * @param {number} [options.duration] segundos
 * @param {number} [options.strips] número de franjas (por defecto, según el alto)
 * @param {(clone: HTMLElement) => void} [options.prepareClone] ajusta cada clon antes de mostrarlo
 * @returns {Promise<void>} se resuelve al terminar; la ventana queda visible si reverse, oculta si no
 */
export function genie(el, target, { reverse = false, duration = 0.7, strips, prepareClone } = {}) {
  const r = el.getBoundingClientRect()
  const W = r.width
  const H = r.height
  if (!W || !H) return Promise.resolve()
  // Franjas de ~4px: suficientes para que la curva no se vea escalonada
  strips ??= Math.round(Math.min(110, Math.max(60, H / 4)))

  // Boca del embudo: una franja centrada en el destino
  const mouth = Math.min(target.width * 0.4, W * 0.25)
  const targetX = target.left + target.width / 2
  const targetLeft = targetX - mouth / 2
  const targetRight = targetX + mouth / 2
  const targetY = target.top + target.height / 2

  // "Cerca" es el borde de la ventana que mira hacia el destino
  const below = targetY > r.top + H / 2
  const farY = below ? r.top : r.bottom
  const nearY = below ? r.bottom : r.top

  const overlay = document.createElement('div')
  overlay.setAttribute('aria-hidden', 'true')
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden;contain:strict;'

  const h = H / strips
  const scrollTops = [...el.querySelectorAll('pre')].map((p) => [p.scrollTop, p.scrollLeft])
  const slices = []
  for (let i = 0; i < strips; i++) {
    const slice = document.createElement('div')
    // +1px de solape para que no se vean costuras entre franjas
    slice.style.cssText = `position:absolute;left:${r.left}px;top:${r.top + i * h}px;width:${W}px;height:${h + 1}px;overflow:hidden;transform-origin:0 0;will-change:transform;`
    const clone = el.cloneNode(true)
    clone.removeAttribute('id')
    clone.style.cssText = `position:absolute;left:0;top:${-i * h}px;width:${W}px;height:${H}px;max-width:none;margin:0;transform:none;opacity:1;clip-path:none;transition:none;`
    prepareClone?.(clone)
    slice.appendChild(clone)
    overlay.appendChild(slice)
    slices.push(slice)
  }
  document.body.appendChild(overlay)
  // El scroll interno no se copia al clonar
  overlay.querySelectorAll('pre').forEach((p, idx) => {
    const [top, left] = scrollTops[idx % scrollTops.length] ?? [0, 0]
    p.scrollTop = top
    p.scrollLeft = left
  })

  gsap.set(el, { opacity: 0 })

  function render(t) {
    // 1. Cuánto se han curvado los bordes hacia el destino
    const bend = easeInOut(clamp01(t / 0.45))
    // 2. Deslizamiento: el borde cercano sale primero, el lejano lo sigue
    const near = nearY + (targetY - nearY) * easeInOut(clamp01(t / 0.78))
    const far = farY + (targetY - farY) * easeInOut(clamp01((t - 0.22) / 0.78))
    const span = targetY - farY || 1

    const edge = (v) => far + (near - far) * (below ? v : 1 - v)
    for (let i = 0; i < strips; i++) {
      const yTop = edge(i / strips)
      const yBottom = edge((i + 1) / strips)
      // Posición de la franja a lo largo del embudo: 0 en la ventana, 1 en el destino
      const along = clamp01(((yTop + yBottom) / 2 - farY) / span)
      const curve = (0.5 - 0.5 * Math.cos(Math.PI * along)) * bend
      const left = r.left + (targetLeft - r.left) * curve
      const right = r.right + (targetRight - r.right) * curve
      const sx = Math.max(0.001, (right - left) / W)
      const sy = Math.max(0.001, (yBottom - yTop) / h)
      slices[i].style.transform = `translate3d(${left - r.left}px, ${yTop - (r.top + i * h)}px, 0) scale(${sx}, ${sy})`
    }
    // Al final (o al principio, si es restaurar) se funde con el destino
    overlay.style.opacity = t > 0.88 ? String(1 - (t - 0.88) / 0.12) : '1'
  }

  return new Promise((resolve) => {
    const state = { p: 0 }
    render(reverse ? 1 : 0)
    gsap.to(state, {
      p: 1,
      duration,
      ease: 'none',
      onUpdate: () => render(reverse ? 1 - state.p : state.p),
      onComplete: () => {
        if (reverse) gsap.set(el, { opacity: 1 })
        overlay.remove()
        resolve()
      },
    })
  })
}
