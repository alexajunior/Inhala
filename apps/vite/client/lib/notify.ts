const ICON = `${import.meta.env.BASE_URL}aerohealth-icon.svg`

export function notificationsSupported() {
  return typeof window !== "undefined" && "Notification" in window
}

async function registration(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null
  try {
    const existing = await navigator.serviceWorker.getRegistration()
    if (existing) return existing
    return await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
  } catch {
    return null
  }
}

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

/** Show a real system notification (service worker first, so it works on phones). */
export async function notify(title: string, body: string, tag?: string) {
  if (!notificationsSupported() || Notification.permission !== "granted") return false
  const reg = await registration()
  try {
    if (reg) {
      await reg.showNotification(title, { body, icon: ICON, badge: ICON, tag })
      return true
    }
    new Notification(title, { body, icon: ICON, tag })
    return true
  } catch {
    try {
      new Notification(title, { body, icon: ICON, tag })
      return true
    } catch {
      return false
    }
  }
}
