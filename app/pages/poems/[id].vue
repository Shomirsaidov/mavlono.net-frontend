<template>
  <div v-if="poem">
    <div class="flex items-center justify-between mb-10">
      <router-link :to="'/poets/' + poem.poet?.id" class="flex items-center gap-4 group decoration-transparent">
        <PoetAvatar :src="poem.poet?.avatar" :alt="poem.poet?.name" size="48" class="border-2" />
        <div>
          <div class="font-serif text-lg font-bold text-text-main group-hover:text-gold transition-colors">{{ poem.poet?.name }}</div>
          <div class="text-[0.7rem] text-text-faint uppercase font-bold tracking-widest mt-0.5">{{ formatDate(poem.created_at) }}</div>
        </div>
      </router-link>
    </div>

    <!-- Poem body -->
    <h1 class="sr-only">{{ pageTitle }}</h1>
    <p ref="poemText" class="font-serif text-xl md:text-2xl leading-[1.7] text-gray-800 mb-12 whitespace-pre-line selection:bg-gold/10 italic">
      {{ normalizeBreaks(poem.content) }}
    </p>

    <ClientOnly>
      <PoemSelectionToolbar :target="poemText" :poem="poem" />
    </ClientOnly>

    <!-- Stats row -->
    <div class="flex flex-wrap items-center gap-x-6 gap-y-4 mb-10 py-6 border-y border-border">
      <button 
        class="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all"
        :class="hasLiked ? 'bg-heart text-white' : 'bg-surface-2 text-text-faint hover:text-heart hover:bg-heart/5'"
        @click="handleLike"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2.1C10.5 3.5 9.26 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        {{ likeCount }}
      </button>
      
      <!-- Send -->
      <div class="flex items-center gap-2">
        <button
          class="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-surface-2 text-text-faint hover:text-indigo hover:bg-indigo-light transition-all"
          :aria-expanded="showSend"
          @click="showSend = !showSend"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          {{ $t('Фиристодан') }}
        </button>
        <template v-if="showSend">
          <a :href="poemShare.telegram" target="_blank" rel="noopener" class="px-4 py-2 rounded-full text-xs font-bold bg-indigo text-white hover:opacity-90 transition-all decoration-transparent" @click="showSend = false">Telegram</a>
          <a :href="poemShare.whatsapp" target="_blank" rel="noopener" class="px-4 py-2 rounded-full text-xs font-bold bg-indigo text-white hover:opacity-90 transition-all decoration-transparent" @click="showSend = false">WhatsApp</a>
        </template>
      </div>

      <!-- Save to private collection -->
      <button
        class="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all"
        :class="isSaved ? 'bg-gold text-white' : 'bg-surface-2 text-text-faint hover:text-gold hover:bg-gold/10'"
        :disabled="savingPoem"
        @click="toggleSave"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" :fill="isSaved ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
        {{ isSaved ? $t('Захира шуд') : $t('Захира') }}
      </button>

      <div class="flex items-center gap-2 text-text-faint text-sm font-medium">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
        {{ $t('{n} бор хонда шуд', { n: poem.views?.length || 0 }) }}
      </div>
    </div>

    <!-- Tags -->
    <div class="flex flex-wrap gap-2 mb-12" v-if="poem.genre || poem.tags">
      <span class="px-4 py-1.5 bg-indigo text-white text-[0.7rem] font-bold uppercase tracking-widest rounded-full">{{ poem.genre }}</span>
      <router-link v-for="tag in currentTags" :key="tag" :to="{ path: '/search', query: { q: tag } }" class="decoration-transparent">
        <span class="px-4 py-1.5 bg-surface-2 text-text-muted hover:text-indigo hover:bg-indigo-light text-[0.7rem] font-bold uppercase tracking-widest rounded-full transition-all border border-border">{{ tag }}</span>
      </router-link>
    </div>

    <div v-if="poem.user" class="mb-12">
      <div class="section-title">{{ $t('Иловакунандаи шеър') }}</div>
      <router-link :to="'/users/' + poem.user.id" class="flex w-full items-center gap-4 p-4 bg-surface-2 hover:bg-gold/10 rounded-2xl transition-all group decoration-transparent border border-border">
        <div class="bg-white p-2 rounded-xl shadow-sm group-hover:shadow-indigo/10 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" class="text-indigo group-hover:text-gold transition-colors" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
        <div>
          <div class="text-sm font-bold text-text-main group-hover:text-gold transition-colors">{{ poem.user.name }}</div>
        </div>
      </router-link>
    </div>

    <!-- Dictionary search -->
    <div class="mb-12">
      <div class="section-title">{{ $t('Луғат ва калимаҳои душворфаҳм') }}</div>
      <div class="flex gap-2">
        <input v-model="vocabQuery" @keyup.enter="searchVocab" class="input-base flex-1" :placeholder="$t('калимаро нависед...')">
        <button @click="searchVocab" class="btn btn-gold">{{ $t('Маъно') }}</button>
      </div>
      <div v-show="showVocab" class="mt-6 rounded-2xl overflow-hidden shadow-2xl border border-border">
        <iframe :src="vocabUrl" class="w-full h-[480px] border-0 bg-white" loading="lazy"></iframe>
      </div>
    </div>

    <!-- AI meaning card -->
    <div class="mb-12 bg-gold-light border border-gold/25 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
      <div class="w-14 h-14 shrink-0 rounded-2xl bg-white border border-gold/25 text-gold flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>
      </div>
      <div class="flex-1 min-w-0">
        <h2 class="font-serif text-xl md:text-2xl font-bold text-text-main leading-snug">{{ $t('Маънои ин шеърро фаҳмидан душвор аст?') }}</h2>
        <p class="text-sm text-text-muted mt-2 leading-relaxed">{{ $t('Ҳуши сунъӣ шеърро мисраъ ба мисраъ ба забони содда шарҳ медиҳад ва андешаи асосии онро мефаҳмонад.') }}</p>
        <p class="text-xs text-text-faint mt-2">{{ $t('Маслиҳат: барои шарҳи як порча, онро дар матни шеър ҷудо кунед.') }}</p>
      </div>
      <router-link
        :to="{ path: '/ai', query: { query: normalizeBreaks(poem.content) } }"
        class="btn btn-gold px-7 py-3.5 shrink-0 w-full md:w-auto justify-center decoration-transparent"
      >
        {{ $t('Шарҳи AI гиред') }}
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      </router-link>
    </div>

    <!-- Comments -->
    <div class="mb-12">
      <div class="section-title">{{ $t('Шарҳҳо') }}</div>
      <div class="space-y-4">
        <div v-if="poem.comments?.length === 0" class="text-text-faint text-sm italic py-4">{{ $t('Ҳоло шарҳе нест.') }}</div>
        <div v-for="comment in poem.comments || []" :key="comment.id" class="bg-surface-2 p-5 rounded-2xl border border-border group transition-all hover:bg-white hover:shadow-md">
          <div class="flex items-center gap-3 mb-2">
            <PoetAvatar :src="null" size="28" />
            <router-link v-if="comment.user" :to="'/users/' + comment.user.id" class="text-sm font-bold text-text-main hover:text-gold transition-colors decoration-transparent">{{ comment.user.name }}</router-link>
            <span v-else class="text-sm font-bold text-text-main">{{ $t('Хонанда') }}</span>
          </div>
          <p class="text-[0.95rem] text-gray-700 leading-relaxed">{{ comment.text }}</p>
        </div>
      </div>

      <!-- Comment form -->
      <div class="mt-8 bg-surface p-6 rounded-2xl border border-indigo/10 shadow-sm shadow-indigo/5">
        <div class="text-[0.7rem] font-black uppercase tracking-widest text-indigo mb-4">{{ $t('Назари худро нависед') }}</div>
        <textarea v-model="newComment" class="input-base min-h-[120px]" :placeholder="$t('Фикратонро нависед...')"></textarea>
        <div class="mt-4 flex justify-end">
          <button @click="submitComment" class="btn btn-indigo px-8">{{ $t('Фиристодан') }}</button>
        </div>
      </div>
    </div>

    <!-- Poet promo block -->
    <div class="glass-card p-8 rounded-3xl flex flex-col md:flex-row items-center gap-6" v-if="poem.poet">
      <router-link :to="'/poets/' + poem.poet.id" class="decoration-transparent">
        <PoetAvatar :src="poem.poet.avatar" :alt="poem.poet.name" size="80" class="shadow-xl" />
      </router-link>
      <div class="flex-1 text-center md:text-left">
        <router-link :to="'/poets/' + poem.poet.id" class="font-serif text-2xl font-bold text-text-main mb-2 block hover:text-gold transition-colors decoration-transparent">
          {{ poem.poet.name }}
        </router-link>
        <div class="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
          <button class="btn btn-gold px-8 py-2.5">{{ $t('Обуна шудан +') }}</button>
          <router-link :to="'/poets/' + poem.poet.id" class="btn btn-outline px-6 py-2.5">{{ $t('Шеърҳои дигари') }} {{ poem.poet.name }}</router-link>
        </div>
      </div>
    </div>

    <!-- Similar Poems -->
    <div v-if="similarPoems.length > 0" class="mt-20">
      <div class="section-title mb-8 flex items-center gap-3">
        <span class="w-1.5 h-6 bg-gold rounded-full"></span>
        {{ $t('Шеърҳои монанд') }}
      </div>
      
      <div class="space-y-6">
        <div
          v-for="p in similarPoems"
          :key="p.id"
          class="bg-surface p-6 rounded-2xl border border-border shadow-sm hover:shadow-lg transition-all duration-300 hover:border-gold/30 group"
        >
          <router-link :to="'/poets/' + p.poet?.id" class="flex items-center gap-3 mb-4 decoration-transparent">
            <PoetAvatar :src="p.poet?.avatar" :alt="p.poet?.name" size="36" />
            <span class="text-sm font-bold text-text-main group-hover:text-indigo transition-colors">{{ p.poet?.name }}</span>
          </router-link>

          <router-link :to="poemPath(p)" class="block decoration-transparent">
            <p class="font-serif text-xl leading-relaxed text-gray-700 whitespace-pre-line italic">{{ formatContent(p.content) }}</p>
            
            <div v-if="p.tags" class="flex flex-wrap gap-2 mt-4">
              <span v-for="tag in p.tags.split(',').filter(t => t.trim())" :key="tag" class="text-[0.65rem] font-bold uppercase tracking-widest px-2.5 py-1 bg-surface-2 text-text-muted rounded-md border border-border/50">#{{ tag.trim() }}</span>
            </div>

            <span class="inline-block mt-4 text-[0.8rem] font-bold text-indigo group-hover:underline uppercase tracking-wider">{{ $t('Муфассал хонед →') }}</span>
          </router-link>

          <div class="mt-6 pt-5 border-t border-border flex items-center justify-between">
            <button 
              class="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all"
              :class="p._liked ? 'bg-heart text-white shadow-lg shadow-heart/20' : 'bg-surface-2 text-text-faint hover:text-heart hover:bg-heart/5'"
              @click.prevent="toggleLikeSimilar(p)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2.1C10.5 3.5 9.26 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              {{ p._likeCount }}
            </button>
            <span class="text-[0.6rem] font-black uppercase tracking-widest text-text-faint italic" v-if="p.genre">{{ p.genre }}</span>
          </div>
        </div>
      </div>
      <div ref="similarSentinel" class="h-px"></div>
      <div v-if="loadingSimilar" class="flex justify-center py-8"><span class="animate-spin h-7 w-7 border-4 border-indigo/20 border-t-indigo rounded-full"></span></div>
    </div>
  </div>
