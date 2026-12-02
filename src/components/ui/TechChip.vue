<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
    :style="{
      borderColor: `color-mix(in srgb, ${tech.color} 45%, transparent)`,
      backgroundColor: `color-mix(in srgb, ${tech.color} 10%, transparent)`,
      color: `color-mix(in srgb, ${tech.color} 55%, rgb(var(--c-fg)))`,
    }"
  >
    <Icon v-if="tech.icon" :icon="tech.icon" class="size-3.5 shrink-0" aria-hidden="true" />
    <img v-else-if="tech.image" :src="tech.image" alt="" width="14" height="14" class="size-3.5 shrink-0" />
    {{ tech.name }}
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import { getTech } from '@/data/technologies.js'

const props = defineProps({
  /** Clave de data/technologies.js */
  techKey: { type: String, required: true },
})

const tech = computed(() => getTech(props.techKey))
</script>
