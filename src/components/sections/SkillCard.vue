<template>
  <button
    type="button"
    class="glass group relative w-full overflow-hidden rounded-2xl p-3 text-left sm:p-4 transition-[border-color,box-shadow] duration-300"
    :class="active ? 'border-primary/70 shadow-lg shadow-primary/20' : 'hover:border-primary/40'"
    :aria-pressed="active"
    @click="$emit('select')"
  >
    <span
      class="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full blur-2xl transition-opacity duration-500"
      :class="active ? 'opacity-40' : 'opacity-0 group-hover:opacity-25'"
      :style="{ backgroundColor: tech.color }"
    />
    <span v-if="minimized" class="absolute right-2.5 top-2.5 flex size-2" :title="$t('skills.minimized')">
      <span class="absolute inline-flex size-full animate-ping rounded-full bg-[#febc2e] opacity-70 motion-reduce:animate-none" />
      <span class="relative inline-flex size-2 rounded-full bg-[#febc2e]" />
    </span>
    <span class="relative flex items-center gap-2.5 sm:gap-3">
      <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-fg/5 sm:size-10 sm:rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
        <Icon v-if="tech.icon" :icon="tech.icon" class="size-5" :style="{ color: tech.color }" aria-hidden="true" />
        <img v-else-if="tech.image" :src="tech.image" alt="" width="20" height="20" class="size-5 object-contain" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block truncate font-display text-sm font-semibold sm:text-base">{{ tech.name }}</span>
        <span class="block font-mono text-[11px] text-muted">{{ label }}</span>
      </span>
      <Icon
        icon="mdi:code-tags"
        class="size-4 shrink-0 max-sm:hidden transition-all duration-300"
        :class="active ? 'text-primary' : 'text-muted opacity-0 group-hover:opacity-100'"
        aria-hidden="true"
      />
    </span>
    <span
      class="relative mt-3 block h-1 w-full overflow-hidden rounded-full bg-fg/10"
      role="progressbar"
      :aria-label="tech.name"
      :aria-valuenow="level"
      aria-valuemin="0"
      :aria-valuemax="max"
    >
      <span class="block h-full" :style="{ width: `${percent}%` }">
        <span data-anim="bar" class="block h-full origin-left rounded-full bg-linear-to-r from-primary via-violet to-accent" />
      </span>
    </span>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import { getTech } from '@/data/technologies.js'

const props = defineProps({
  techKey: { type: String, required: true },
  label: { type: String, default: '' },
  level: { type: Number, default: 0 },
  max: { type: Number, default: 5 },
  active: { type: Boolean, default: false },
  /** Su ventana de código está minimizada en esta tarjeta */
  minimized: { type: Boolean, default: false },
})

defineEmits(['select'])

const tech = computed(() => getTech(props.techKey))
const percent = computed(() => (props.max ? Math.min(100, Math.round((props.level / props.max) * 100)) : 0))
</script>
