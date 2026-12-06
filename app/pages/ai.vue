<template>
  <div>
  <div class="mb-10 pb-6 border-b border-border">
    <h1 class="text-3xl font-serif font-bold text-text-main">{{ $t('Хуши сунъӣ (AI)') }}</h1>
    <p class="text-sm text-text-muted mt-2">{{ $t('Маъно ва шарҳи шеъри тоҷикиро биомӯзед') }}</p>
  </div>

    <div class="space-y-4 mb-8">
      <textarea v-model="query" class="input-base min-h-[160px] font-serif italic text-lg leading-relaxed p-6" :placeholder="$t('Шеъри худро ба ин ҷо нависед ё ворид кунед...')"></textarea>
      
      <div class="flex justify-end">
        <button @click="send" :disabled="loading" class="btn btn-gold px-10 py-3">
          <svg v-if="!loading" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-2"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          <div v-else class="mr-3 h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          {{ loading ? $t('Шарҳ дода мешавад...') : $t('Шарҳ гиред') }}
        </button>
      </div>
    </div>

    <div v-if="excerpt" class="mb-6 bg-gold/10 border border-gold/30 rounded-2xl p-5 flex items-start gap-4">
      <div class="flex-1 min-w-0">
        <div class="text-[0.65rem] font-black text-gold uppercase tracking-[0.2em] mb-2">{{ $t('Порчаи интихобшуда') }}</div>
        <blockquote class="font-serif italic text-lg text-gray-800 whitespace-pre-line">{{ excerpt }}</blockquote>
      </div>
      <button @click="excerpt = ''" :title="$t('Тамоми шеърро шарҳ диҳед')" class="text-text-faint hover:text-heart p-1 shrink-0">✕</button>
    </div>

    <div v-if="loading && !response" class="bg-white p-8 rounded-3xl border border-border border-l-4 border-l-gold shadow-2xl relative overflow-hidden">
      <div class="flex items-center gap-4 mb-6">
        <div class="relative flex h-10 w-10 items-center justify-center">
          <span class="absolute inline-flex h-full w-full rounded-full bg-gold/30 animate-ping"></span>
          <span class="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="animate-pulse"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>
          </span>
        </div>
        <Transition name="fade-msg" mode="out-in">
          <div :key="msgIndex" class="font-serif text-lg text-text-main">
            {{ $t(loadingMessages[msgIndex]) }}<span class="dots"></span>
          </div>
        </Transition>
      </div>
      <div class="space-y-3">
        <div class="skeleton h-4 w-full"></div>
        <div class="skeleton h-4 w-11/12"></div>
        <div class="skeleton h-4 w-4/5"></div>
        <div class="skeleton h-4 w-9/12"></div>
        <div class="skeleton h-4 w-2/5"></div>
      </div>
    </div>

    <div v-if="response" class="bg-white p-8 rounded-3xl border border-border border-l-4 border-l-gold shadow-2xl relative overflow-hidden group">
      <div class="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
        <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
      </div>
      <div class="text-[0.65rem] font-black text-gold uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
        <span class="w-8 h-px bg-gold/30"></span>
        {{ $t('Шарҳи ҳуши сунъӣ') }}
      </div>
      <div class="ai-md font-serif text-lg md:text-xl leading-relaxed text-gray-800" v-html="renderedResponse"></div>
      <p v-if="incomplete" class="mt-6 text-sm text-heart font-bold">{{ $t('Ҷавоб пурра нашуд.') }} <button @click="send" class="underline">{{ $t('Дубора кӯшиш кунед') }}</button></p>
    </div>
  </div>
</template>
<script setup>
import { t } from '../i18n'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { API_URL } from '../config'

