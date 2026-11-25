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

    <div v-if="response" class="bg-white p-8 rounded-3xl border border-border border-l-4 border-l-gold shadow-2xl relative overflow-hidden group">
      <div class="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
        <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
      </div>
      <div class="text-[0.65rem] font-black text-gold uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
        <span class="w-8 h-px bg-gold/30"></span>
        {{ $t('Шарҳи ҳуши сунъӣ') }}
      </div>
      <div class="ai-md font-serif text-lg md:text-xl leading-relaxed text-gray-800" v-html="renderedResponse"></div>
    </div>
  </div>
</template>
<script setup>
import { t } from '../i18n'
import { ref, computed, onMounted } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { API_URL } from '../config'

useSeo({
  title: 'AI Шарҳ — маънои шеърро бо ёрии ҳуши сунъӣ бифаҳмед',
  description: 'Мисраъҳои душвор ё калимаҳои кӯҳнаро ворид кунед ва шарҳи онҳоро ба забони тоҷикии имрӯза гиред.',
})
const route = useRoute()
const query = ref(route.query.query || '')
const response = ref('')
const loading = ref(false)
const renderedResponse = computed(() => DOMPurify.sanitize(marked.parse(response.value, { breaks: true })))
const send = async () => {
  if (!query.value.trim()) return
  loading.value = true; response.value = ''
  try {
    const r = await fetch(`${API_URL}/api/ai/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: query.value }) })
    const data = await r.json()
    response.value = data.response || data.message || t('Ҷавоб нест.')
  } catch(e) { response.value = t('Хатогӣ рух дод. Дубора кӯшиш кунед.') }
  finally { loading.value = false }
}
onMounted(() => { if (query.value) send() })
</script>
<style scoped>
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
