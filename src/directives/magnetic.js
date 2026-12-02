import { gsap, hasFinePointer, prefersReducedMotion } from '@/motion/gsap.js'

/** v-magnetic="0.35": el elemento se desplaza levemente hacia el cursor. */
export const vMagnetic = {
  mounted(el, binding) {
    if (!hasFinePointer() || prefersReducedMotion()) return
    const strength = binding.value ?? 0.35
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })
    el._magnetMove = (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    }
    el._magnetLeave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' })
    }
    el.addEventListener('pointermove', el._magnetMove)
    el.addEventListener('pointerleave', el._magnetLeave)
  },
  unmounted(el) {
    el.removeEventListener('pointermove', el._magnetMove)
    el.removeEventListener('pointerleave', el._magnetLeave)
  },
}

/** v-tilt="8": inclinación 3D siguiendo el cursor (grados máximos). */
export const vTilt = {
  mounted(el, binding) {
    if (!hasFinePointer() || prefersReducedMotion()) return
    const max = binding.value ?? 8
    gsap.set(el, { transformPerspective: 900 })
    const rxTo = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' })
    const ryTo = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' })
    el._tiltMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      ryTo(px * max * 2)
      rxTo(-py * max * 2)
      el.style.setProperty('--glare-x', `${(px + 0.5) * 100}%`)
      el.style.setProperty('--glare-y', `${(py + 0.5) * 100}%`)
    }
    el._tiltLeave = () => {
      rxTo(0)
      ryTo(0)
    }
    el.addEventListener('pointermove', el._tiltMove)
    el.addEventListener('pointerleave', el._tiltLeave)
  },
  unmounted(el) {
    el.removeEventListener('pointermove', el._tiltMove)
    el.removeEventListener('pointerleave', el._tiltLeave)
  },
}
