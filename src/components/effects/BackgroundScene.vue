<template>
  <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
    <!-- Halos de color -->
    <div class="absolute -left-[20%] -top-[25%] size-[70vmax] rounded-full bg-primary/15 blur-[120px] dark:bg-primary/20" />
    <div class="absolute -bottom-[30%] -right-[15%] size-[60vmax] rounded-full bg-accent/10 blur-[120px] dark:bg-accent/15" />
    <div class="absolute left-[35%] top-[40%] size-[40vmax] rounded-full bg-violet/10 blur-[140px]" />

    <!-- Retícula con desvanecido radial -->
    <div
      class="absolute inset-0 opacity-[0.35] dark:opacity-[0.22]"
      :style="{
        backgroundImage:
          'linear-gradient(rgb(var(--c-line) / 0.5) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--c-line) / 0.5) 1px, transparent 1px)',
        backgroundSize: '64px 64px',
        maskImage: 'radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent 75%)',
        WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent 75%)',
      }"
    />

    <canvas ref="canvasRef" class="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1600ms]" :class="{ 'opacity-100': ready }" />

    <!-- Grano para dar textura -->
    <div
      class="absolute inset-0 opacity-[0.05] mix-blend-overlay dark:opacity-[0.07]"
      :style="{ backgroundImage: noise }"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { usePortfolioTheme } from '@/composables/usePortfolioTheme.js'
import { prefersReducedMotion } from '@/motion/gsap.js'

const canvasRef = ref(null)
const ready = ref(false)
const { isDark } = usePortfolioTheme()

const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

let scene = null

function onScroll() {
  if (!scene) return
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  scene.setScroll(Math.min(1, Math.max(0, window.scrollY / max)), window.scrollY)
}

function supportsWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

onMounted(async () => {
  if (!canvasRef.value || !supportsWebGL()) return
  const { createSpaceScene } = await import('@/utils/three/createSpaceScene.js')
  if (!canvasRef.value) return
  scene = createSpaceScene(canvasRef.value, {
    isDark: () => document.documentElement.classList.contains('dark'),
    isMobile: () => window.innerWidth < 768,
    animate: !prefersReducedMotion(),
  })
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
  requestAnimationFrame(() => (ready.value = true))
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  scene?.dispose()
  scene = null
})

// Síncrono: la transición de tema captura la escena ya con los colores nuevos
watch(isDark, () => scene?.applyTheme(), { flush: 'sync' })
</script>
