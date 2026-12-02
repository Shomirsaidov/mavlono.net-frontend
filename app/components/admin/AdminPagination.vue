<template>
  <div v-if="pages > 1" class="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-border bg-gray-50/50">
    <p class="text-xs font-bold text-text-faint">{{ $t('Ҳамагӣ') }}: {{ total }}</p>
    <div class="flex items-center gap-1">
      <button class="pg" :disabled="page <= 1" @click="$emit('change', page - 1)">‹</button>
      <template v-for="p in visible" :key="p">
        <span v-if="p === '…'" class="px-2 text-text-faint">…</span>
        <button v-else class="pg" :class="{ 'pg-active': p === page }" @click="$emit('change', p)">{{ p }}</button>
      </template>
      <button class="pg" :disabled="page >= pages" @click="$emit('change', page + 1)">›</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ page: Number, pages: Number, total: Number })
defineEmits(['change'])

// 1 … 4 5 [6] 7 8 … 20
const visible = computed(() => {
  const { page, pages } = props
  const out = []
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) out.push(p)
    else if (out[out.length - 1] !== '…') out.push('…')
  }
  return out
})
</script>

<style scoped>
.pg {
  min-width: 2.25rem; height: 2.25rem; padding: 0 0.5rem; border-radius: 0.75rem;
  font-size: 0.8rem; font-weight: 700; color: var(--color-text-muted);
  transition: background 0.15s, color 0.15s;
}
.pg:hover:not(:disabled):not(.pg-active) { background: var(--color-indigo-light); color: var(--color-indigo); }
.pg:disabled { opacity: 0.35; cursor: default; }
.pg-active { background: var(--color-indigo); color: #fff; }
</style>
