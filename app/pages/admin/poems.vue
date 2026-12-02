<template>
  <div class="space-y-6">
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-serif font-bold text-text-main mb-2">{{ $t('Шеърҳо') }}</h2>
        <p class="text-xs font-bold text-text-faint uppercase tracking-widest">{{ $t('Идоракунии мундариҷа') }} · {{ total }}</p>
      </div>
      <button @click="openAdd" class="btn btn-indigo whitespace-nowrap self-start lg:self-auto">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
        {{ $t('Иловаи шеър') }}
      </button>
    </div>

    <!-- Filters -->
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
      <input v-model="searchQuery" type="search" :placeholder="$t('Ҷустуҷӯ дар матн, барчасп, ID...')" class="input-base rounded-2xl" />
      <select v-model="poetFilter" class="input-base rounded-2xl">
        <option value="">{{ $t('Ҳамаи муаллифон') }}</option>
        <option value="none">— {{ $t('Бе адиб') }} —</option>
        <option v-for="p in poets" :key="p.id" :value="String(p.id)">{{ p.name }}</option>
      </select>
      <select v-model="genreFilter" class="input-base rounded-2xl">
        <option value="">{{ $t('Ҳамаи жанрҳо') }}</option>
        <option v-for="g in genres" :key="g" :value="g">{{ g }}</option>
      </select>
      <select v-model="sort" class="input-base rounded-2xl">
        <option value="newest">{{ $t('Аввал навҳо') }}</option>
        <option value="oldest">{{ $t('Аввал кӯҳнаҳо') }}</option>
      </select>
    </div>

    <!-- Bulk bar -->
    <div v-if="selected.size" class="flex items-center justify-between gap-4 px-6 py-3 rounded-2xl bg-indigo text-white">
      <span class="text-sm font-bold">{{ $t('Интихоб шуд') }}: {{ selected.size }}</span>
      <div class="flex gap-3">
        <button @click="selected = new Set()" class="text-xs font-bold uppercase tracking-widest opacity-80 hover:opacity-100">{{ $t('Бекор кардан') }}</button>
        <button @click="bulkDeleteOpen = true" class="px-4 py-1.5 rounded-full bg-heart text-xs font-black uppercase tracking-widest">{{ $t('Нест кардан') }}</button>
      </div>
    </div>

    <div class="bg-white rounded-[2rem] border border-border shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="bg-gray-50/50 border-b border-border">
              <th class="pl-6 py-5 w-10"><input type="checkbox" :checked="allSelected" @change="toggleAll" :aria-label="$t('Интихоби ҳама')" /></th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest">ID</th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest">{{ $t('Мундариҷа') }}</th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest">{{ $t('Муаллиф') }}</th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest hidden xl:table-cell">{{ $t('Омор') }}</th>
              <th class="px-6 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest text-right">{{ $t('Амалҳо') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/50">
            <tr v-for="poem in items" :key="poem.id" class="group hover:bg-indigo-light/20 transition-all" :class="{ 'bg-indigo-light/30': selected.has(poem.id) }">
              <td class="pl-6 py-4"><input type="checkbox" :checked="selected.has(poem.id)" @change="toggle(poem.id)" /></td>
              <td class="px-4 py-4 text-xs font-bold text-text-faint">#{{ poem.id }}</td>
              <td class="px-4 py-4 max-w-md">
                <p class="font-serif text-lg text-text-main line-clamp-1 italic">{{ firstLine(poem.content) }}</p>
                <div class="flex flex-wrap gap-2 mt-1">
                  <span v-if="poem.genre" class="text-[0.6rem] font-black uppercase text-gold tracking-tighter">{{ poem.genre }}</span>
                  <span v-if="poem.tags" class="text-[0.6rem] font-bold text-text-faint uppercase tracking-tighter">{{ poem.tags }}</span>
                </div>
              </td>
              <td class="px-4 py-4 text-sm font-bold text-text-main">
                {{ poem.poet?.name || $t('Номаълум') }}
                <p v-if="poem.user" class="text-[0.65rem] font-bold text-text-faint">{{ $t('Иловакунанда') }}: {{ poem.user.name }}</p>
              </td>
              <td class="px-4 py-4 text-xs font-bold text-text-faint tabular-nums whitespace-nowrap hidden xl:table-cell">
                ♥ {{ poem.likes_count }} · 👁 {{ poem.views_count }} · 💬 {{ poem.comments_count }}
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <a :href="'/poems/' + poem.id" target="_blank" :title="$t('Кушодан')" class="p-2.5 rounded-xl bg-indigo-light text-indigo hover:bg-indigo hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
                  </a>
                  <button @click="openEdit(poem)" :title="$t('Таҳрир')" class="p-2.5 rounded-xl bg-gold-light text-gold-dark hover:bg-gold hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                  </button>
                  <button @click="confirmDelete(poem)" :title="$t('Нест кардан')" class="p-2.5 rounded-xl bg-heart/5 text-heart hover:bg-heart hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="loading && !items.length" class="p-20 flex justify-center">
        <span class="animate-spin h-8 w-8 border-4 border-indigo/20 border-t-indigo rounded-full"></span>
      </div>
      <div v-else-if="!items.length" class="p-20 text-center text-text-faint">{{ loadError || $t('Шеър ёфт нашуд.') }}</div>
      <AdminPagination :page="page" :pages="pages" :total="total" @change="goTo" />
    </div>

    <!-- Add / Edit -->
    <BaseModal v-model="isFormOpen" maxWidth="3xl">
      <template #header>
        <h3 class="text-xl font-serif font-bold text-text-main">{{ isEdit ? $t('Таҳрири шеър') + ' #' + activeId : $t('Иловаи шеър') }}</h3>
      </template>
      <form @submit.prevent="save" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="lbl">{{ $t('Муаллиф') }}</label>
            <select v-model="form.poet_id" class="input-base">
              <option value="">— {{ $t('Бе адиб') }} —</option>
              <option v-for="p in poets" :key="p.id" :value="String(p.id)">{{ p.name }}</option>
            </select>
          </div>
          <div>
            <label class="lbl">{{ $t('Жанр') }}</label>
            <input v-model="form.genre" list="genre-list" type="text" class="input-base" :placeholder="$t('Масалан: Ғазал')" />
            <datalist id="genre-list"><option v-for="g in genres" :key="g" :value="g" /></datalist>
          </div>
          <div>
            <label class="lbl">{{ $t('Барчаспҳо') }}</label>
            <input v-model="form.tags" type="text" class="input-base" :placeholder="$t('ишқ, ватан, ...')" />
          </div>
        </div>
        <div>
          <label class="lbl">{{ $t('Матни шеър') }}</label>
          <textarea v-model="form.content" rows="12" class="input-base font-serif text-xl p-6 leading-relaxed" required></textarea>
          <p class="text-[0.65rem] font-bold text-text-faint mt-2">{{ lineCount }} {{ $t('сатр') }}</p>
        </div>
        <p v-if="formError" class="text-xs font-bold text-heart">{{ formError }}</p>
      </form>
      <template #footer>
        <button @click="isFormOpen = false" class="btn btn-outline">{{ $t('Бекор кардан') }}</button>
        <button @click="save" :disabled="saving" class="btn btn-indigo disabled:opacity-50">
          <span v-if="saving" class="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full"></span>
          {{ saving ? $t('Ҳифз...') : $t('Ҳифз кардан') }}
        </button>
      </template>
    </BaseModal>

    <!-- Delete one -->
    <BaseModal v-model="isDeleteOpen" maxWidth="md">
      <template #header><h3 class="text-xl font-bold text-center text-text-main">{{ $t('Нест кардани шеър') }}</h3></template>
      <p class="text-center text-text-muted">{{ $t('Оё шумо мутмаин ҳастед, ки мехоҳед ин шеърро нест кунед? Ин амалро баргардонда намешавад.') }}</p>
      <p v-if="activePoem" class="mt-4 text-center font-serif italic text-text-main line-clamp-2">{{ firstLine(activePoem.content) }}</p>
      <template #footer>
        <button @click="isDeleteOpen = false" class="btn btn-outline flex-1">{{ $t('Бекор кардан') }}</button>
        <button @click="doDelete" :disabled="saving" class="btn bg-heart text-white hover:bg-red-700 flex-1">{{ saving ? $t('Нест карда истодааст...') : $t('Ҳа, нест кун') }}</button>
      </template>
    </BaseModal>

    <!-- Bulk delete -->
    <BaseModal v-model="bulkDeleteOpen" maxWidth="md">
      <template #header><h3 class="text-xl font-bold text-center text-text-main">{{ $t('Нест кардани шеърҳо') }}: {{ selected.size }}</h3></template>
      <p class="text-center text-text-muted">{{ $t('Шеърҳои интихобшуда бо лайк ва шарҳҳояшон нест карда мешаванд. Ин амалро баргардонда намешавад.') }}</p>
      <template #footer>
        <button @click="bulkDeleteOpen = false" class="btn btn-outline flex-1">{{ $t('Бекор кардан') }}</button>
        <button @click="doBulkDelete" :disabled="saving" class="btn bg-heart text-white hover:bg-red-700 flex-1">{{ saving ? $t('Нест карда истодааст...') : $t('Ҳа, нест кун') }}</button>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
import { ref, computed, watch, onMounted } from 'vue'
import BaseModal from '../../components/BaseModal.vue'
import AdminPagination from '../../components/admin/AdminPagination.vue'
import { adminApi, useAdminToast } from '../../composables/useAdminApi'
import { normalizeBreaks, poemLines } from '../../utils/text'
import { t } from '../../i18n'

const route = useRoute()
const toast = useAdminToast()

const items = ref([])
const total = ref(0)
const page = ref(1)
const pages = ref(1)
const loading = ref(true)
const loadError = ref('')
const saving = ref(false)

const poets = ref([])
const genres = ref([])
const searchQuery = ref('')
const poetFilter = ref('')
const genreFilter = ref('')
const sort = ref('newest')

const selected = ref(new Set())
const isFormOpen = ref(false)
const isDeleteOpen = ref(false)
const bulkDeleteOpen = ref(false)
const isEdit = ref(false)
const activeId = ref(null)
const activePoem = ref(null)
const formError = ref('')
const form = ref({ content: '', genre: '', tags: '', poet_id: '' })

const firstLine = (c) => poemLines(c, 1)[0] || ''
const lineCount = computed(() => poemLines(form.value.content, Infinity).length)
const allSelected = computed(() => items.value.length > 0 && items.value.every((p) => selected.value.has(p.id)))

let requestSeq = 0
const load = async () => {
  const seq = ++requestSeq
  loading.value = true
  loadError.value = ''
  try {
    const res = await adminApi('/poems', {
      query: { page: page.value, limit: 20, q: searchQuery.value.trim(), poet_id: poetFilter.value, genre: genreFilter.value, sort: sort.value },
    })
    if (seq !== requestSeq) return // a newer request superseded this one
    items.value = res.items
    total.value = res.total
    pages.value = res.pages
    if (page.value > res.pages) { page.value = res.pages; return load() }
  } catch (e) {
    if (seq === requestSeq) { items.value = []; loadError.value = e.message }
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

const goTo = (p) => { page.value = p; selected.value = new Set(); load(); window.scrollTo({ top: 0, behavior: 'smooth' }) }

let debounce
watch(searchQuery, () => { clearTimeout(debounce); debounce = setTimeout(() => { page.value = 1; selected.value = new Set(); load() }, 350) })
watch([poetFilter, genreFilter, sort], () => { page.value = 1; selected.value = new Set(); load() })

const toggle = (id) => { const s = new Set(selected.value); s.has(id) ? s.delete(id) : s.add(id); selected.value = s }
const toggleAll = () => { selected.value = allSelected.value ? new Set() : new Set(items.value.map((p) => p.id)) }

const openAdd = () => {
  isEdit.value = false
  activeId.value = null
  formError.value = ''
  form.value = { content: '', genre: '', tags: '', poet_id: poetFilter.value && poetFilter.value !== 'none' ? poetFilter.value : '' }
  isFormOpen.value = true
}

const openEdit = (poem) => {
  isEdit.value = true
  activeId.value = poem.id
  formError.value = ''
  form.value = { content: normalizeBreaks(poem.content), genre: poem.genre || '', tags: poem.tags || '', poet_id: poem.poet_id ? String(poem.poet_id) : '' }
  isFormOpen.value = true
}

const save = async () => {
  formError.value = ''
  if (!form.value.content.trim()) { formError.value = t('Матни шеър холӣ аст'); return }
  saving.value = true
  try {
    const body = { ...form.value, poet_id: form.value.poet_id || null }
    await adminApi(isEdit.value ? `/poems/${activeId.value}` : '/poems', { method: isEdit.value ? 'PATCH' : 'POST', body })
    isFormOpen.value = false
    toast.success(isEdit.value ? t('Шеър навсозӣ шуд') : t('Шеър илова шуд'))
    if (!isEdit.value) { page.value = 1; sort.value = 'newest' }
    await Promise.all([load(), loadMeta()])
  } catch (e) {
    formError.value = e.message
  } finally {
    saving.value = false
  }
}

const confirmDelete = (poem) => { activePoem.value = poem; isDeleteOpen.value = true }

const doDelete = async () => {
  saving.value = true
  try {
    await adminApi(`/poems/${activePoem.value.id}`, { method: 'DELETE' })
    isDeleteOpen.value = false
    toast.success(t('Шеър нест карда шуд'))
    await load()
  } catch (e) { toast.error(e.message) } finally { saving.value = false }
}

const doBulkDelete = async () => {
  saving.value = true
  try {
    const res = await adminApi('/poems/bulk-delete', { method: 'POST', body: { ids: [...selected.value] } })
    bulkDeleteOpen.value = false
    selected.value = new Set()
    toast.success(`${t('Нест карда шуд')}: ${res.deleted}`)
    await load()
  } catch (e) { toast.error(e.message) } finally { saving.value = false }
}

const loadMeta = async () => {
  try {
    const [p, g] = await Promise.all([adminApi('/poets'), adminApi('/genres')])
    poets.value = p
    genres.value = g
  } catch (e) { /* filters just stay empty */ }
}

onMounted(async () => {
  if (route.query.poet_id) poetFilter.value = String(route.query.poet_id)
  await Promise.all([load(), loadMeta()])
  if (route.query.new) openAdd()
})
</script>

<style scoped>
.lbl { display: block; margin: 0 0 0.6rem 0.25rem; font-size: 0.65rem; font-weight: 900; letter-spacing: 0.1em; text-transform: uppercase; color: var(--color-indigo); }
</style>
