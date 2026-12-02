<template>
  <TransitionRoot :show="!!project" as="template" @after-leave="current = null">
    <Dialog class="relative z-50" @close="$emit('close')">
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        leave="duration-200 ease-in"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" aria-hidden="true" />
      </TransitionChild>

      <div class="fixed inset-0 flex w-screen items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-6" data-lenis-prevent>
        <TransitionChild
          as="template"
          enter="duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          enter-from="opacity-0 translate-y-12 sm:scale-95"
          leave="duration-200 ease-in"
          leave-to="opacity-0 translate-y-6 sm:scale-95"
        >
          <DialogPanel
            v-if="current"
            class="relative w-full max-w-3xl overflow-hidden rounded-t-3xl border border-line/60 bg-surface shadow-2xl sm:rounded-3xl"
          >
            <div class="relative aspect-[16/9] overflow-hidden">
              <img :src="current.image" alt="" class="h-full w-full object-cover" width="1600" height="900" />
              <div class="absolute inset-0 bg-linear-to-t from-surface via-surface/10 to-transparent" />
              <button
                type="button"
                class="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-black/60"
                :aria-label="$t('common.close')"
                @click="$emit('close')"
              >
                <Icon icon="mdi:close" class="size-5" />
              </button>
            </div>

            <div class="-mt-16 relative max-h-[60vh] overflow-y-auto px-6 pb-8 sm:px-10">
              <span
                v-if="current.status"
                class="mb-3 inline-flex rounded-full bg-primary/10 px-3 py-1 font-mono text-xs font-medium text-primary"
              >
                {{ $t(`projects.${current.status}`) }}
              </span>
              <DialogTitle class="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {{ $t(`projects.items.${current.id}.title`) }}
              </DialogTitle>
              <p class="mt-4 leading-relaxed text-muted">
                {{ $t(`projects.items.${current.id}.fullDescription`) }}
              </p>

              <h4 class="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-primary">{{ $t('projects.features') }}</h4>
              <ul class="mt-4 grid gap-3 sm:grid-cols-2">
                <li v-for="feature in current.features" :key="feature" class="flex items-start gap-3 text-sm">
                  <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-500">
                    <Icon icon="mdi:check" class="size-3.5" aria-hidden="true" />
                  </span>
                  {{ $t(feature) }}
                </li>
              </ul>

              <template v-if="current.stack.length">
                <h4 class="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-primary">{{ $t('projects.technologies') }}</h4>
                <div class="mt-4 flex flex-wrap gap-2">
                  <TechChip v-for="tech in current.stack" :key="tech" :tech-key="tech" />
                </div>
              </template>

              <div v-if="current.demo || current.github" class="mt-8 flex flex-wrap gap-3">
                <a
                  v-if="current.demo"
                  :href="current.demo"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-sm font-semibold text-bg transition hover:opacity-90"
                >
                  {{ $t('projects.demo') }}
                  <Icon icon="mdi:arrow-top-right" class="size-4" aria-hidden="true" />
                </a>
                <a
                  v-if="current.github"
                  :href="current.github"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
                >
                  <Icon icon="mdi:github" class="size-4" aria-hidden="true" />
                  {{ $t('projects.code') }}
                </a>
              </div>
            </div>
          </DialogPanel>
        </TransitionChild>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionRoot, TransitionChild } from '@headlessui/vue'
import { Icon } from '@iconify/vue'
import TechChip from '@/components/ui/TechChip.vue'
import { pauseScroll, resumeScroll } from '@/motion/smoothScroll.js'

const props = defineProps({
  project: { type: Object, default: null },
})

defineEmits(['close'])

// Conservamos el último proyecto para que la animación de salida tenga contenido
const current = ref(null)

watch(
  () => props.project,
  (p) => {
    if (p) {
      current.value = p
      pauseScroll()
    } else {
      resumeScroll()
    }
  },
)
</script>
