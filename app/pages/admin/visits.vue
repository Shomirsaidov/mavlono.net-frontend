<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-serif font-bold text-text-main mb-2">{{ $t('Ташрифҳо') }}</h2>
        <p class="text-xs font-bold text-text-faint uppercase tracking-widest">{{ total }}</p>
      </div>
      <div class="flex gap-2">
        <input v-model="searchQuery" type="search" placeholder="IP, city, path, ID..." class="input-base rounded-2xl w-full md:w-72" />
        <button @click="load" :disabled="loading" class="btn btn-outline">↻</button>
      </div>
    </div>

    <div class="bg-white rounded-[2rem] border border-border shadow-sm overflow-hidden">
      <ul class="divide-y divide-border/50">
        <li v-for="v in items" :key="v.id" class="px-6 py-5 space-y-1">
          <p class="font-bold text-text-main">
            {{ [v.city, v.region, v.country].filter(Boolean).join(', ') || '—' }}
            <span class="font-normal text-text-muted">· {{ device(v.user_agent) }}</span>
          </p>
          <p class="text-sm text-indigo break-all">{{ v.path }}</p>
          <p class="text-xs text-text-muted break-all">
            {{ new Date(v.created_at).toLocaleString() }} · IP {{ v.ip }} · {{ v.isp || '—' }} · ID {{ v.visitor_id || '—' }}
          </p>
          <p class="text-xs text-text-faint break-all">
            {{ v.timezone }} · {{ v.language }} · {{ v.screen }} · {{ v.referrer || 'direct' }}
          </p>
          <p class="text-[0.65rem] text-text-faint break-all">{{ v.user_agent }}</p>
        </li>
      </ul>
      <div v-if="loading && !items.length" class="p-20 flex justify-center"><span class="animate-spin h-8 w-8 border-4 border-indigo/20 border-t-indigo rounded-full"></span></div>
      <div v-else-if="!items.length" class="p-20 text-center text-text-faint">{{ loadError || '—' }}</div>
      <AdminPagination :page="page" :pages="pages" :total="total" @change="goTo" />
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
import { ref, watch, onMounted } from 'vue'
import AdminPagination from '../../components/admin/AdminPagination.vue'
import { adminApi } from '../../composables/useAdminApi'

const items = ref([])
const total = ref(0)
const page = ref(1)
const pages = ref(1)
const loading = ref(true)
const loadError = ref('')
const searchQuery = ref('')

const device = (ua = '') => {
  const find = (list) => list.find(([re]) => re.test(ua || ''))?.[1] || '?'
  const os = find([[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X/, 'Mac'], [/Linux/, 'Linux']])
  const browser = find([[/Instagram/, 'Instagram'], [/Edg/, 'Edge'], [/OPR/, 'Opera'], [/YaBrowser/, 'Yandex'], [/SamsungBrowser/, 'Samsung'], [/CriOS|Chrome/, 'Chrome'], [/FxiOS|Firefox/, 'Firefox'], [/Safari/, 'Safari']])
  return `${os} · ${browser}`
}

let seq = 0
const load = async () => {
  const mine = ++seq
  loading.value = true
  loadError.value = ''
  try {
    const res = await adminApi('/visits', { query: { page: page.value, q: searchQuery.value.trim() } })
    if (mine !== seq) return
    items.value = res.items; total.value = res.total; pages.value = res.pages
  } catch (e) { if (mine === seq) { items.value = []; loadError.value = e.message } } finally { if (mine === seq) loading.value = false }
}
const goTo = (p) => { page.value = p; load(); window.scrollTo({ top: 0, behavior: 'smooth' }) }

let debounce
watch(searchQuery, () => { clearTimeout(debounce); debounce = setTimeout(() => { page.value = 1; load() }, 350) })

onMounted(load)
</script>
