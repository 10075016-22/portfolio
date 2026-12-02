<template>
  <div ref="root" class="mb-12 md:mb-16">
    <div class="mb-4 flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-primary">
      <span data-anim="index">{{ index }}</span>
      <span data-anim="line" class="h-px w-12 origin-left bg-linear-to-r from-primary to-transparent" />
      <span data-anim="eyebrow">{{ eyebrow }}</span>
    </div>
    <h2 data-anim="title" class="max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl md:text-6xl">
      <slot>{{ title }}</slot>
    </h2>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { gsap, SplitText } from '@/motion/gsap.js'
import { useGsap } from '@/motion/useGsap.js'

defineProps({
  index: { type: String, required: true },
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
})

const root = ref(null)

useGsap(root, () => {
  const title = root.value.querySelector('[data-anim="title"]')
  const split = SplitText.create(title, { type: 'lines,words', mask: 'lines', linesClass: 'split-mask' })
  const tl = gsap.timeline({ scrollTrigger: { trigger: root.value, start: 'top 85%' } })
  tl.from('[data-anim="line"]', { scaleX: 0, duration: 0.8, ease: 'power3.out' })
    .from(['[data-anim="index"]', '[data-anim="eyebrow"]'], { opacity: 0, x: -10, duration: 0.5, stagger: 0.1 }, '<0.1')
    .from(split.words, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.04 }, '<0.05')
})
</script>
