<template>
  <main class="overflow-x-clip">
    <!-- Un solo elemento raíz (la transición de idioma de App.vue lo necesita).
         overflow-x-clip: las animaciones de entrada no deben generar scroll horizontal -->
    <HeroSection />
    <AboutSection />
    <SkillsSection />
    <ProjectsSection />
    <ExperienceSection />
    <ContactSection />
    <SiteFooter />
  </main>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import HeroSection from '@/components/sections/HeroSection.vue'
import AboutSection from '@/components/sections/AboutSection.vue'
import SkillsSection from '@/components/sections/SkillsSection.vue'
import ProjectsSection from '@/components/sections/ProjectsSection.vue'
import ExperienceSection from '@/components/sections/ExperienceSection.vue'
import ContactSection from '@/components/sections/ContactSection.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import { activeSection } from '@/motion/activeSection.js'

const SECTIONS = ['about', 'skills', 'projects', 'experience', 'contact']

// La sección activa (para la navegación) es la que cruza el centro de la pantalla
let observer = null

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) activeSection.value = entry.target.id
      })
    },
    { rootMargin: '-50% 0px -50% 0px' },
  )
  ;['top', ...SECTIONS].forEach((id) => {
    const el = document.getElementById(id)
    if (el) observer.observe(el)
  })
})

onBeforeUnmount(() => observer?.disconnect())
</script>
