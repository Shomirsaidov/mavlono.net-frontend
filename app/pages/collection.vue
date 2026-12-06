<template>
  <div>
    <div class="mb-8 pb-6 border-b border-border flex items-center justify-between gap-6">
      <div>
        <h1 class="text-2xl font-bold text-text-main">{{ $t('Маҷмӯаи ман') }}</h1>
        <p class="text-xs font-bold text-text-faint uppercase tracking-widest mt-1">{{ $t('Танҳо шумо мебинед') }} · {{ items.length }}</p>
      </div>
      <router-link to="/profile" class="btn btn-outline px-5 py-2 text-sm">{{ $t('Профил') }}</router-link>
    </div>

    <div v-if="loading" class="p-20 flex justify-center"><span class="animate-spin h-8 w-8 border-4 border-indigo/20 border-t-indigo rounded-full"></span></div>
    <div v-else-if="error" class="empty-state"><p>{{ error }}</p></div>
    <div v-else-if="!items.length" class="empty-state">
      <p>{{ $t('Маҷмӯаи шумо ҳоло холист. Дар саҳифаи шеър тугмаи «Захира»-ро пахш кунед.') }}</p>
      <router-link to="/catalog" class="btn btn-gold px-6 py-2 text-sm mt-4 inline-block">{{ $t('Ба каталог гузарам') }}</router-link>
    </div>
    <div v-else class="space-y-4">
      <div v-for="item in items" :key="item.id" class="relative bg-surface p-6 rounded-2xl border border-border shadow-sm hover:shadow-md hover:border-gold/30 transition-all">
        <router-link :to="poemPath(item.poem)" class="block decoration-transparent pr-10">
          <p class="font-serif text-lg leading-relaxed text-gray-800 italic whitespace-pre-line">{{ snippet(item.poem.content) }}</p>
          <div class="mt-3 text-[0.65rem] font-black text-text-faint uppercase tracking-widest">{{ item.poem.poet?.name || $t('Номаълум') }}</div>
        </router-link>
        <button @click="remove(item)" :title="$t('Аз маҷмӯа хориҷ кардан')" class="absolute top-4 right-4 p-2 rounded-lg text-text-faint hover:text-heart hover:bg-heart/5 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { poemPath } from '~/utils/slug'
import { useAuthStore } from '../stores/auth'
import { API_URL } from '../config'
import { normalizeBreaks } from '../utils/text'
import { t } from '../i18n'

definePageMeta({ middleware: 'user-auth' })
useSeo({ title: 'Маҷмӯаи ман', description: 'Маҷмӯаи шахсии шеърҳо.', noindex: true })

const authStore = useAuthStore()
const router = useRouter()
const items = ref([])
const loading = ref(true)
const error = ref('')

const snippet = (c) => {
  const lines = normalizeBreaks(c).split('\n').filter(l => l.trim())
  return lines.slice(0, 4).join('\n') + (lines.length > 4 ? '\n...' : '')
}

const headers = () => ({ Authorization: `Bearer ${authStore.token}` })

onMounted(async () => {
  authStore.hydrate()
  if (!authStore.isAuthenticated) return router.push('/auth')
  try {
    const res = await fetch(`${API_URL}/api/saved`, { headers: headers() })
    if (res.status === 401) { authStore.logout(); return router.push('/auth') }
    if (!res.ok) throw new Error()
    items.value = (await res.json()).items
  } catch (e) {
    error.value = t('Хатогӣ рух дод. Дубора кӯшиш кунед.')
  } finally { loading.value = false }
})

const remove = async (item) => {
  const before = items.value
  items.value = before.filter(x => x.id !== item.id)
  try {
    const res = await fetch(`${API_URL}/api/saved/${item.poem.id}`, { method: 'DELETE', headers: headers() })
    if (!res.ok) throw new Error()
  } catch (e) { items.value = before }
}
</script>
