<template>
  <section id="experience" ref="root" class="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
    <SectionHeading index="04" :eyebrow="$t('nav.experience')" :title="$t('titles.workExperience')" />

    <div data-anim="timeline" class="relative">
      <!-- Línea base + línea de progreso -->
      <div class="absolute bottom-0 left-4 top-0 w-px bg-line/70 md:left-1/2" aria-hidden="true" />
      <div
        data-anim="progress"
        class="absolute bottom-0 left-4 top-0 w-px origin-top bg-linear-to-b from-primary via-violet to-accent md:left-1/2"
        aria-hidden="true"
      />

      <article
        v-for="(job, index) in experience"
        :key="job.id"
        data-anim="job"
        :data-side="index % 2 === 0 ? 'left' : 'right'"
        class="relative mb-10 pl-12 last:mb-0 md:w-1/2 md:pl-0"
        :class="index % 2 === 0 ? 'md:pr-14' : 'md:ml-auto md:pl-14'"
      >
        <!-- Nodo en la línea -->
        <span
          data-anim="dot"
          class="absolute left-4 top-8 z-10 grid size-4 -translate-x-1/2 place-items-center rounded-full border-2 border-primary bg-bg"
          :class="index % 2 === 0 ? 'md:left-auto md:right-0 md:translate-x-1/2' : 'md:left-0'"
          aria-hidden="true"
        >
          <span v-if="!job.end" class="absolute inline-flex size-full animate-ping rounded-full bg-primary/60" />
          <span class="size-1.5 rounded-full bg-primary" />
        </span>

        <div
          class="glass group rounded-3xl p-6 transition-colors duration-300 hover:border-primary/50 md:p-7"
          :class="!job.end ? 'ring-1 ring-primary/30' : ''"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-xs font-medium text-primary">{{ period(job) }}</span>
          </div>
          <h3 class="mt-3 font-display text-xl font-bold tracking-tight md:text-2xl">{{ role(job) }}</h3>
          <p class="mt-1 flex flex-col text-sm text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2">
            <span class="font-semibold text-fg/80">{{ job.company }}</span>
            <span aria-hidden="true" class="max-sm:hidden">·</span>
            <span>{{ $t(`experience.items.${job.id}.location`) }}</span>
          </p>

          <ul class="mt-5 space-y-2.5 text-sm leading-relaxed text-fg/85">
            <li v-for="(item, i) in highlights(job)" :key="i" class="relative pl-5">
              <span class="absolute left-0 top-[0.6em] h-px w-2.5 bg-primary" aria-hidden="true" />
              {{ item }}
            </li>
          </ul>

          <div class="mt-5 flex flex-wrap gap-1.5">
            <TechChip v-for="tech in job.stack" :key="tech" :tech-key="tech" />
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import TechChip from '@/components/ui/TechChip.vue'
import { experience } from '@/data/experience.js'
import { formatMonth } from '@/utils/formatDate.js'
import { gsap } from '@/motion/gsap.js'
import { useGsap } from '@/motion/useGsap.js'

const { t, tm, rt, locale } = useI18n()
const root = ref(null)

function period(job) {
  const end = job.end ? formatMonth(job.end, locale.value) : t('others.actualidad')
  return `${formatMonth(job.start, locale.value)} — ${end}`
}

function role(job) {
  return job.level ? `${t(job.role)} ${t(job.level)}` : t(job.role)
}

function highlights(job) {
  return tm(`experience.items.${job.id}.highlights`).map((item) => rt(item))
}

useGsap(root, () => {
  gsap.fromTo(
    '[data-anim="progress"]',
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: '[data-anim="timeline"]', start: 'top 60%', end: 'bottom 60%', scrub: true },
    },
  )

  const desktop = window.matchMedia('(min-width: 768px)').matches
  gsap.utils.toArray('[data-anim="job"]').forEach((job) => {
    const fromX = desktop ? (job.dataset.side === 'left' ? -60 : 60) : 30
    const card = job.querySelector('.glass')
    const dot = job.querySelector('[data-anim="dot"]')
    const tl = gsap.timeline({ scrollTrigger: { trigger: job, start: 'top 82%' } })
    tl.from(dot, { scale: 0, duration: 0.5, ease: 'back.out(3)' })
      .from(card, { x: fromX, opacity: 0, duration: 1, ease: 'power3.out' }, '<')
      .from(job.querySelectorAll('li, .glass > div:last-child > span'), { opacity: 0, y: 10, duration: 0.5, stagger: 0.04 }, '-=0.6')
  })
})
</script>
