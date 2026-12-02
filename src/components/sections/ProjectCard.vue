<template>
  <article
    v-tilt="featured ? 4 : 6"
    class="glass group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl transition-[border-color,box-shadow] duration-500 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/15"
    @click="$emit('open')"
  >
    <div class="relative overflow-hidden" :class="featured ? 'aspect-[16/10] lg:aspect-auto lg:flex-1' : 'aspect-[16/10]'">
      <img
        :src="project.image"
        :alt="title"
        width="1600"
        height="1000"
        loading="lazy"
        class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div class="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-90" />
      <span
        v-if="project.status"
        class="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur-md"
      >
        <span class="size-1.5 rounded-full" :class="statusDot[project.status]" />
        {{ $t(`projects.${project.status}`) }}
      </span>
      <span
        class="absolute bottom-4 right-4 grid size-11 translate-y-3 place-items-center rounded-full bg-white text-slate-900 opacity-0 shadow-lg transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
        aria-hidden="true"
      >
        <Icon icon="mdi:arrow-top-right" class="size-5" />
      </span>
    </div>

    <div class="flex flex-col gap-3 p-6" :class="featured ? 'lg:p-8' : ''">
      <h3 class="font-display font-bold tracking-tight" :class="featured ? 'text-2xl md:text-3xl' : 'text-xl'">
        <button type="button" class="text-left after:absolute after:inset-0 focus-visible:outline-none" @click.stop="$emit('open')">
          {{ title }}
        </button>
      </h3>
      <p class="text-sm leading-relaxed text-muted" :class="featured ? 'md:text-base' : ''">
        {{ $t(`projects.items.${project.id}.description`) }}
      </p>
      <div v-if="project.stack.length" class="mt-1 flex flex-wrap gap-1.5">
        <TechChip v-for="tech in project.stack" :key="tech" :tech-key="tech" />
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import TechChip from '@/components/ui/TechChip.vue'
import { vTilt } from '@/directives/magnetic.js'

const props = defineProps({
  project: { type: Object, required: true },
  featured: { type: Boolean, default: false },
})

defineEmits(['open'])

const { t } = useI18n()
const title = computed(() => t(`projects.items.${props.project.id}.title`))

const statusDot = {
  inProduction: 'bg-emerald-400',
  inDevelopment: 'bg-amber-400',
  paused: 'bg-red-400',
  finished: 'bg-sky-400',
}
</script>
