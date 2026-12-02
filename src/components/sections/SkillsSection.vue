<template>
  <section id="skills" ref="root" class="relative scroll-mt-24 py-24 md:py-32">
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <SectionHeading index="02" :eyebrow="$t('nav.skills')" :title="$t('titles.habilities')" />
    </div>

    <!-- Cintas infinitas con todo el catálogo -->
    <div
      class="relative mb-16 flex flex-col gap-3 overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
      aria-hidden="true"
    >
      <div
        v-for="(row, r) in marqueeRows"
        :key="r"
        class="flex w-max gap-3 hover:[animation-play-state:paused] motion-reduce:animate-none"
        :class="r % 2 === 0 ? 'animate-marquee' : 'animate-marquee-reverse'"
        style="--marquee-duration: 55s"
      >
        <div
          v-for="(key, i) in [...row, ...row]"
          :key="`${key}-${i}`"
          class="glass flex shrink-0 items-center gap-2.5 rounded-2xl px-5 py-3"
        >
          <Icon v-if="technologies[key].icon" :icon="technologies[key].icon" class="size-6" :style="{ color: technologies[key].color }" />
          <img v-else :src="technologies[key].image" alt="" width="24" height="24" class="size-6" />
          <span class="whitespace-nowrap font-display text-base font-semibold">{{ technologies[key].name }}</span>
        </div>
      </div>
    </div>

    <div class="mx-auto grid max-w-6xl grid-cols-2 gap-2.5 px-4 sm:gap-4 sm:px-6 lg:grid-cols-3">
      <SkillCard
        v-for="skill in skills"
        :key="skill.tech"
        data-anim="skill"
        :tech-key="skill.tech"
        :label="`${skill.years} ${$t(skill.years === 1 ? 'others.year' : 'others.years')}`"
        :level="skill.level"
        :max="SKILL_MAX_LEVEL"
        :data-tech="skill.tech"
        :active="selected === skill.tech"
        :minimized="minimized === skill.tech"
        @select="open(skill.tech)"
      />
    </div>

    <!-- El editor solo aparece al hacer clic en una habilidad -->
    <SkillCodeModal :tech-key="selected" @close="selected = null" @minimized="onMinimized" />
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import SkillCard from '@/components/sections/SkillCard.vue'
import SkillCodeModal from '@/components/sections/SkillCodeModal.vue'
import { skills, SKILL_MAX_LEVEL } from '@/data/skills.js'
import { technologies } from '@/data/technologies.js'
import { gsap, ScrollTrigger } from '@/motion/gsap.js'
import { useGsap } from '@/motion/useGsap.js'

const root = ref(null)
const selected = ref(null)
// Tecnología cuya ventana está minimizada en su tarjeta
const minimized = ref(null)

function open(tech) {
  if (minimized.value === tech) minimized.value = null
  selected.value = tech
}

function onMinimized(tech) {
  minimized.value = tech
  const card = root.value?.querySelector(`[data-tech="${tech}"]`)
  // La tarjeta "recibe" la ventana con un rebote
  if (card) gsap.fromTo(card, { scale: 1.1 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.45)' })
}

const keys = Object.keys(technologies)
const half = Math.ceil(keys.length / 2)
const marqueeRows = [keys.slice(0, half), keys.slice(half)]

useGsap(root, () => {
  gsap.set('[data-anim="skill"]', { opacity: 0, y: 40 })
  gsap.set('[data-anim="bar"]', { scaleX: 0 })
  ScrollTrigger.batch('[data-anim="skill"]', {
    start: 'top 88%',
    once: true,
    onEnter: (cards) => {
      gsap.to(cards, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 })
      gsap.to(
        cards.map((c) => c.querySelector('[data-anim="bar"]')),
        { scaleX: 1, duration: 1.4, ease: 'power3.inOut', stagger: 0.08, delay: 0.2 },
      )
    },
  })
})
</script>
