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
          :class="activeFilter === f.value ? 'bg-fg text-bg shadow-lg' : 'glass text-muted hover:text-fg'"
          :aria-pressed="activeFilter === f.value"
          @click="setFilter(f.value)"
        >
          <Icon :icon="f.icon" class="size-4 shrink-0" aria-hidden="true" />
          {{ f.label }}
        </button>
      </div>
    </div>

    <div ref="grid" class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      <ProjectCard
        v-for="(project, i) in filteredProjects"
        :key="project.id"
        :data-flip-id="project.id"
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
import { gsap, Flip, ScrollTrigger, prefersReducedMotion } from '@/motion/gsap.js'
import { useGsap } from '@/motion/useGsap.js'

const { t } = useI18n()

const root = ref(null)
const grid = ref(null)
const activeFilter = ref('all')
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

async function setFilter(value) {
  if (value === activeFilter.value) return
  const cards = grid.value.querySelectorAll('[data-anim="project"]')
  const state = prefersReducedMotion() ? null : Flip.getState(cards)
  activeFilter.value = value
  await nextTick()
  if (state) {
    Flip.from(state, {
      targets: grid.value.querySelectorAll('[data-anim="project"]'),
      duration: 0.7,
      ease: 'power3.inOut',
      absolute: true,
      scale: true,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.2 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.4 }),
      onComplete: () => ScrollTrigger.refresh(),
    })
  }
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
