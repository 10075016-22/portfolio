<template>
  <BackgroundScene />
  <SiteNav />
  <router-view v-slot="{ Component }">
    <Transition name="locale" mode="out-in" @after-enter="refreshTriggers">
      <component :is="Component" :key="`${route.path}-${locale}`" />
    </Transition>
  </router-view>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import BackgroundScene from '@/components/effects/BackgroundScene.vue'
import SiteNav from '@/components/layout/SiteNav.vue'
import { providePortfolioTheme } from '@/composables/usePortfolioTheme.js'
import { ScrollTrigger } from '@/motion/gsap.js'
import { initSmoothScroll, destroySmoothScroll } from '@/motion/smoothScroll.js'

defineOptions({ name: 'App' })

providePortfolioTheme()

const route = useRoute()
const { locale } = useI18n()

function refreshTriggers() {
  ScrollTrigger.refresh()
}

// Las imágenes y fuentes cambian la altura de la página: recalculamos los triggers
let resizeObserver = null
let refreshTimer = 0

onMounted(() => {
  initSmoothScroll()
  document.fonts?.ready.then(refreshTriggers)
  resizeObserver = new ResizeObserver(() => {
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(refreshTriggers, 150)
  })
  resizeObserver.observe(document.body)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  destroySmoothScroll()
})
</script>
