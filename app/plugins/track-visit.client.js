import { API_URL } from '~/config'

// Reports each page view to the backend (shown in the admin panel under "Ташрифҳо").
export default defineNuxtPlugin(() => {
  const router = useRouter()
  let last = ''

  // Random id kept in this browser, so repeat visits can be recognised.
  const visitorId = () => {
    let id = localStorage.getItem('visitor_id')
    if (!id) {
      id = Math.random().toString(36).slice(2, 10)
      localStorage.setItem('visitor_id', id)
    }
    return id
  }

  const track = (path) => {
    // Skip duplicates, admin pages and the admin's own browser.
    if (path === last || path.startsWith('/admin')) return
    last = path
    try {
      if (localStorage.getItem('admin_browser')) return
      fetch(`${API_URL}/api/visits`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId: visitorId(),
          path,
          referrer: document.referrer,
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          screen: `${window.screen.width}x${window.screen.height}`,
        }),
      }).catch(() => {})
    } catch (e) { /* storage blocked: do nothing */ }
  }

  router.afterEach((to) => track(to.fullPath))
  onNuxtReady(() => track(router.currentRoute.value.fullPath))
})
