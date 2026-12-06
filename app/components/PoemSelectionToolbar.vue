<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="fixed z-[100] -translate-x-1/2 select-none"
      :style="{ left: pos.left + 'px', top: pos.top + 'px' }"
      @mousedown.prevent
      @pointerdown="freeze"
    >
      <div class="flex items-center gap-1 bg-indigo text-white rounded-2xl shadow-2xl shadow-indigo/30 p-1.5 text-xs font-bold">
        <template v-if="!sharing">
          <button class="tb-btn" @click="sharing = true">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
            {{ $t('Фиристодан') }}
          </button>
          <button class="tb-btn" :disabled="saving" @click="saveQuote">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2-2-2H4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h3c0 3-2 4-4 4Zm12 0c3 0 7-1 7-8V5c0-1.25-.76-2-2-2h-4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h3c0 3-2 4-4 4Z"/></svg>
            {{ $t('Иқтибос') }}
          </button>
          <button class="tb-btn" @click="explain">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>
            {{ $t('Шарҳи AI') }}
          </button>
        </template>
        <template v-else>
          <button class="tb-btn" @click="sharing = false" :title="$t('Бозгашт')">←</button>
          <a class="tb-btn" :href="telegramUrl" target="_blank" rel="noopener" @click="done">Telegram</a>
          <a class="tb-btn" :href="whatsappUrl" target="_blank" rel="noopener" @click="done">WhatsApp</a>
        </template>
      </div>
      <div v-if="note" class="mt-2 mx-auto w-max max-w-[16rem] bg-white text-text-main border border-border rounded-xl shadow-lg px-3 py-2 text-xs font-bold text-center">
        <router-link v-if="note.login" to="/auth" class="text-indigo underline">{{ note.text }}</router-link>
        <span v-else>{{ note.text }}</span>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '../stores/auth'
import { API_URL } from '../config'
import { poemPath } from '~/utils/slug'
import { normalizeBreaks } from '../utils/text'
import { t } from '../i18n'

const props = defineProps({
  target: { type: Object, default: null }, // element that holds the poem text
  poem: { type: Object, required: true },
})

const authStore = useAuthStore()
const router = useRouter()

const visible = ref(false)
const pos = ref({ left: 0, top: 0 })
const selected = ref('')
const sharing = ref(false)
const saving = ref(false)
const note = ref(null)

let timer = null
let noteTimer = null
let frozenUntil = 0
let mouseDown = false

// While a button is being pressed the page selection may collapse (mobile browsers do this);
// the text captured when the widget appeared is used instead.
const freeze = () => { frozenUntil = Date.now() + 1500 }

const hide = () => {
  if (Date.now() < frozenUntil) return
  visible.value = false
  sharing.value = false
  note.value = null
}

const show = () => {
  const sel = window.getSelection()
  const el = props.target
  if (!sel || sel.isCollapsed || !sel.rangeCount || !el) return hide()
  const range = sel.getRangeAt(0)
  if (!el.contains(range.commonAncestorContainer)) return hide()
  const text = sel.toString().split('\n').map(l => l.trim()).filter(Boolean).join('\n')
  if (text.length < 2) return hide()

  const rect = range.getBoundingClientRect()
  const half = 125 // half the widget width, keeps it inside the screen
  const left = Math.min(Math.max(rect.left + rect.width / 2, half + 8), window.innerWidth - half - 8)
  const above = rect.top - 56
  pos.value = { left, top: above < 8 ? rect.bottom + 12 : above }
  if (text !== selected.value) { sharing.value = false; note.value = null }
  selected.value = text
  visible.value = true
}

const schedule = () => {
  clearTimeout(timer)
  timer = setTimeout(() => { if (!mouseDown) show() }, 180)
}
const onMouseDown = () => { mouseDown = true }
const onMouseUp = () => { mouseDown = false; schedule() }

onMounted(() => {
  document.addEventListener('selectionchange', schedule)
  document.addEventListener('mousedown', onMouseDown)
  document.addEventListener('mouseup', onMouseUp)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
})
onBeforeUnmount(() => {
  clearTimeout(timer); clearTimeout(noteTimer)
  document.removeEventListener('selectionchange', schedule)
  document.removeEventListener('mousedown', onMouseDown)
  document.removeEventListener('mouseup', onMouseUp)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
})

const say = (text, login = false) => {
  note.value = { text, login }
  clearTimeout(noteTimer)
  noteTimer = setTimeout(() => { note.value = null }, 3500)
}

const done = () => { window.getSelection()?.removeAllRanges(); visible.value = false; sharing.value = false }

// ── Send ──
const shareText = computed(() => {
  const url = window.location.origin + poemPath(props.poem)
  const poet = props.poem.poet?.name
  return { text: `«${selected.value}»${poet ? `\n— ${poet}` : ''}`, url }
})
const telegramUrl = computed(() => visible.value
  ? `https://t.me/share/url?url=${encodeURIComponent(shareText.value.url)}&text=${encodeURIComponent(shareText.value.text)}`
  : '#')
const whatsappUrl = computed(() => visible.value
  ? `https://wa.me/?text=${encodeURIComponent(`${shareText.value.text}\n${shareText.value.url}`)}`
  : '#')

// ── Quote ──
const saveQuote = async () => {
  authStore.hydrate()
  if (!authStore.isAuthenticated) return say(t('Барои иқтибос аввал ворид шавед'), true)
  saving.value = true
  try {
    const res = await fetch(`${API_URL}/api/quotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authStore.token}` },
      body: JSON.stringify({ poem_id: props.poem.id, text: selected.value }),
    })
    if (!res.ok) throw new Error()
    say(t('Иқтибос ба профили шумо илова шуд ✓'))
  } catch (e) {
    say(t('Хатогӣ рух дод. Дубора кӯшиш кунед.'))
  } finally { saving.value = false }
}

// ── AI explain ──
const explain = () => {
  const text = selected.value
  done()
  router.push({ path: '/ai', query: { query: normalizeBreaks(props.poem.content), excerpt: text } })
}
</script>

<style scoped>
.tb-btn { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.5rem 0.7rem; border-radius: 0.75rem; white-space: nowrap; color: inherit; text-decoration: none; transition: background 0.15s; }
.tb-btn:hover { background: rgba(255, 255, 255, 0.16); }
.tb-btn:disabled { opacity: 0.6; }
</style>
