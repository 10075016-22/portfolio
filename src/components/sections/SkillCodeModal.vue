<template>
  <TransitionRoot :show="!!techKey" as="template" @after-leave="current = null">
    <Dialog class="relative z-50" @close="$emit('close')">
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        leave="duration-200 ease-in"
        leave-to="opacity-0"
      >
        <div ref="backdropRef" class="fixed inset-0 bg-black/55 backdrop-blur-sm" aria-hidden="true" />
      </TransitionChild>

      <div class="fixed inset-0 flex items-center justify-center p-4 sm:p-6">
        <!-- La entrada y el minimizado los anima GSAP desde/hacia la tarjeta -->
        <TransitionChild as="template" leave="duration-200 ease-in" leave-to="opacity-0">
          <DialogPanel v-if="current" ref="panelRef" class="w-full transition-[max-width] duration-300 ease-out"
            :class="[maximized ? 'max-w-6xl' : 'max-w-2xl', animated ? 'opacity-0' : '']">
            <DialogTitle class="sr-only">{{ title }}</DialogTitle>
            <CodeEditor v-model:maximized="maximized" :tech-key="current" closable @close="$emit('close')" @minimize="minimize" />
          </DialogPanel>
        </TransitionChild>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionRoot, TransitionChild } from '@headlessui/vue'
import CodeEditor from '@/components/ui/CodeEditor.vue'
import { getTech } from '@/data/technologies.js'
import { pauseScroll, resumeScroll } from '@/motion/smoothScroll.js'
import { gsap, prefersReducedMotion } from '@/motion/gsap.js'
import { genie } from '@/motion/genie.js'

const props = defineProps({
  /** Clave de la tecnología a mostrar; null mantiene el editor cerrado */
  techKey: { type: String, default: null },
})

const emit = defineEmits(['close', 'minimized'])

// Conservamos la última tecnología para que la animación de salida tenga contenido
const current = ref(null)
const maximized = ref(false)
const title = computed(() => (current.value ? getTech(current.value).name : ''))
const panelRef = ref(null)
const backdropRef = ref(null)
let busy = false

const animated = !prefersReducedMotion()

function panelEl() {
  const el = panelRef.value?.$el ?? panelRef.value
  return el?.getBoundingClientRect ? el : null
}

const cardRect = (key) => document.querySelector(`[data-tech="${key}"]`)?.getBoundingClientRect()

/** Al abrir, la ventana sale de su tarjeta con el efecto genio invertido. */
async function emerge(key) {
  if (!animated) return
  await nextTick()
  const panel = panelEl()
  const target = cardRect(key)
  if (!panel) return
  if (!target) return gsap.set(panel, { opacity: 1 })
  busy = true
  await genie(panel, target, {
    reverse: true,
    duration: 0.6,
    // El código se escribe después de desplegarse: la ventana sale vacía
    prepareClone: (clone) => clone.querySelectorAll('[data-line]').forEach((l) => (l.style.opacity = '0')),
  })
  busy = false
}

/** Minimiza con el efecto genio hacia la tarjeta mientras el fondo se desvanece. */
async function minimize() {
  if (busy) return
  const key = current.value
  const panel = panelEl()
  const target = cardRect(key)
  if (animated && panel && target) {
    busy = true
    if (backdropRef.value) gsap.to(backdropRef.value, { opacity: 0, duration: 0.55, ease: 'power1.out' })
    await genie(panel, target, {
      duration: 0.7,
      prepareClone: (clone) =>
        clone.querySelectorAll('[data-line]').forEach((l) => {
          l.style.opacity = '1'
          l.style.transform = 'none'
        }),
    })
    busy = false
  }
  emit('minimized', key)
  emit('close')
}

watch(
  () => props.techKey,
  (key) => {
    if (key) {
      current.value = key
      maximized.value = false
      emerge(key)
      pauseScroll()
    } else {
      resumeScroll()
    }
  },
)
</script>
