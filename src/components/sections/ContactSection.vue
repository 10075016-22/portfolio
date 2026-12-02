<template>
  <section id="contact" ref="root" class="relative mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 pt-24 sm:px-6 md:pt-32">
    <div class="glass relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center sm:px-12 md:py-24">
      <div class="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-linear-to-br from-primary/30 via-violet/20 to-accent/20 blur-3xl" aria-hidden="true" />

      <p data-anim="eyebrow" class="relative mb-6 font-mono text-xs font-medium uppercase tracking-[0.2em] text-primary">
        05 — {{ $t('titles.contact') }}
      </p>
      <h2 data-anim="title" class="relative mx-auto max-w-4xl font-display text-[clamp(2.5rem,7vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.03em] text-balance">
        {{ $t('contact.subtitle') }}
      </h2>
      <p data-anim="fade" class="relative mx-auto mt-6 max-w-xl text-muted text-pretty md:text-lg">
        {{ $t('contact.description') }}
      </p>

      <div data-anim="fade" class="relative mt-10 flex justify-center">
        <a
          v-magnetic="0.25"
          :href="`mailto:${profile.email}`"
          class="group inline-flex items-center gap-3 rounded-full bg-fg py-2 pl-6 pr-2 text-base font-semibold text-bg shadow-2xl shadow-primary/30 md:text-lg"
        >
          {{ profile.email }}
          <span class="grid size-11 place-items-center rounded-full bg-linear-to-br from-primary via-violet to-accent text-white transition-transform duration-500 group-hover:rotate-45">
            <Icon icon="mdi:arrow-top-right" class="size-5" aria-hidden="true" />
          </span>
        </a>
      </div>

      <div class="relative mt-14 grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
        <a
          v-for="method in contactMethods"
          :key="method.id"
          data-anim="method"
          :href="method.href"
          :target="method.href.startsWith('mailto:') ? undefined : '_blank'"
          rel="noopener noreferrer"
          class="group flex items-center gap-3 rounded-2xl border border-line/60 bg-surface/50 p-4 transition-[translate,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-surface/90"
        >
          <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-fg/5 transition-colors group-hover:bg-primary/10">
            <Icon :icon="method.icon" class="size-5 text-primary" aria-hidden="true" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-semibold">{{ method.title }}</span>
            <span class="block truncate text-xs text-muted">{{ method.valueKey ? $t(method.valueKey) : method.value }}</span>
          </span>
          <Icon
            icon="mdi:arrow-top-right"
            class="size-4 shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { profile, contactMethods } from '@/data/profile.js'
import { gsap, SplitText } from '@/motion/gsap.js'
import { useGsap } from '@/motion/useGsap.js'
import { vMagnetic } from '@/directives/magnetic.js'

const root = ref(null)

useGsap(root, () => {
  const split = SplitText.create('[data-anim="title"]', { type: 'lines,words', mask: 'lines', linesClass: 'split-mask' })
  gsap
    .timeline({ scrollTrigger: { trigger: root.value, start: 'top 70%' } })
    .from('[data-anim="eyebrow"]', { opacity: 0, y: 10, duration: 0.6 })
    .from(split.words, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.05 }, '<0.1')
    .from('[data-anim="fade"]', { opacity: 0, y: 20, duration: 0.8, stagger: 0.1 }, '-=0.6')
    .from('[data-anim="method"]', { opacity: 0, y: 30, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, '-=0.5')
})
</script>
