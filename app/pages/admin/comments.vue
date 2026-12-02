<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-serif font-bold text-text-main mb-2">{{ $t('Шарҳҳо') }}</h2>
        <p class="text-xs font-bold text-text-faint uppercase tracking-widest">{{ $t('Назорати шарҳҳо') }} · {{ total }}</p>
      </div>
      <input v-model="searchQuery" type="search" :placeholder="$t('Ҷустуҷӯ дар матни шарҳ...')" class="input-base rounded-2xl w-full md:w-72" />
    </div>

    <div class="bg-white rounded-[2rem] border border-border shadow-sm overflow-hidden">
      <ul class="divide-y divide-border/50">
        <li v-for="c in items" :key="c.id" class="group flex items-start gap-4 px-6 py-5 hover:bg-indigo-light/20 transition-all">
          <div class="flex-1 min-w-0">
            <p class="text-text-main whitespace-pre-wrap break-words">{{ c.text }}</p>
            <p class="text-[0.65rem] font-bold text-text-faint uppercase tracking-wider mt-2">
              {{ c.user?.name || '—' }} · {{ formatDate(c.created_at) }} ·
              <a :href="'/poems/' + c.poem_id" target="_blank" class="text-indigo hover:underline">{{ $t('Шеър') }} #{{ c.poem_id }}</a>
            </p>
          </div>
          <button @click="confirmDelete(c)" :title="$t('Нест кардан')" class="p-2.5 rounded-xl bg-heart/5 text-heart hover:bg-heart hover:text-white transition-all shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
          </button>
        </li>
      </ul>
      <div v-if="loading && !items.length" class="p-20 flex justify-center"><span class="animate-spin h-8 w-8 border-4 border-indigo/20 border-t-indigo rounded-full"></span></div>
      <div v-else-if="!items.length" class="p-20 text-center text-text-faint">{{ loadError || $t('Шарҳ ёфт нашуд.') }}</div>
      <AdminPagination :page="page" :pages="pages" :total="total" @change="goTo" />
    </div>

    <BaseModal v-model="isDeleteOpen" maxWidth="md">
      <template #header><h3 class="text-xl font-bold text-center text-text-main">{{ $t('Нест кардани шарҳ') }}</h3></template>
      <p class="text-center text-text-muted italic line-clamp-4">{{ active?.text }}</p>
      <template #footer>
        <button @click="isDeleteOpen = false" class="btn btn-outline flex-1">{{ $t('Бекор кардан') }}</button>
        <button @click="doDelete" :disabled="saving" class="btn bg-heart text-white hover:bg-red-700 flex-1">{{ saving ? $t('Нест карда истодааст...') : $t('Ҳа, нест кун') }}</button>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
import { ref, watch, onMounted } from 'vue'
import BaseModal from '../../components/BaseModal.vue'
import AdminPagination from '../../components/admin/AdminPagination.vue'
import { adminApi, useAdminToast } from '../../composables/useAdminApi'
import { formatDate } from '../../utils/text'
import { t } from '../../i18n'

const toast = useAdminToast()
const items = ref([])
const total = ref(0)
const page = ref(1)
const pages = ref(1)
const loading = ref(true)
const loadError = ref('')
const saving = ref(false)
const searchQuery = ref('')
const isDeleteOpen = ref(false)
const active = ref(null)

let seq = 0
const load = async () => {
  const mine = ++seq
  loading.value = true
  loadError.value = ''
  try {
    const res = await adminApi('/comments', { query: { page: page.value, limit: 25, q: searchQuery.value.trim() } })
    if (mine !== seq) return
    items.value = res.items; total.value = res.total; pages.value = res.pages
    if (page.value > res.pages) { page.value = res.pages; return load() }
  } catch (e) { if (mine === seq) { items.value = []; loadError.value = e.message } } finally { if (mine === seq) loading.value = false }
}
const goTo = (p) => { page.value = p; load(); window.scrollTo({ top: 0, behavior: 'smooth' }) }

let debounce
watch(searchQuery, () => { clearTimeout(debounce); debounce = setTimeout(() => { page.value = 1; load() }, 350) })

const confirmDelete = (c) => { active.value = c; isDeleteOpen.value = true }
const doDelete = async () => {
  saving.value = true
  try {
    await adminApi(`/comments/${active.value.id}`, { method: 'DELETE' })
    isDeleteOpen.value = false
    toast.success(t('Шарҳ нест карда шуд'))
    await load()
  } catch (e) { toast.error(e.message) } finally { saving.value = false }
}

onMounted(load)
</script>
