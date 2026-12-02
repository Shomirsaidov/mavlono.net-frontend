<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-serif font-bold text-text-main mb-2">{{ $t('Адибон') }}</h2>
        <p class="text-xs font-bold text-text-faint uppercase tracking-widest">{{ $t('Идоракунии профилҳои адибон') }} · {{ poets.length }}</p>
      </div>
      <div class="flex items-center gap-3">
        <input v-model="searchQuery" type="search" :placeholder="$t('Ҷустуҷӯ...')" class="input-base rounded-2xl w-full md:w-64" />
        <button @click="openAdd" class="btn btn-indigo whitespace-nowrap">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          {{ $t('Иловаи адиб') }}
        </button>
      </div>
    </div>

    <div class="bg-white rounded-[2rem] border border-border shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="bg-gray-50/50 border-b border-border">
              <th class="px-6 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest">{{ $t('Акс') }}</th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest">{{ $t('Адиб') }}</th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest hidden md:table-cell">{{ $t('Категория') }}</th>
              <th class="px-4 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest">{{ $t('Шеърҳо') }}</th>
              <th class="px-6 py-5 text-[0.65rem] font-black text-indigo uppercase tracking-widest text-right">{{ $t('Амалҳо') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/50">
            <tr v-for="poet in filteredPoets" :key="poet.id" class="group hover:bg-indigo-light/20 transition-all">
              <td class="px-6 py-4"><PoetAvatar :src="poet.avatar" :alt="poet.name" size="48" /></td>
              <td class="px-4 py-4">
                <p class="font-serif text-lg font-bold text-text-main line-clamp-1">{{ poet.name }}</p>
                <div v-if="poet.lifetime" class="text-[0.65rem] font-black text-text-faint tracking-widest uppercase mt-0.5">{{ poet.lifetime }}</div>
              </td>
              <td class="px-4 py-4 hidden md:table-cell">
                <span v-if="poet.category" class="px-3 py-1 bg-surface-2 text-indigo text-[0.6rem] font-black uppercase tracking-widest rounded-md">{{ poet.category }}</span>
              </td>
              <td class="px-4 py-4">
                <router-link :to="'/admin/poems?poet_id=' + poet.id" class="text-sm font-black text-indigo hover:underline tabular-nums">{{ poet.poems_count }}</router-link>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <a :href="'/poets/' + poet.id" target="_blank" :title="$t('Кушодан')" class="p-2.5 rounded-xl bg-indigo-light text-indigo hover:bg-indigo hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
                  </a>
                  <button @click="openEdit(poet)" :title="$t('Таҳрир')" class="p-2.5 rounded-xl bg-gold-light text-gold-dark hover:bg-gold hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                  </button>
                  <button @click="confirmDelete(poet)" :title="$t('Нест кардан')" class="p-2.5 rounded-xl bg-heart/5 text-heart hover:bg-heart hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="loading" class="p-20 flex justify-center"><span class="animate-spin h-8 w-8 border-4 border-indigo/20 border-t-indigo rounded-full"></span></div>
      <div v-else-if="!filteredPoets.length" class="p-20 text-center text-text-faint">{{ loadError || $t('Адиб ёфт нашуд.') }}</div>
    </div>

    <!-- Add / Edit -->
    <BaseModal v-model="isFormOpen" maxWidth="4xl">
      <template #header>
        <h3 class="text-xl font-serif font-bold text-text-main">{{ isEdit ? $t('Таҳрири адиб') : $t('Иловаи адиб') }}</h3>
      </template>
      <form @submit.prevent="save" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
          <!-- Photo -->
          <div>
            <label class="lbl">{{ $t('Акс') }}</label>
            <div
              class="relative border-2 border-dashed rounded-2xl p-4 text-center transition-all cursor-pointer min-h-[200px] flex flex-col items-center justify-center gap-3"
              :class="isDragging ? 'border-gold bg-gold-light/30' : 'border-border hover:border-gold'"
              @click="fileInput.click()"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="onDrop"
            >
              <input ref="fileInput" type="file" class="hidden" accept="image/*" @change="onFile" />
              <img v-if="form.avatar && form.avatar.startsWith('http') || form.avatar?.startsWith('data:')" :src="form.avatar" alt="" class="w-28 h-28 rounded-full object-cover border-4 border-white shadow-xl" />
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-text-faint"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
              <p class="text-xs font-bold text-text-muted">{{ form.avatar ? $t('Иваз кардан') : $t('Аксро кашола кунед ё интихоб намоед') }}</p>
              <span v-if="processing" class="animate-spin h-4 w-4 border-2 border-indigo/20 border-t-indigo rounded-full"></span>
            </div>
            <button v-if="form.avatar" type="button" @click="form.avatar = ''" class="mt-3 w-full text-[0.65rem] font-black text-heart uppercase tracking-widest hover:underline">{{ $t('Тоза кардан') }}</button>
          </div>

          <div class="space-y-5">
            <div>
              <label class="lbl">{{ $t('Ному насаб') }}</label>
              <input v-model="form.name" type="text" :placeholder="$t('Масалан: Ҷалолуддини Румӣ')" class="input-base" required />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label class="lbl">{{ $t('Жанр / Категория') }}</label>
                <input v-model="form.category" list="category-list" type="text" :placeholder="$t('Масалан: Классик')" class="input-base" />
                <datalist id="category-list"><option v-for="c in categories" :key="c" :value="c" /></datalist>
              </div>
              <div>
                <label class="lbl">{{ $t('Давраи ҳаёт') }}</label>
                <input v-model="form.lifetime" type="text" :placeholder="$t('Масалан: 1207 - 1273')" class="input-base" />
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-3">
            <label class="lbl !mb-0">{{ $t('Тарҷумаи ҳол') }}</label>
            <div class="flex bg-surface-2 rounded-lg p-1">
              <button type="button" @click="editorMode = 'write'" class="px-4 py-1.5 text-[0.65rem] font-black uppercase tracking-widest rounded-md transition-all" :class="editorMode === 'write' ? 'bg-white text-indigo shadow-sm' : 'text-text-faint'">{{ $t('Навиштан') }}</button>
              <button type="button" @click="editorMode = 'preview'" class="px-4 py-1.5 text-[0.65rem] font-black uppercase tracking-widest rounded-md transition-all" :class="editorMode === 'preview' ? 'bg-white text-indigo shadow-sm' : 'text-text-faint'">{{ $t('Пешнамоиш') }}</button>
            </div>
          </div>
          <textarea v-if="editorMode === 'write'" v-model="form.bio" rows="7" class="input-base font-serif text-lg p-4 leading-[1.8]"></textarea>
          <div v-else class="p-6 bg-gray-50/50 rounded-2xl border border-dashed border-border min-h-[160px] font-serif text-lg leading-[2] text-gray-800" v-html="parsedBio"></div>
        </div>
        <p v-if="formError" class="text-xs font-bold text-heart">{{ formError }}</p>
      </form>
      <template #footer>
        <button @click="isFormOpen = false" class="btn btn-outline">{{ $t('Бекор кардан') }}</button>
        <button @click="save" :disabled="saving || processing" class="btn btn-indigo disabled:opacity-50">
          <span v-if="saving" class="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full"></span>
          {{ saving ? $t('Ҳифз...') : $t('Ҳифз кардан') }}
        </button>
      </template>
    </BaseModal>

    <!-- Delete -->
    <BaseModal v-model="isDeleteOpen" maxWidth="md">
      <template #header><h3 class="text-xl font-bold text-center text-text-main">{{ $t('Нест кардани адиб') }}</h3></template>
      <p class="text-center text-text-muted">{{ $t('Оё шумо мутмаин ҳастед, ки мехоҳед маълумоти') }} <strong>{{ activePoet?.name }}</strong>{{ $t('-ро нест кунед? Ин амалро баргардонда намешавад.') }}</p>
      <div v-if="activePoet?.poems_count" class="mt-5 p-4 rounded-2xl bg-gold-light/50 border border-gold/30 space-y-3 text-sm">
        <p class="font-bold text-text-main">{{ $t('Ин адиб шеър дорад') }}: {{ activePoet.poems_count }}</p>
        <label class="flex items-start gap-3 cursor-pointer"><input type="radio" value="detach" v-model="poemMode" class="mt-1" /><span>{{ $t('Шеърҳоро нигоҳ дор (бе адиб)') }}</span></label>
        <label class="flex items-start gap-3 cursor-pointer"><input type="radio" value="delete" v-model="poemMode" class="mt-1" /><span class="text-heart font-bold">{{ $t('Шеърҳоро низ нест кун') }}</span></label>
      </div>
      <template #footer>
        <button @click="isDeleteOpen = false" class="btn btn-outline flex-1">{{ $t('Бекор кардан') }}</button>
        <button @click="doDelete" :disabled="saving" class="btn bg-heart text-white hover:bg-red-700 flex-1">{{ saving ? $t('Нест карда истодааст...') : $t('Ҳа, нест кун') }}</button>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
import { ref, computed, onMounted } from 'vue'
import BaseModal from '../../components/BaseModal.vue'
import PoetAvatar from '../../components/PoetAvatar.vue'
import { adminApi, useAdminToast } from '../../composables/useAdminApi'
import { fileToResizedDataUrl } from '../../utils/image'
import { normalizeBreaks, escapeHtml } from '../../utils/text'
import { t } from '../../i18n'

const route = useRoute()
const toast = useAdminToast()

const poets = ref([])
const loading = ref(true)
const loadError = ref('')
const saving = ref(false)
const processing = ref(false)
const searchQuery = ref('')

const isFormOpen = ref(false)
const isDeleteOpen = ref(false)
const isEdit = ref(false)
const activePoet = ref(null)
const poemMode = ref('detach')
const isDragging = ref(false)
const editorMode = ref('write')
const formError = ref('')
const fileInput = ref(null)
const form = ref({ name: '', category: '', avatar: '', lifetime: '', bio: '' })

const categories = computed(() => [...new Set(poets.value.map((p) => p.category).filter(Boolean))].sort())
const filteredPoets = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return poets.value
  return poets.value.filter((p) => p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q))
})
const parsedBio = computed(() => {
  if (!form.value.bio) return `<span class="text-text-faint">${escapeHtml(t('Матне барои пешнамоиш нест...'))}</span>`
  return escapeHtml(normalizeBreaks(form.value.bio)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>')
})

const load = async () => {
  loading.value = true
  loadError.value = ''
  try { poets.value = await adminApi('/poets') } catch (e) { loadError.value = e.message } finally { loading.value = false }
}

const openAdd = () => {
  isEdit.value = false
  activePoet.value = null
  formError.value = ''
  editorMode.value = 'write'
  form.value = { name: '', category: '', avatar: '', lifetime: '', bio: '' }
  isFormOpen.value = true
}

const openEdit = (poet) => {
  isEdit.value = true
  activePoet.value = poet
  formError.value = ''
  editorMode.value = 'write'
  form.value = { name: poet.name, category: poet.category || '', avatar: poet.avatar || '', lifetime: poet.lifetime || '', bio: normalizeBreaks(poet.bio) }
  isFormOpen.value = true
}

const handleImage = async (file) => {
  if (!file) return
  processing.value = true
  formError.value = ''
  try { form.value.avatar = await fileToResizedDataUrl(file) } catch (e) { formError.value = e.message } finally { processing.value = false }
}
const onFile = (e) => { handleImage(e.target.files[0]); e.target.value = '' }
const onDrop = (e) => { isDragging.value = false; handleImage(e.dataTransfer.files[0]) }

const save = async () => {
  formError.value = ''
  if (!form.value.name.trim()) { formError.value = t('Ном ҳатмист'); return }
  saving.value = true
  try {
    const body = { ...form.value }
    // keep the existing photo untouched unless it was replaced or cleared
    if (isEdit.value && body.avatar === (activePoet.value.avatar || '')) delete body.avatar
    await adminApi(isEdit.value ? `/poets/${activePoet.value.id}` : '/poets', { method: isEdit.value ? 'PATCH' : 'POST', body })
    isFormOpen.value = false
    toast.success(isEdit.value ? t('Адиб навсозӣ шуд') : t('Адиб илова шуд'))
    await load()
  } catch (e) { formError.value = e.message } finally { saving.value = false }
}

const confirmDelete = (poet) => { activePoet.value = poet; poemMode.value = 'detach'; isDeleteOpen.value = true }

const doDelete = async () => {
  saving.value = true
  try {
    const mode = activePoet.value.poems_count ? poemMode.value : undefined
    await adminApi(`/poets/${activePoet.value.id}`, { method: 'DELETE', query: { poems: mode } })
    isDeleteOpen.value = false
    toast.success(t('Адиб нест карда шуд'))
    await load()
  } catch (e) { toast.error(e.message) } finally { saving.value = false }
}

onMounted(async () => {
  await load()
  if (route.query.new) openAdd()
})
</script>

<style scoped>
.lbl { display: block; margin: 0 0 0.6rem 0.25rem; font-size: 0.65rem; font-weight: 900; letter-spacing: 0.1em; text-transform: uppercase; color: var(--color-indigo); }
</style>
