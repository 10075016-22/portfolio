<template>
  <section id="top" ref="root" class="relative flex min-h-[100svh] items-center pb-24 pt-32 md:pt-28">
    <div data-anim="content" data-intro class="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div class="max-w-3xl max-md:pt-[34vh]">
        <p data-anim="eyebrow" class="glass mb-8 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-sm text-muted">
          <span class="relative flex size-2">
            <span class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span class="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          {{ $t('hero.eyebrow') }}
        </p>

        <h1 class="font-display text-[clamp(3.2rem,11vw,8.5rem)] font-bold leading-[0.9] tracking-[-0.04em]">
          <span class="block overflow-clip pb-[0.14em] -mb-[0.14em]"><span data-anim="first-name" class="block">Santiago</span></span>
          <span class="block overflow-clip pb-[0.14em] -mb-[0.14em]"><span data-anim="last-name" class="text-gradient block">López</span></span>
        </h1>

        <p data-anim="tagline" class="mt-8 max-w-xl text-lg leading-relaxed text-muted text-pretty md:text-xl">
          {{ $t('hero.tagline') }}
        </p>

        <div data-anim="actions" class="mt-10 flex flex-wrap items-center gap-3">
          <span data-anim="cta" class="inline-flex">
          <a
            v-magnetic
            href="#projects"
            class="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-fg px-6 py-3.5 text-sm font-semibold text-bg shadow-xl shadow-primary/20 transition-shadow hover:shadow-primary/40"
            @click.prevent="scrollToTarget('#projects')"
          >
            <span class="absolute inset-0 -translate-x-full bg-linear-to-r from-primary via-violet to-accent transition-transform duration-500 ease-out group-hover:translate-x-0" />
            <span class="relative">{{ $t('hero.ctaProjects') }}</span>
            <Icon icon="mdi:arrow-down" class="relative size-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
          </a>
          </span>
          <span data-anim="cta" class="inline-flex">
          <a
            v-magnetic
            :href="cv.href"
            target="_blank"
            rel="noopener noreferrer"
            class="glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-colors hover:border-primary/60"
          >
            <Icon icon="mdi:file-download-outline" class="size-4" aria-hidden="true" />
            {{ $t('hero.ctaCv') }}
          </a>
          </span>

          <div class="flex items-center gap-1 sm:ml-2">
            <span v-for="link in socialLinks" :key="link.id" data-anim="social" class="inline-flex">
            <a
              v-magnetic="0.5"
              :href="link.cv ? cv.href : link.href"
              :target="link.href?.startsWith('mailto:') ? undefined : '_blank'"
              rel="noopener noreferrer"
              :aria-label="$t(link.labelKey)"
              :title="$t(link.labelKey)"
              class="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-fg/5 hover:text-fg"
            >
              <Icon :icon="link.icon" class="size-5" aria-hidden="true" />
            </a>
            </span>
          </div>
        </div>
      </div>
    </div>

    <div data-anim="scroll-wrap" data-intro class="absolute bottom-8 left-1/2 -translate-x-1/2">
    <button
      type="button"
      data-anim="scroll"
      class="flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted"
      @click="scrollToTarget('#about')"
    >
      {{ $t('hero.scroll') }}
      <span class="flex h-9 w-5 justify-center rounded-full border border-muted/50 pt-1.5">
        <span class="size-1 animate-bounce rounded-full bg-muted" />
      </span>
    </button>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { socialLinks, cvLink } from '@/data/profile.js'
import { gsap, SplitText } from '@/motion/gsap.js'
import { useGsap } from '@/motion/useGsap.js'
import { scrollToTarget } from '@/motion/smoothScroll.js'
import { vMagnetic } from '@/directives/magnetic.js'

const root = ref(null)
const { locale } = useI18n()
// El CV se abre en el idioma activo
const cv = computed(() => cvLink(locale.value))

useGsap(root, () => {
  const split = SplitText.create('[data-anim="first-name"]', { type: 'chars' })

  gsap.set('[data-intro]', { visibility: 'visible' })
  gsap
    .timeline({ defaults: { ease: 'power4.out' }, delay: 0.15 })
    .from('[data-anim="eyebrow"]', { opacity: 0, y: 16, duration: 0.8 })
    .from(split.chars, { yPercent: 115, rotate: 6, duration: 1.1, stagger: 0.035 }, '<0.1')
    .from('[data-anim="last-name"]', { yPercent: 115, duration: 1.2 }, '<0.25')
    .from('[data-anim="tagline"]', { opacity: 0, y: 24, duration: 1 }, '-=0.7')
    .from('[data-anim="cta"]', { opacity: 0, y: 20, duration: 0.8, stagger: 0.08 }, '-=0.7')
    .from('[data-anim="social"]', { opacity: 0, scale: 0.6, duration: 0.6, stagger: 0.05, ease: 'back.out(2)' }, '-=0.6')
    .from('[data-anim="scroll"]', { opacity: 0, duration: 0.8 }, '-=0.3')

  // Al salir del hero el contenido se aleja y desvanece
  gsap.to('[data-anim="content"]', {
    yPercent: -18,
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom 15%', scrub: true },
  })
  gsap.to('[data-anim="scroll-wrap"]', {
    opacity: 0,
    scrollTrigger: { trigger: root.value, start: 'top top', end: '15% top', scrub: true },
  })
})
</script>
