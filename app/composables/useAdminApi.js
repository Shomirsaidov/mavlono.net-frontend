import { API_URL } from '~/config'
import { useAdminStore } from '~/stores/admin'

// Authenticated fetch for /api/admin/*. Adds the admin token, turns API errors into
// thrown Errors (with `.status` and `.data`) and signs out when the session has expired.
export async function adminApi(path, { method = 'GET', body, query } = {}) {
  const admin = useAdminStore()
  admin.hydrate()

  let url = `${API_URL}/api/admin${path}`
  if (query) {
    const params = new URLSearchParams()
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') params.set(k, v)
    }
    const qs = params.toString()
    if (qs) url += `?${qs}`
  }

  let res
  try {
    res = await fetch(url, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        Authorization: `Bearer ${admin.token || ''}`,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (e) {
    throw Object.assign(new Error('Сервер дастрас нест'), { status: 0 })
  }

  let data = null
  try { data = await res.json() } catch (e) { /* empty body */ }

  if (res.status === 401) {
    admin.logout()
    await navigateTo('/admin/login')
    throw Object.assign(new Error(data?.error || 'Session expired'), { status: 401 })
  }
  if (!res.ok) {
    throw Object.assign(new Error(data?.error || `Request failed (${res.status})`), { status: res.status, data })
  }
  return data
}

// Tiny toast queue shared by all admin pages (rendered by the admin layout).
export function useAdminToast() {
  const toasts = useState('admin-toasts', () => [])
  const push = (message, type = 'success') => {
    const id = Date.now() + Math.random()
    toasts.value.push({ id, message, type })
    setTimeout(() => { toasts.value = toasts.value.filter((t) => t.id !== id) }, 4000)
  }
  return {
    toasts,
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
  }
}