useSeo({
  title: 'AI Шарҳ — маънои шеърро бо ёрии ҳуши сунъӣ бифаҳмед',
  description: 'Мисраъҳои душвор ё калимаҳои кӯҳнаро ворид кунед ва шарҳи онҳоро ба забони тоҷикии имрӯза гиред.',
})
const route = useRoute()
const query = ref(route.query.query || '')
const excerpt = ref(route.query.excerpt || '')
const response = ref('')
const loading = ref(false)
const loadingMessages = [
  'Шеър хонда мешавад',
  'Маънои мисраъҳо таҳлил мешавад',
  'Тасвирҳо ва ишораҳо ҷустуҷӯ мешаванд',
  'Андешаи асосӣ ҷамъбаст мешавад',
  'Шарҳ навишта мешавад',
]
const msgIndex = ref(0)
let msgTimer = null
watch(loading, (v) => {
  clearInterval(msgTimer)
  msgIndex.value = 0
  if (v) msgTimer = setInterval(() => { msgIndex.value = Math.min(msgIndex.value + 1, loadingMessages.length - 1) }, 2800)
})
onBeforeUnmount(() => clearInterval(msgTimer))
const renderedResponse = computed(() => DOMPurify.sanitize(marked.parse(response.value, { breaks: true })))
const incomplete = ref(false)
const END_OK = '\u0003'
const END_TRUNCATED = '\u0002'
const send = async () => {
  if (!query.value.trim()) return
  loading.value = true; response.value = ''; incomplete.value = false
  try {
    const r = await fetch(`${API_URL}/api/ai/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: query.value, excerpt: excerpt.value }) })
    if (!r.ok || !r.body) throw new Error('bad response')
    // The explanation arrives in pieces; show it as it is written, until the end marker.
    const reader = r.body.getReader()
    const decoder = new TextDecoder()
    let raw = ''
    let finished = false
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      raw += decoder.decode(value, { stream: true })
      finished = raw.includes(END_OK) || raw.includes(END_TRUNCATED)
      response.value = raw.replace(/[\u0002\u0003]/g, '')
    }
    incomplete.value = !finished || raw.includes(END_TRUNCATED)
    if (!response.value) response.value = t('Ҷавоб нест.')
  } catch(e) {
    if (!response.value) response.value = t('Хатогӣ рух дод. Дубора кӯшиш кунед.')
    else incomplete.value = true
  }
  finally { loading.value = false }
}
onMounted(() => { if (query.value) send() })
</script>
<style scoped>
.skeleton { border-radius: 9999px; background: linear-gradient(90deg, #eee 25%, #f8f1d8 50%, #eee 75%); background-size: 200% 100%; animation: shimmer 1.4s linear infinite; }
@keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.fade-msg-enter-active, .fade-msg-leave-active { transition: opacity .3s ease, transform .3s ease; }
.fade-msg-enter-from { opacity: 0; transform: translateY(6px); }
.fade-msg-leave-to { opacity: 0; transform: translateY(-6px); }
.dots::after { content: ''; animation: dots 1.4s steps(4, end) infinite; }
@keyframes dots { 0% { content: ''; } 25% { content: '.'; } 50% { content: '..'; } 75%, 100% { content: '...'; } }
.ai-md :deep(h1), .ai-md :deep(h2), .ai-md :deep(h3), .ai-md :deep(h4) { font-weight: 700; margin: 1.2em 0 0.5em; line-height: 1.3; }
.ai-md :deep(h1) { font-size: 1.5em; }
.ai-md :deep(h2) { font-size: 1.3em; }
.ai-md :deep(h3), .ai-md :deep(h4) { font-size: 1.15em; }
.ai-md :deep(p) { margin: 0.7em 0; }
.ai-md :deep(strong) { font-weight: 700; }
.ai-md :deep(em) { font-style: italic; }
.ai-md :deep(ul) { list-style: disc; padding-left: 1.5em; margin: 0.7em 0; }
.ai-md :deep(ol) { list-style: decimal; padding-left: 1.5em; margin: 0.7em 0; }
.ai-md :deep(blockquote) { border-left: 3px solid #d4af37; padding-left: 1em; margin: 0.8em 0; font-style: italic; }
.ai-md :deep(hr) { margin: 1.2em 0; opacity: 0.2; }
.ai-md > :deep(:first-child) { margin-top: 0; }
</style>
