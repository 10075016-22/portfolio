<template>
  <section id="about" ref="root" class="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
    <SectionHeading index="01" :eyebrow="$t('nav.about')" :title="$t('titles.aboutMe')" />

    <div class="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div data-anim="photo" class="mx-auto w-full max-w-sm">
        <div
          v-tilt="10"
          class="group relative aspect-[4/5] overflow-hidden rounded-[2rem] p-[1.5px] shadow-2xl shadow-primary/20 [transform-style:preserve-3d]"
        >
          <div class="absolute inset-0 bg-linear-to-br from-primary via-violet to-accent opacity-80" />
          <div class="relative h-full overflow-hidden rounded-[calc(2rem-1.5px)] bg-surface">
            <img
              data-anim="photo-img"
              :src="profile.photo"
              :alt="profile.name"
              width="640"
              height="800"
              loading="lazy"
              class="h-full w-full scale-110 object-cover"
            />
            <div
              class="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style="background: radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 50%), rgb(255 255 255 / 0.22), transparent 55%)"
            />
          </div>
          <div class="glass absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl px-4 py-3 [transform:translateZ(40px)]">
            <Icon icon="mdi:map-marker-radius-outline" class="size-5 text-primary" aria-hidden="true" />
            <div class="text-sm leading-tight">
              <p class="font-semibold">{{ profile.location }}</p>
              <p class="text-muted">{{ $t(profile.roleKey) }}</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <p
          data-anim="text"
          class="font-display text-2xl font-medium leading-snug tracking-tight text-fg text-pretty md:text-[1.75rem]"
        >
          {{ $t('text.aboutMe') }}
        </p>

        <dl class="mt-12 grid grid-cols-3 gap-4 border-t border-line/60 pt-8">
          <div v-for="stat in stats" :key="stat.key" class="flex flex-col-reverse">
            <dt class="mt-1 text-xs text-muted sm:text-sm">{{ $t(`about.stats.${stat.key}`) }}</dt>
            <dd class="font-display text-4xl font-bold tracking-tight md:text-5xl">
              <span class="text-gradient" data-anim="counter" :data-value="stat.value">{{ stat.value }}</span><span class="text-primary">{{ stat.suffix }}</span>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import { profile } from '@/data/profile.js'
import { experience } from '@/data/experience.js'
import { technologies } from '@/data/technologies.js'
import { gsap, SplitText } from '@/motion/gsap.js'
import { useGsap } from '@/motion/useGsap.js'
import { vTilt } from '@/directives/magnetic.js'

const root = ref(null)

// Años desde el primer trabajo registrado
const firstStart = experience[experience.length - 1].start
const years = Math.floor((Date.now() - new Date(`${firstStart}-01`).getTime()) / (365.25 * 24 * 3600 * 1000))

const stats = [
  { key: 'years', value: years, suffix: '+' },
  { key: 'companies', value: experience.length, suffix: '' },
  { key: 'technologies', value: Object.keys(technologies).length, suffix: '+' },
]

useGsap(root, () => {
  // Foto: entra desde abajo y hace parallax interno
  gsap.from('[data-anim="photo"]', {
    y: 80,
    opacity: 0,
    duration: 1.2,
    ease: 'power3.out',
    scrollTrigger: { trigger: '[data-anim="photo"]', start: 'top 85%' },
  })
  gsap.to('[data-anim="photo-img"]', {
    yPercent: -8,
    ease: 'none',
    scrollTrigger: { trigger: '[data-anim="photo"]', start: 'top bottom', end: 'bottom top', scrub: true },
  })

  // Texto: cada palabra se ilumina a medida que se hace scroll
  const split = SplitText.create('[data-anim="text"]', { type: 'words' })
  gsap.fromTo(
    split.words,
    { opacity: 0.15 },
    {
      opacity: 1,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: '[data-anim="text"]', start: 'top 80%', end: 'bottom 45%', scrub: true },
    },
  )

  // Contadores
  gsap.utils.toArray('[data-anim="counter"]').forEach((el) => {
    const obj = { v: 0 }
    el.textContent = '0'
    gsap.to(obj, {
      v: Number(el.dataset.value),
      duration: 1.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => (el.textContent = Math.round(obj.v)),
    })
  })
})
</script>
