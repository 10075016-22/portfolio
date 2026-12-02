<template>
  <header
    ref="headerRef"
    class="fixed inset-x-0 top-0 z-40 px-4 pt-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6"
    :class="{ '-translate-y-[120%]': hidden && !menuOpen }"
  >
    <nav
      class="glass mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl px-3 py-2 shadow-lg shadow-black/5 sm:px-4"
      :aria-label="$t('nav.menu')"
    >
      <a href="#top" class="group flex items-center gap-2.5 font-display font-bold" @click.prevent="go('#top')">
        <span class="grid size-9 place-items-center rounded-xl bg-linear-to-br from-primary via-violet to-accent text-sm text-white shadow-md transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
          SL
        </span>
        <span class="hidden text-sm tracking-tight sm:inline">Santiago López</span>
      </a>

      <ul class="hidden items-center gap-1 md:flex">
        <li v-for="link in links" :key="link.id">
          <a
            :href="`#${link.id}`"
            class="relative rounded-lg px-3 py-2 text-sm font-medium transition-colors"
            :class="activeSection === link.id ? 'text-fg' : 'text-muted hover:text-fg'"
            :aria-current="activeSection === link.id ? 'true' : undefined"
            @click.prevent="go(`#${link.id}`)"
          >
            {{ $t(`nav.${link.id}`) }}
            <span
              class="absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-linear-to-r from-primary to-accent transition-transform duration-500"
              :class="activeSection === link.id ? 'scale-x-100' : 'scale-x-0'"
            />
          </a>
        </li>
      </ul>

      <div class="flex items-center gap-1">
        <button
          type="button"
          class="flex h-9 items-center rounded-lg px-2.5 font-mono text-xs font-medium text-muted transition hover:bg-fg/5 hover:text-fg"
          :aria-label="$t('nav.language')"
          @click="toggleLocale"
        >
          <span :class="locale === 'es' ? 'text-fg' : ''">ES</span>
          <span class="mx-1 opacity-40">/</span>
          <span :class="locale === 'en' ? 'text-fg' : ''">EN</span>
        </button>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-fg/5 hover:text-fg"
          :aria-label="$t('nav.theme')"
          @click="toggleTheme($event)"
        >
          <Transition
            mode="out-in"
            enter-active-class="transition duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            enter-from-class="opacity-0 -rotate-90 scale-50"
            leave-active-class="transition duration-200 ease-in"
            leave-to-class="opacity-0 rotate-90 scale-50"
          >
            <Icon :key="isDark ? 'sun' : 'moon'" :icon="isDark ? 'mdi:weather-sunny' : 'mdi:weather-night'" class="size-5" />
          </Transition>
        </button>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-fg/5 hover:text-fg md:hidden"
          :aria-label="menuOpen ? $t('nav.close') : $t('nav.menu')"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <Icon :icon="menuOpen ? 'mdi:close' : 'mdi:menu'" class="size-5" />
        </button>
      </div>
    </nav>

    <!-- Menú móvil -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <ul v-if="menuOpen" class="glass mx-auto mt-2 flex max-w-6xl flex-col rounded-2xl p-2 shadow-lg md:hidden">
        <li v-for="(link, i) in links" :key="link.id">
          <a
            :href="`#${link.id}`"
            class="flex items-center justify-between rounded-xl px-4 py-3 font-display text-lg font-semibold"
            :class="activeSection === link.id ? 'bg-fg/5 text-fg' : 'text-muted'"
            @click.prevent="go(`#${link.id}`)"
          >
            {{ $t(`nav.${link.id}`) }}
            <span class="font-mono text-xs text-muted">0{{ i + 1 }}</span>
          </a>
        </li>
      </ul>
    </Transition>

    <!-- Progreso de lectura -->
    <div class="pointer-events-none fixed inset-x-0 top-0 h-0.5">
      <div ref="progressRef" class="h-full origin-left scale-x-0 bg-linear-to-r from-primary via-violet to-accent" />
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import { usePortfolioTheme } from '@/composables/usePortfolioTheme.js'
import { activeSection } from '@/motion/activeSection.js'
import { scrollToTarget } from '@/motion/smoothScroll.js'

const links = [{ id: 'about' }, { id: 'skills' }, { id: 'projects' }, { id: 'experience' }, { id: 'contact' }]

const { locale } = useI18n()
const { isDark, toggleTheme } = usePortfolioTheme()

const progressRef = ref(null)
const hidden = ref(false)
const menuOpen = ref(false)
let lastY = 0

function onScroll() {
  const y = window.scrollY
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  if (progressRef.value) progressRef.value.style.transform = `scaleX(${Math.min(1, y / max)})`
  // Se oculta al bajar y reaparece al subir
  if (Math.abs(y - lastY) > 6) {
    hidden.value = y > lastY && y > 200
    lastY = y
  }
}

function go(target) {
  menuOpen.value = false
  scrollToTarget(target === '#top' ? 0 : target)
}

function toggleLocale() {
  locale.value = locale.value === 'es' ? 'en' : 'es'
  document.documentElement.lang = locale.value
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>
