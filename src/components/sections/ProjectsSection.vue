<template>
  <section id="projects" ref="root" class="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
    <div class="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
      <SectionHeading index="03" :eyebrow="$t('nav.projects')" :title="$t('titles.projects')" />

      <div class="mb-12 flex flex-wrap gap-2 md:mb-16 md:justify-end" role="group" :aria-label="$t('titles.projects')">
        <button
          v-for="f in filters"
          :key="f.value"
          type="button"
          class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300"
          :class="requestedFilter === f.value ? 'bg-fg text-bg shadow-lg' : 'glass text-muted hover:text-fg'"
          :aria-pressed="requestedFilter === f.value"
          @click="setFilter(f.value)"
        >
          <Icon :icon="f.icon" class="size-4 shrink-0" aria-hidden="true" />
          {{ f.label }}
        </button>
      </div>
    </div>

    <!-- content-start: con altura fija durante el filtro, las filas no se estiran -->
    <div ref="grid" class="relative grid grid-cols-1 content-start gap-5 md:grid-cols-2 lg:grid-cols-3">
      <ProjectCard
        v-for="(project, i) in filteredProjects"
        :key="project.id"
        data-anim="project"
        :project="project"
        :featured="i === 0 && activeFilter === 'all'"
        :class="i === 0 && activeFilter === 'all' ? 'md:col-span-2 lg:row-span-2' : ''"
        @open="selectedProject = project"
      />
    </div>

    <ProjectModal :project="selectedProject" @close="selectedProject = null" />
  </section>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import ProjectCard from '@/components/sections/ProjectCard.vue'
import ProjectModal from '@/components/sections/ProjectModal.vue'
import { projects, projectFilters } from '@/data/projects.js'
import { getTech } from '@/data/technologies.js'
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/motion/gsap.js'
import { useGsap } from '@/motion/useGsap.js'

const { t } = useI18n()

const root = ref(null)
const grid = ref(null)
const activeFilter = ref('all')
// Filtro pedido por el último clic; activeFilter cambia cuando termina la salida
const requestedFilter = ref('all')
const selectedProject = ref(null)

const filters = computed(() => [
  { value: 'all', label: t('projects.all'), icon: 'mdi:apps' },
  ...projectFilters.map((key) => {
    const tech = getTech(key)
    return { value: key, label: tech.name, icon: tech.icon }
  }),
])

const filteredProjects = computed(() =>
  activeFilter.value === 'all' ? projects : projects.filter((p) => p.categories.includes(activeFilter.value)),
)

/*
 * Transición del filtro: las tarjetas actuales se desvanecen, la cuadrícula
 * ajusta su altura y las nuevas entran escalonadas. Sin escalas, para que
 * ninguna tarjeta se vea estirada al cambiar de tamaño (la destacada es 2×2).
 */
let filterRun = 0

async function setFilter(value) {
  if (value === requestedFilter.value) return
  requestedFilter.value = value
  const el = grid.value
  if (prefersReducedMotion() || !el) {
    activeFilter.value = value
    return
  }

  const run = ++filterRun
  const cards = () => [...el.querySelectorAll('[data-anim="project"]')]
  gsap.killTweensOf([el, ...cards()])

  // 1. Salida: la cuadrícula conserva su altura mientras las tarjetas se van
  const fromHeight = el.offsetHeight
  gsap.set(el, { height: fromHeight })
  await gsap.to(cards(), { opacity: 0, y: 16, duration: 0.22, ease: 'power2.in', stagger: 0.03 })
  if (run !== filterRun) return

  // 2. Cambio de contenido y medición de la altura nueva
  activeFilter.value = value
  await nextTick()
  if (run !== filterRun) return
  gsap.set(el, { height: 'auto' })
  const toHeight = el.offsetHeight
  gsap.set(el, { height: fromHeight })

  // 3. Altura y entrada de las tarjetas nuevas al mismo tiempo
  gsap.to(el, {
    height: toHeight,
    duration: 0.45,
    ease: 'power3.inOut',
    clearProps: 'height',
    onComplete: () => ScrollTrigger.refresh(),
  })
  gsap.fromTo(
    cards(),
    { opacity: 0, y: 28 },
    { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.07, delay: 0.1, clearProps: 'transform' },
  )
}

useGsap(root, () => {
  gsap.set('[data-anim="project"]', { opacity: 0, y: 60 })
  ScrollTrigger.batch('[data-anim="project"]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.12 }),
  })
})
</script>
