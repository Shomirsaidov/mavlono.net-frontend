<template>
  <div class="space-y-8">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-serif font-bold text-text-main mb-2">{{ $t('Назорат') }}</h2>
        <p class="text-xs font-bold text-text-faint uppercase tracking-widest">{{ $t('Ҳолати умумии сомона') }}</p>
      </div>
      <div class="flex gap-3">
        <router-link to="/admin/poems?new=1" class="btn btn-indigo">+ {{ $t('Иловаи шеър') }}</router-link>
        <router-link to="/admin/poets?new=1" class="btn btn-outline">+ {{ $t('Иловаи адиб') }}</router-link>
      </div>
    </div>

    <div v-if="loading" class="p-20 flex justify-center">
      <span class="animate-spin h-8 w-8 border-4 border-indigo/20 border-t-indigo rounded-full"></span>
    </div>
    <p v-else-if="error" class="p-6 rounded-2xl bg-heart/5 text-heart font-bold text-sm">{{ error }}</p>

    <template v-else>
      <!-- Totals -->
      <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <router-link v-for="c in cards" :key="c.label" :to="c.to || '/admin'" class="bg-white rounded-3xl border border-border p-5 shadow-sm hover:shadow-md hover:border-indigo/30 transition-all">
          <p class="text-[0.65rem] font-black text-text-faint uppercase tracking-widest mb-2">{{ $t(c.label) }}</p>
          <p class="text-3xl font-serif font-bold text-indigo tabular-nums">{{ c.value.toLocaleString('en-US') }}</p>
        </router-link>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <!-- Views chart -->
        <section class="xl:col-span-2 bg-white rounded-[2rem] border border-border p-6 shadow-sm">
          <div class="flex items-baseline justify-between mb-6">
            <h3 class="font-serif text-xl font-bold text-text-main">{{ $t('Бозбинӣ дар 14 рӯзи охир') }}</h3>
            <span class="text-xs font-bold text-text-faint tabular-nums">{{ weekTotal.toLocaleString('en-US') }}</span>
          </div>
          <div class="flex items-end gap-1.5 h-44" role="img" :aria-label="$t('Бозбинӣ дар 14 рӯзи охир')">
            <div v-for="d in data.viewsByDay" :key="d.date" class="flex-1 flex flex-col items-center justify-end h-full group">
              <span class="text-[0.6rem] font-bold text-text-faint mb-1 opacity-0 group-hover:opacity-100 tabular-nums">{{ d.views }}</span>
              <div class="w-full rounded-t-lg bg-indigo/80 group-hover:bg-gold transition-colors" :style="{ height: barHeight(d.views) }" :title="d.date + ': ' + d.views"></div>
            </div>
          </div>
          <div class="flex gap-1.5 mt-2">
            <span v-for="d in data.viewsByDay" :key="d.date" class="flex-1 text-center text-[0.55rem] font-bold text-text-faint">{{ d.date.slice(8) }}</span>
          </div>
        </section>

        <!-- Top poets -->
        <section class="bg-white rounded-[2rem] border border-border p-6 shadow-sm">
          <h3 class="font-serif text-xl font-bold text-text-main mb-5">{{ $t('Адибони пурмаҳсул') }}</h3>
          <ul class="space-y-3">
            <li v-for="p in data.topPoets" :key="p.id" class="flex items-center gap-3">
              <PoetAvatar :src="p.avatar" :alt="p.name" size="36" />
              <span class="flex-1 text-sm font-bold text-text-main line-clamp-1">{{ p.name }}</span>
              <span class="text-xs font-black text-indigo tabular-nums">{{ p.poems_count }}</span>
            </li>
          </ul>
        </section>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section class="bg-white rounded-[2rem] border border-border p-6 shadow-sm">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-serif text-xl font-bold text-text-main">{{ $t('Шеърҳои охирин') }}</h3>
            <router-link to="/admin/poems" class="text-xs font-bold text-indigo hover:underline">{{ $t('Ҳама') }}</router-link>
          </div>
          <ul class="space-y-4">
            <li v-for="p in data.recentPoems" :key="p.id">
              <a :href="'/poems/' + p.id" target="_blank" class="block hover:text-indigo transition-colors">
                <p class="font-serif italic text-text-main line-clamp-1">{{ firstLine(p.content) }}</p>
                <p class="text-[0.65rem] font-bold text-text-faint uppercase tracking-wider mt-0.5">{{ p.poet?.name || $t('Номаълум') }} · {{ formatDate(p.created_at) }}</p>
              </a>
            </li>
          </ul>
        </section>

        <section class="bg-white rounded-[2rem] border border-border p-6 shadow-sm">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-serif text-xl font-bold text-text-main">{{ $t('Шарҳҳои охирин') }}</h3>
            <router-link to="/admin/comments" class="text-xs font-bold text-indigo hover:underline">{{ $t('Ҳама') }}</router-link>
          </div>
          <ul class="space-y-4">
            <li v-for="c in data.recentComments" :key="c.id">
              <p class="text-sm text-text-main line-clamp-2">{{ c.text }}</p>
              <p class="text-[0.65rem] font-bold text-text-faint uppercase tracking-wider mt-0.5">{{ c.user?.name || '—' }} · {{ formatDate(c.created_at) }}</p>
            </li>
          </ul>
        </section>

        <section class="bg-white rounded-[2rem] border border-border p-6 shadow-sm">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-serif text-xl font-bold text-text-main">{{ $t('Корбарони нав') }}</h3>
            <router-link to="/admin/users" class="text-xs font-bold text-indigo hover:underline">{{ $t('Ҳама') }}</router-link>
          </div>
          <ul class="space-y-4">
            <li v-for="u in data.recentUsers" :key="u.id">
              <p class="text-sm font-bold text-text-main line-clamp-1">{{ u.name }}</p>
              <p class="text-[0.65rem] font-bold text-text-faint tracking-wider mt-0.5">{{ u.email }} · {{ formatDate(u.created_at) }}</p>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
import { ref, computed, onMounted } from 'vue'
import PoetAvatar from '../../components/PoetAvatar.vue'
import { adminApi } from '../../composables/useAdminApi'
import { poemLines, formatDate } from '../../utils/text'

const data = ref({ totals: {}, viewsByDay: [], topPoets: [], recentPoems: [], recentUsers: [], recentComments: [] })
const loading = ref(true)
const error = ref('')

const cards = computed(() => [
  { label: 'Шеърҳо', value: data.value.totals.poems ?? 0, to: '/admin/poems' },
  { label: 'Адибон', value: data.value.totals.poets ?? 0, to: '/admin/poets' },
  { label: 'Корбарон', value: data.value.totals.users ?? 0, to: '/admin/users' },
  { label: 'Шарҳҳо', value: data.value.totals.comments ?? 0, to: '/admin/comments' },
  { label: 'Лайкҳо', value: data.value.totals.likes ?? 0 },
  { label: 'Бозбинӣ', value: data.value.totals.views ?? 0 },
])

const maxViews = computed(() => Math.max(1, ...data.value.viewsByDay.map((d) => d.views)))
const weekTotal = computed(() => data.value.viewsByDay.reduce((s, d) => s + d.views, 0))
const barHeight = (v) => (v ? `${Math.max(4, Math.round((v / maxViews.value) * 100))}%` : '2px')
const firstLine = (c) => poemLines(c, 1)[0] || ''

onMounted(async () => {
  try {
    data.value = await adminApi('/stats')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})
</script>
