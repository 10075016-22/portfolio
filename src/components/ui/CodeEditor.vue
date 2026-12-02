<template>
  <div class="code-editor overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020] shadow-2xl shadow-primary/20">
    <!-- Barra de título -->
    <div class="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3">
      <!-- Botones de ventana: cerrar, minimizar y maximizar -->
      <div v-if="closable" class="group/win flex items-center gap-1.5">
        <button
          v-for="btn in windowButtons"
          :key="btn.id"
          type="button"
          class="grid size-3.5 place-items-center rounded-full transition-transform hover:scale-110"
          :style="{ backgroundColor: btn.color }"
          :aria-label="$t(btn.label)"
          :title="$t(btn.label)"
          @click="btn.action"
        >
          <Icon :icon="btn.icon" class="size-2.5 text-black/65 opacity-0 transition-opacity group-hover/win:opacity-100" aria-hidden="true" />
        </button>
      </div>
      <div v-else class="flex items-center gap-1.5" aria-hidden="true">
        <span class="size-3 rounded-full bg-[#ff5f57]" />
        <span class="size-3 rounded-full bg-[#febc2e]" />
        <span class="size-3 rounded-full bg-[#28c840]" />
      </div>
      <div class="flex min-w-0 items-center gap-2 rounded-lg bg-white/[0.06] px-3 py-1.5 font-mono text-xs text-slate-200">
        <Icon v-if="tech.icon" :icon="tech.icon" class="size-4 shrink-0" :style="{ color: tech.color }" aria-hidden="true" />
        <img v-else-if="tech.image" :src="tech.image" alt="" width="16" height="16" class="size-4 shrink-0" />
        <span class="truncate">{{ snippet.file }}</span>
      </div>
      <button
        type="button"
        class="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-mono text-[11px] text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        :aria-label="$t('skills.copy')"
        @click="copy"
      >
        <Icon :icon="copied ? 'mdi:check' : 'mdi:content-copy'" class="size-3.5" aria-hidden="true" />
        {{ copied ? $t('skills.copied') : $t('skills.copy') }}
      </button>
    </div>

    <!-- Código -->
    <pre
      ref="codeRef"
      class="overflow-auto py-4 font-mono text-xs leading-6 text-slate-200 transition-[height] duration-300 sm:text-[13px]"
      :class="maximized ? 'h-[70vh]' : 'h-[19rem] sm:h-[23.5rem]'"
      data-lenis-prevent
      tabindex="0"
      :aria-label="`${tech.name}: ${snippet.file}`"
    ><code class="block min-w-max"><span
      v-for="(line, i) in lines"
      :key="`${techKey}-${i}`"
      data-line
      class="flex pr-6"
    ><span class="w-9 shrink-0 select-none pr-3 text-right text-slate-600 sm:w-12 sm:pr-4" aria-hidden="true">{{ i + 1 }}</span><span class="whitespace-pre" v-html="line || ' '" /><span
      v-if="i === lines.length - 1"
      class="ml-0.5 inline-block h-5 w-[7px] translate-y-0.5 animate-pulse bg-accent motion-reduce:animate-none"
      aria-hidden="true"
    /></span></code></pre>

    <!-- Barra de estado -->
    <div class="flex items-center justify-between gap-3 border-t border-white/10 bg-white/[0.03] px-4 py-2 font-mono text-[11px] text-slate-400">
      <span class="flex items-center gap-2">
        <span class="size-2 rounded-full" :style="{ backgroundColor: tech.color }" />
        {{ tech.name }}
      </span>
      <span>{{ lines.length }} {{ $t('skills.lines') }} · UTF-8</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { getTech } from '@/data/technologies.js'
import { getSnippet } from '@/data/snippets.js'
import { highlightLines } from '@/utils/highlight.js'
import { gsap, prefersReducedMotion } from '@/motion/gsap.js'

const props = defineProps({
  /** Clave de data/technologies.js con fragmento en data/snippets.js */
  techKey: { type: String, required: true },
  /** Muestra el botón rojo como botón de cerrar */
  closable: { type: Boolean, default: false },
  /** Ventana ampliada (v-model:maximized) */
  maximized: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'minimize', 'update:maximized'])

const windowButtons = computed(() => [
  { id: 'close', color: '#ff5f57', icon: 'mdi:close', label: 'common.close', action: () => emit('close') },
  {
    id: 'minimize',
    color: '#febc2e',
    icon: 'mdi:minus',
    label: 'skills.minimize',
    action: () => emit('minimize'),
  },
  {
    id: 'maximize',
    color: '#28c840',
    icon: props.maximized ? 'mdi:arrow-collapse' : 'mdi:arrow-expand',
    label: props.maximized ? 'skills.restore' : 'skills.maximize',
    action: toggleMaximize,
  },
])

function toggleMaximize() {
  emit('update:maximized', !props.maximized)
}

const codeRef = ref(null)
const copied = ref(false)

const tech = computed(() => getTech(props.techKey))
const snippet = computed(() => getSnippet(props.techKey) ?? { file: 'untitled.txt', lang: 'javascript', code: '' })
const lines = computed(() => highlightLines(snippet.value.code, snippet.value.lang))

// Al abrir o cambiar de lenguaje, el código "se escribe" línea por línea
async function typeIn(delay = 0) {
  copied.value = false
  await nextTick()
  if (!codeRef.value) return
  codeRef.value.scrollTo(0, 0)
  if (prefersReducedMotion()) return
  gsap.fromTo(
    codeRef.value.querySelectorAll('[data-line]'),
    { opacity: 0, x: -10 },
    { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out', stagger: 0.045, delay, overwrite: true },
  )
}

// En ventana flotante esperamos a que termine de desplegarse
onMounted(() => typeIn(props.closable ? 0.6 : 0.25))
watch(() => props.techKey, () => typeIn())

let copyTimer = 0
async function copy() {
  try {
    await navigator.clipboard.writeText(snippet.value.code)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied.value = false), 1800)
  } catch {
    // Portapapeles no disponible: no hacemos nada
  }
}
</script>