</template>

<script setup>
import { poemPath, poemIdFromParam } from '~/utils/slug'
import { t } from '../../i18n'
import { ref, computed } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { API_URL } from '../../config'
import { normalizeBreaks, poemLines, truncate, formatDate } from '../../utils/text'
import PoetAvatar from '../../components/PoetAvatar.vue'
import PoemSelectionToolbar from '../../components/PoemSelectionToolbar.vue'
import { shareLinks } from '../../utils/share'
import { useLoadMore } from '../../composables/useLoadMore'

const authStore = useAuthStore()
const route = useRoute()

// Rendered on the server so search engines receive the full poem text.
// Only the fields the page needs are kept (the API also returns the author's e-mail).
// The URL is either the legacy /poems/<id> or /poems/<slug>-<id>; both serve the same poem
// (the canonical link below points search engines at the slug version).
const poemId = poemIdFromParam(route.params.id)
if (!poemId) throw createError({ statusCode: 404, statusMessage: 'Poem not found', fatal: true })

const data = await useApiRecord(`poem-${poemId}`, `/api/poems/${poemId}`, {
  notFoundMessage: 'Poem not found',
  transform: (res) => ({
    poem: res.poem && { ...res.poem, user: res.poem.user && { id: res.poem.user.id, name: res.poem.user.name } },
    similars: res.similars || [],
  }),
})

