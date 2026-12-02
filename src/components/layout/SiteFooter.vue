<template>
  <footer class="relative mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6">
    <div class="flex flex-col items-center justify-between gap-4 border-t border-line/60 pt-8 text-sm text-muted sm:flex-row">
      <p>© {{ year }} {{ profile.name }}. {{ $t('footer.rights') }}</p>
      <button
        type="button"
        class="group inline-flex items-center gap-2 rounded-full px-3 py-1.5 transition hover:bg-fg/5 hover:text-fg"
        @click="scrollToTarget(0)"
      >
        {{ $t('footer.backToTop') }}
        <Icon icon="mdi:arrow-up" class="size-4 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
      </button>
    </div>
  </footer>
</template>

<script setup>
import { Icon } from '@iconify/vue'
import { profile } from '@/data/profile.js'
import { scrollToTarget } from '@/motion/smoothScroll.js'

const year = new Date().getFullYear()
</script>
