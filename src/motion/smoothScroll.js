import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap.js'

let lenis = null

/** Scroll suave con Lenis, sincronizado con el ticker de GSAP y ScrollTrigger. */
export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
}

function raf(time) {
  lenis?.raf(time * 1000)
}

export function destroySmoothScroll() {
  gsap.ticker.remove(raf)
  lenis?.destroy()
  lenis = null
}

/** Navega a un selector (#projects) o a un número de píxeles. */
export function scrollToTarget(target, offset = -72) {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4 })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target })
    return
  }
  const el = document.querySelector(target)
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset })
}

/** Detiene el scroll suave (p. ej. mientras hay un modal abierto). */
export function pauseScroll() {
  lenis?.stop()
}

export function resumeScroll() {
  lenis?.start()
}