const poem = ref(data.value?.poem || null)
const poemText = ref(null)
const hasLiked = ref(false)
const likeCount = ref(poem.value?.likes?.length || 0)
const vocabQuery = ref('')
const vocabUrl = ref('')
const showVocab = ref(false)
const newComment = ref('')

const similarPoems = ref(
  (data.value?.similars || []).map(p => ({
    ...p,
    _liked: false,
    _likeCount: p.likes?.length || 0
  }))
)

// More recommendations load as the reader reaches the end of the list.
const similarSentinel = ref(null)
const loadingSimilar = ref(false)
let moreSimilar = true
const loadMoreSimilar = async () => {
  if (!moreSimilar || !poem.value) return false
  loadingSimilar.value = true
  try {
    const res = await fetch(`${API_URL}/api/poems/${poem.value.id}/similar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exclude: similarPoems.value.map(p => p.id) }),
    })
    if (!res.ok) throw new Error('similar failed')
    const data = await res.json()
    const uid = authStore.currentUserId
    const seen = new Set(similarPoems.value.map(p => p.id))
    similarPoems.value.push(...data.items.filter(p => !seen.has(p.id)).map(p => ({
      ...p,
      _liked: (p.likes || []).some(l => l.user_id === uid),
      _likeCount: p.likes?.length || 0,
    })))
    moreSimilar = data.hasMore && data.items.length > 0
    return moreSimilar
  } finally { loadingSimilar.value = false }
}
useLoadMore(similarSentinel, loadMoreSimilar)

// Signed-in state is only known in the browser (after hydration).
onMounted(() => {
  const uid = authStore.currentUserId
  loadSavedState()
  if (!authStore.isAuthenticated) return
  hasLiked.value = (poem.value?.likes || []).some(l => l.user_id === uid)
  similarPoems.value.forEach(p => { p._liked = (p.likes || []).some(l => l.user_id === uid) })
})
watch(() => authStore.isAuthenticated, (v) => {
  if (!v) { isSaved.value = false; return }
  loadSavedState()
  const uid = authStore.currentUserId
  hasLiked.value = (poem.value?.likes || []).some(l => l.user_id === uid)
  similarPoems.value.forEach(p => { p._liked = (p.likes || []).some(l => l.user_id === uid) })
})

// ── Send (Telegram / WhatsApp) ──
const showSend = ref(false)
const poemShare = computed(() => {
  if (!poem.value) return { telegram: '#', whatsapp: '#' }
  const body = normalizeBreaks(poem.value.content).trim()
  const text = (body.length > 1500 ? body.slice(0, 1500).replace(/\s+\S*$/, '') + '…' : body) +
    (poem.value.poet?.name ? `\n— ${poem.value.poet.name}` : '')
  const origin = import.meta.client ? window.location.origin : 'https://www.mavlono.net'
  return shareLinks({ text, url: origin + poemPath(poem.value) })
})

// ── Save to the reader's private collection ──
const isSaved = ref(false)
const savingPoem = ref(false)
const authHeader = () => ({ Authorization: `Bearer ${authStore.token}` })
const loadSavedState = async () => {
  if (!authStore.isAuthenticated || !poem.value) return
  try {
    const res = await fetch(`${API_URL}/api/saved/status/${poem.value.id}`, { headers: authHeader() })
    if (res.ok) isSaved.value = (await res.json()).saved
  } catch (e) { /* keep unsaved look */ }
}
const toggleSave = async () => {
  if (!authStore.isAuthenticated) {
    alert(t('Лутфан аввал ба система ворид шавед.'))
    return
  }
  const was = isSaved.value
  isSaved.value = !was
  savingPoem.value = true
  try {
    const res = await fetch(`${API_URL}/api/saved/${poem.value.id}`, { method: was ? 'DELETE' : 'PUT', headers: authHeader() })
    if (!res.ok) throw new Error()
  } catch (e) { isSaved.value = was } finally { savingPoem.value = false }
}

const currentTags = computed(() => poem.value?.tags ? poem.value.tags.split(',').map(t => t.trim()).filter(Boolean) : [])

const formatContent = (c) => {
  if (!c) return ''
  const lines = normalizeBreaks(c).split('\n').filter(l => l.trim())
  return lines.slice(0, 4).join('\n') + (lines.length > 4 ? '\n...' : '')
}

// ── SEO: title = first line of the poem + poet; description = first four lines ──
const poetName = computed(() => poem.value?.poet?.name || '')
const firstLine = computed(() => truncate(poemLines(poem.value?.content, 1)[0] || '', 70))
const pageTitle = computed(() => [firstLine.value, poetName.value].filter(Boolean).join(' — '))
const seoDescription = computed(() => {
  const body = truncate(poemLines(poem.value?.content, 4).join(' / '), 300)
  return body || `Шеъри ${poetName.value} дар mavlono.net`
})
const poetAvatar = computed(() => {
  const a = poem.value?.poet?.avatar
  return a && a.startsWith('http') ? a : ''
})

useSeo(() => ({
  title: pageTitle.value,
  description: seoDescription.value,
  type: 'article',
  path: poem.value ? poemPath(poem.value) : undefined,
  image: poetAvatar.value,
  imageAlt: poetName.value,
  publishedTime: poem.value?.created_at,
  author: poetName.value,
  tags: currentTags.value,
  jsonLd: poem.value && {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: pageTitle.value,
    headline: firstLine.value,
    text: normalizeBreaks(poem.value.content),
    inLanguage: 'tg',
    genre: poem.value.genre || undefined,
    keywords: currentTags.value.join(', ') || undefined,
    datePublished: poem.value.created_at,
    author: poem.value.poet && {
      '@type': 'Person',
      name: poetName.value,
      url: `https://www.mavlono.net/poets/${poem.value.poet.id}`,
    },
    isPartOf: { '@type': 'WebSite', name: 'mavlono.net', url: 'https://www.mavlono.net/' },
  },
}))

