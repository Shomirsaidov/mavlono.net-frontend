<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-serif font-bold text-text-main mb-2">{{ $t('Корбарон') }}</h2>
        <p class="text-xs font-bold text-text-faint uppercase tracking-widest">{{ $t('Идоракунии ҳисобҳо') }} · {{ total }}</p>
      </div>
      <input v-model="searchQuery" type="search" :placeholder="$t('Ном ё почта...')" class="input-base rounded-2xl w-full md:w-72" />
    </div>

    <div class="bg-white rounded-[2rem] border border-border shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="bg-gray-50/50 border-b border-border">
              <th class="px-6 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest">{{ $t('Корбар') }}</th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest hidden md:table-cell">{{ $t('Омор') }}</th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest hidden sm:table-cell">{{ $t('Сабти ном') }}</th>
              <th class="px-6 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest text-right">{{ $t('Амалҳо') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/50">
            <tr v-for="u in items" :key="u.id" class="group hover:bg-indigo-light/20 transition-all">
              <td class="px-6 py-4">
                <p class="font-bold text-text-main line-clamp-1">{{ u.name }} <span class="text-xs text-text-faint font-bold">#{{ u.id }}</span></p>
                <p class="text-xs font-bold text-text-faint">{{ u.email }}</p>
              </td>
              <td class="px-4 py-4 text-xs font-bold text-text-faint tabular-nums whitespace-nowrap hidden md:table-cell">
                {{ u.poems_count }} {{ $t('шеър') }} · {{ u.comments_count }} 💬 · {{ u.likes_count }} ♥
              </td>
              <td class="px-4 py-4 text-xs font-bold text-text-faint hidden sm:table-cell">{{ formatDate(u.created_at) }}</td>
              <td class="px-6 py-4 text-right">
                <button @click="confirmDelete(u)" :title="$t('Нест кардан')" class="p-2.5 rounded-xl bg-heart/5 text-heart hover:bg-heart hover:text-white transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="loading && !items.length" class="p-20 flex justify-center"><span class="animate-spin h-8 w-8 border-4 border-indigo/20 border-t-indigo rounded-full"></span></div>
      <div v-else-if="!items.length" class="p-20 text-center text-text-faint">{{ loadError || $t('Корбар ёфт нашуд.') }}</div>
      <AdminPagination :page="page" :pages="pages" :total="total" @change="goTo" />
    </div>

    <BaseModal v-model="isDeleteOpen" maxWidth="md">
      <template #header><h3 class="text-xl font-bold text-center text-text-main">{{ $t('Нест кардани корбар') }}</h3></template>
      <p class="text-center text-text-muted"><strong>{{ active?.name }}</strong> ({{ active?.email }})<br />{{ $t('Ҳисоб бо лайкҳо, шарҳҳо ва обунаҳояш нест карда мешавад. Шеърҳои иловакардаи ӯ мемонанд.') }}</p>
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
    const res = await adminApi('/users', { query: { page: page.value, limit: 25, q: searchQuery.value.trim() } })
    if (mine !== seq) return
    items.value = res.items; total.value = res.total; pages.value = res.pages
    if (page.value > res.pages) { page.value = res.pages; return load() }
  } catch (e) { if (mine === seq) { items.value = []; loadError.value = e.message } } finally { if (mine === seq) loading.value = false }
}
const goTo = (p) => { page.value = p; load(); window.scrollTo({ top: 0, behavior: 'smooth' }) }

let debounce
watch(searchQuery, () => { clearTimeout(debounce); debounce = setTimeout(() => { page.value = 1; load() }, 350) })

const confirmDelete = (u) => { active.value = u; isDeleteOpen.value = true }
const doDelete = async () => {
  saving.value = true
  try {
    await adminApi(`/users/${active.value.id}`, { method: 'DELETE' })
    isDeleteOpen.value = false
    toast.success(t('Корбар нест карда шуд'))
    await load()
  } catch (e) { toast.error(e.message) } finally { saving.value = false }
}

onMounted(load)
</script>
