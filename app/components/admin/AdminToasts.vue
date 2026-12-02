<template>
  <Teleport to="body">
    <div class="fixed bottom-6 right-6 z-[60] flex flex-col gap-3 max-w-sm" aria-live="polite">
      <TransitionGroup enter-active-class="transition duration-300" enter-from-class="opacity-0 translate-y-2" leave-active-class="transition duration-200" leave-to-class="opacity-0">
        <div
          v-for="t in toasts"
          :key="t.id"
          class="px-5 py-3.5 rounded-2xl shadow-xl text-sm font-bold text-white"
          :class="t.type === 'error' ? 'bg-heart' : 'bg-indigo'"
        >{{ t.message }}</div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useAdminToast } from '~/composables/useAdminApi'
const { toasts } = useAdminToast()
</script>