const toggleLikeSimilar = async (p) => {
  if (!authStore.isAuthenticated) {
    alert(t('Лутфан аввал ба система ворид шавед.'))
    return
  }
  
  const wasLiked = p._liked
  p._liked = !p._liked
  p._likeCount += p._liked ? 1 : -1
  
  try {
    const res = await fetch(`${API_URL}/api/poems/${p.id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: authStore.currentUserId })
    })
    const data = await res.json()
    if (data.action === 'liked') p._liked = true
    else if (data.action === 'unliked') p._liked = false
    if (typeof data.newCount === 'number') p._likeCount = data.newCount
  } catch(e) {
    p._liked = wasLiked
    p._likeCount += wasLiked ? 0 : 0
  }
}


const searchVocab = () => {
  if (!vocabQuery.value.trim()) return
  vocabUrl.value = `https://vazhaju.tj/search/${encodeURIComponent(vocabQuery.value.trim())}`
  showVocab.value = true
}

const handleLike = async () => {
  // Optimistic
  const wasLiked = hasLiked.value
  hasLiked.value = !hasLiked.value
  likeCount.value += hasLiked.value ? 1 : -1

  if (!authStore.isAuthenticated) {
    alert(t('Лутфан аввал ба система ворид шавед.'))
    return
  }

  try {
    const res = await fetch(`${API_URL}/api/poems/${poem.value.id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: authStore.currentUserId })
    })
    const data = await res.json()
    if (data.action === 'liked') hasLiked.value = true
    else if (data.action === 'unliked') hasLiked.value = false

    if (typeof data.newCount === 'number') {
      likeCount.value = data.newCount
    }
  } catch(e) {
    hasLiked.value = wasLiked
    likeCount.value += wasLiked ? 0 : 0
  }
}

const submitComment = async () => {
  if (!authStore.isAuthenticated) {
    alert(t('Лутфан аввал ба система ворид шавед.'))
    return
  }
  if (!newComment.value.trim()) return
  const text = newComment.value.trim()
  poem.value.comments = poem.value.comments || []
  poem.value.comments.push({ id: Date.now(), text, user: { name: authStore.user?.name || t('Шумо') } })
  newComment.value = ''
  try {
    await fetch(`${API_URL}/api/poems/${poem.value.id}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: authStore.currentUserId, text })
    })
  } catch(e) {}
}
</script>
