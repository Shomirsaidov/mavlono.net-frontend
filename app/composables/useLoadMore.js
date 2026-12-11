import { onMounted, onBeforeUnmount, watch } from 'vue'

// Infinite scroll: calls `load()` whenever the `sentinel` element (placed after the list)
// comes within `margin` px of the screen. `load` must return a promise that resolves to
// true while more items remain. If the sentinel is still on screen after a load (short
// pages, tall screens) it loads again, until the list is long enough or nothing is left.
export function useLoadMore(sentinel, load, { margin = 800 } = {}) {
  let observer = null
  let busy = false
  let done = false

  const nearScreen = () => {
    const el = sentinel.value
    return !!el && el.getBoundingClientRect().top < window.innerHeight + margin
  }

  const run = async () => {
    if (busy || done) return
    busy = true
    try {
      do {
        const more = await load()
        if (!more) { done = true; break }
      } while (nearScreen())
    } catch (e) {
      // Failed: allow the next scroll to retry.
    } finally { busy = false }
  }

  const observe = (el) => {
    observer?.disconnect()
    if (!el) return
    observer = new IntersectionObserver((entries) => { if (entries.some(e => e.isIntersecting)) run() }, { rootMargin: `0px 0px ${margin}px 0px` })
    observer.observe(el)
  }

  onMounted(() => observe(sentinel.value))
  watch(sentinel, observe, { flush: 'post' })
  onBeforeUnmount(() => observer?.disconnect())

  return {
    // Start over (e.g. after filters change).
    reset: () => { done = false; if (nearScreen()) run() },
    trigger: run,
  }
}
