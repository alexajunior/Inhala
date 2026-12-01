const ICON = `${import.meta.env.BASE_URL}aerohealth-icon.svg`

export function notificationsSupported() {
  return typeof window !== "undefined" && "Notification" in window
}

/** True when the app runs inside another page (e.g. an editor preview), where browsers block notification prompts. */
export function isEmbedded() {
  try { return window.self !== window.top } catch { return true }
}

let regPromise: Promise<ServiceWorkerRegistration | null> | null = null

/** Register the service worker once and wait until it is active — phones need it to show system notifications. */
export function ensureServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (regPromise) return regPromise
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return Promise.resolve(null)
  regPromise = (async () => {
    try {
      await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      const ready = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((r) => setTimeout(() => r(null), 4000)),
      ])
      return ready
    } catch {
      return null
    }
  })()
  return regPromise
}

// Start registering as soon as the app loads.
if (typeof window !== "undefined") ensureServiceWorker()

/** Ask the device for notification permission (shows the system prompt). */
export async function requestNotifications(): Promise<NotificationPermission | "unsupported"> {
  if (!notificationsSupported()) return "unsupported"
  if (Notification.permission === "granted") return "granted"
  try {
    return await Notification.requestPermission()
  } catch {
    return "denied"
  }
}

/** Show a real system notification on the device (lock screen / notification centre). */
export async function notify(title: string, body: string, tag?: string) {
  if (!notificationsSupported() || Notification.permission !== "granted") return false
  const reg = await ensureServiceWorker()
  try {
    if (reg) {
      await reg.showNotification(title, { body, icon: ICON, badge: ICON, tag })
      return true
    }
  } catch { /* fall through */ }
  try {
    new Notification(title, { body, icon: ICON, tag })
    return true
  } catch {
    return false
  }
}
