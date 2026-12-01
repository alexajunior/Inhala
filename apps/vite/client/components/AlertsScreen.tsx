import { AlertTriangle, BellOff, BellRing, Bluetooth, Check, Cpu, Fan, Plus, Watch } from "lucide-react"
import { AddDeviceSheet, DEVICE_ICON, DEVICE_STATUS, type AddedDevice } from "./AddDeviceSheet"
import { useEffect, useRef, useState } from "react"
import { LogoMark } from "./Logo"
import { isEmbedded, notificationsSupported, notify, requestNotifications } from "../lib/notify"
import { getCategory, hourLabels, PROFILE_OPTIONS } from "../lib/aqi"
import type { LiveAir } from "../lib/live"

export type ActiveAlert = { id: string; title: string; detail: string; aqi: number }

type Props = {
  city: LiveAir
  alerts: ActiveAlert[]
  profile: string[]
  onToggleProfile: (p: string) => void
  threshold: number
  onThreshold: (v: number) => void
}

/** Live alerts built from the current reading, forecast and surroundings of the user's location. */
export function buildAlerts(city: LiveAir, threshold: number): ActiveAlert[] {
  const hours = hourLabels(city.hourly.length)
  const out: ActiveAlert[] = []
  const now = city.aqi
  const pm = city.pollutants.pm25

  if (now >= threshold) {
    out.push({ id: "now", title: "Above your limit right now", detail: `AQI ${now} in ${city.name} · main pollutant ${city.main}.`, aqi: now })
  }
  const next3 = city.hourly.slice(1, 4)
  const max3 = next3.length ? Math.max(...next3) : now
  if (max3 - now >= 10) {
    const i = city.hourly.indexOf(max3)
    out.push({ id: "rise", title: `Getting worse by ${hours[i]}`, detail: `AQI rising from ${now} to ${max3} — do outdoor plans now.`, aqi: max3 })
  }
  const peakIdx = city.hourly.reduce((b, v, i) => (v > city.hourly[b] ? i : b), 0)
  if (peakIdx > 3 && city.hourly[peakIdx] >= threshold) {
    out.push({ id: "peak", title: `Spike expected at ${hours[peakIdx]}`, detail: `AQI forecast to reach ${city.hourly[peakIdx]} around ${city.name}.`, aqi: city.hourly[peakIdx] })
  }
  if (pm > 15) {
    out.push({ id: "pm", title: `PM2.5 is ${(pm / 15).toFixed(1)}× the WHO limit`, detail: `${pm} µg/m³ where you are. A fitted N95 helps outdoors.`, aqi: Math.max(now, 101) })
  }
  if (city.uv >= 8) {
    out.push({ id: "uv", title: `Very high UV (${city.uv})`, detail: "Shade and sunscreen if you head out at midday.", aqi: 120 })
  }
  if (out.length === 0) {
    const best = city.hourly.reduce((b, v, i) => (v < city.hourly[b] ? i : b), 0)
    out.push({ id: "good", title: `Clean air around ${city.name}`, detail: `AQI ${now} now · cleanest at ${hours[best]} (${city.hourly[best]}).`, aqi: Math.min(now, 40) })
  }
  return out
}

function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onChange} className="relative h-7 w-12 shrink-0 rounded-full bg-muted transition-colors aria-checked:bg-primary" data-oid="29c8030ed0" data-oid-component-root="true" data-oid-callsite-editable="true">
      <span className="absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform" style={{ transform: on ? "translateX(20px)" : "none" }} data-oid="c221f30732" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-style-dynamic="transform" />
    </button>
  )
}

export function AlertsScreen({ city, alerts, profile, onToggleProfile, threshold, onThreshold }: Props) {
  // All alerts start OFF — the user opts in, which triggers the device's notification permission.
  const [briefing, setBriefing] = useState(() => localStorage.getItem("aero-n-briefing") === "1")
  const [spikes, setSpikes] = useState(() => localStorage.getItem("aero-n-spikes") === "1")
  const [weekly, setWeekly] = useState(() => localStorage.getItem("aero-n-weekly") === "1")
  const [notifyMsg, setNotifyMsg] = useState<string | null>(null)
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(() => (notificationsSupported() ? Notification.permission : "unsupported"))

  const [testState, setTestState] = useState<"idle" | "sending" | "sent" | "failed">("idle")
  const sendTest = async () => {
    setTestState("sending")
    const p = await requestNotifications()
    setPerm(p)
    if (p !== "granted") { setTestState("failed"); return }
    const ok = await notify(
      "Test notification · Inhala",
      `Air in ${city.name} is ${getCategory(city.aqi).label.toLowerCase()} (AQI ${city.aqi}). Your notifications are working.`,
      `aero-test-${Date.now()}`,
    )
    setTestState(ok ? "sent" : "failed")
    window.setTimeout(() => setTestState("idle"), 4000)
  }

  const allowNotifications = async () => {
    const p = await requestNotifications()
    setPerm(p)
    if (p === "granted") {
      setNotifyMsg(null)
      alertSet("Notifications are on", `Inhala will alert you about the air in ${city.name}.`, "aero-welcome")
    }
  }
  const [banner, setBanner] = useState<{ id: number; title: string; body: string } | null>(null)

  /** Device-style banner + a real system notification when the browser allows it. */
  const alertSet = (title: string, body: string, tag?: string) => {
    notify(title, body, tag)
  }
  useEffect(() => {
    if (!banner) return
    const t = window.setTimeout(() => setBanner(null), 4500)
    return () => window.clearTimeout(t)
  }, [banner])

  const firstThreshold = useRef(true)
  useEffect(() => {
    if (firstThreshold.current) { firstThreshold.current = false; return }
    const t = window.setTimeout(() => {
      alertSet(`Alert limit set to ${threshold} AQI`, `We'll warn you when ${city.name} goes above ${threshold} (${getCategory(threshold).label}).`, "aero-threshold")
    }, 700)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threshold])

  const firstProfile = useRef(true)
  useEffect(() => {
    if (firstProfile.current) { firstProfile.current = false; return }
    alertSet("Health profile updated", profile.length ? `Alerts and advice now tailored for: ${profile.join(", ")}.` : "Showing general advice for everyone.", "aero-profile")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  const toggleNotify = async (key: "briefing" | "spikes" | "weekly", on: boolean, set: (v: boolean) => void, label: string) => {
    if (on) {
      set(false)
      localStorage.setItem(`aero-n-${key}`, "0")
      return
    }
    const perm = await requestNotifications()
    setPerm(perm)
    if (perm !== "granted") {
      setNotifyMsg(perm === "unsupported"
        ? "This browser can't show notifications. On iPhone, add Inhala to your Home Screen first (Share › Add to Home Screen)."
        : "Notifications are blocked. Allow them for this site in your browser settings, then switch this on again.")
      return
    }
    set(true)
    localStorage.setItem(`aero-n-${key}`, "1")
    setNotifyMsg(null)
    alertSet(`${label} on`, `You'll be notified for ${city.name}. Air right now: AQI ${city.aqi} (${getCategory(city.aqi).label}).`, `aero-${key}`)
  }

  // Unsafe-air alerts: push the most important live alert once per place.
  useEffect(() => {
    if (!spikes || typeof Notification === "undefined" || Notification.permission !== "granted") return
    const top = alerts.find((a) => a.id !== "good")
    if (!top) return
    const key = `aero-sent-${city.id}-${top.id}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
    notify(`⚠ ${top.title}`, top.detail, key)
  }, [spikes, alerts, city.id])

  // Morning briefing: first open after 7 am each day.
  useEffect(() => {
    if (!briefing || typeof Notification === "undefined" || Notification.permission !== "granted") return
    const today = new Date().toISOString().slice(0, 10)
    if (new Date().getHours() < 7 || localStorage.getItem("aero-briefing-day") === today) return
    localStorage.setItem("aero-briefing-day", today)
    notify("Morning air briefing", `${city.name}: AQI ${city.aqi}, ${getCategory(city.aqi).label}. ${getCategory(city.aqi).advice}`, "aero-briefing")
  }, [briefing, city.aqi, city.name])
  const [sensor, setSensor] = useState(false)
  const [purifier, setPurifier] = useState(false)
  const [wearable, setWearable] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [added, setAdded] = useState<AddedDevice[]>(() => {
    try { return JSON.parse(localStorage.getItem("aero-devices") || "[]") } catch { return [] }
  })
  const saveDevices = (list: AddedDevice[]) => {
    setAdded(list)
    try { localStorage.setItem("aero-devices", JSON.stringify(list)) } catch { /* ignore */ }
  }
  const tc = getCategory(threshold)

  return (
    <div className="flex flex-col gap-5 px-5" data-oid="b33b888813" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
      {banner && (
        <div className="fixed inset-x-0 top-14 z-[70] mx-auto w-full max-w-[430px] px-3" data-oid="3e129cbc86">
          <button key={banner.id} type="button" onClick={() => setBanner(null)} className="flex w-full animate-in items-start gap-3 rounded-[22px] bg-card/90 p-3 text-left shadow-[0_18px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-border backdrop-blur-xl fade-in slide-in-from-top-6 duration-500" data-oid="5b71b9abd3">
            <LogoMark size={38} />
            <span className="min-w-0 flex-1" data-oid="e797db7e5b">
              <span className="flex items-center justify-between gap-2" data-oid="003164c901">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground" data-oid="8b7c2cef45">Inhala</span>
                <span className="text-[11px] text-muted-foreground" data-oid="b31dfb250e">now</span>
              </span>
              <span className="mt-0.5 block text-sm font-bold" data-oid="f3b4121bda">{banner.title}</span>
              <span className="block text-[13px] leading-5 text-foreground/75" data-oid="079d983b7c">{banner.body}</span>
            </span>
          </button>
        </div>
      )}
      <header data-oid="a503a562b7">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="fbce431e15" data-oid-text-editable="false" data-oid-text-source="text|expression:19a915dc9eac">Live alerts · {city.name}</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight" data-oid="5d9416749c">Alerts</h1>
      </header>

      {perm === "granted" ? (
        <div className="flex flex-wrap items-center gap-3 rounded-[22px] bg-secondary p-3.5 ring-1 ring-border" data-oid="0631544950">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground" data-oid="c7fdd38d34"><Check className="size-5" data-oid="da96cfad6e" /></span>
          <div className="min-w-0 flex-1" data-oid="318419c026">
            <h2 className="text-sm font-bold" data-oid="4b3dec00a9">Notifications allowed</h2>
            <p className="text-xs text-muted-foreground" data-oid="8a2abaca70">Alerts you switch on below will appear on this device.</p>
          </div>
          <button
            type="button"
            onClick={sendTest}
            disabled={testState === "sending"}
            data-state={testState}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground active:scale-95 disabled:opacity-70 data-[state=failed]:bg-destructive data-[state=sent]:bg-success" data-oid="ffcf1b022a" data-oid-text-editable="false"
          >
            <BellRing className="size-4" data-oid="7d68317e46" />
            {testState === "sending" ? "Sending…" : testState === "sent" ? "Sent — check your notifications" : testState === "failed" ? "Couldn't send — check device settings" : "Send test notification"}
          </button>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-[24px] bg-foreground p-4 text-background" data-oid="0b4dbce0c3" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|expression:d9f8c670324e|expression:e8d51c877b95">
          <div className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-accent/30 blur-2xl" data-oid="17c638da59" />
          <div className="relative flex items-start gap-3" data-oid="969dc7fbce">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground" data-oid="4c269e6467">
              {perm === "denied" ? <BellOff className="size-5" data-oid="9462a37cfd" /> : <BellRing className="size-5" data-oid="5e9690b32b" />}
            </span>
            <div className="min-w-0" data-oid="272c18f000">
              <h2 className="font-display text-base font-bold" data-oid="ad5d2f4016">{perm === "denied" ? "Notifications are blocked" : "Get alerts on your device"}</h2>
              <p className="mt-0.5 text-xs leading-5 text-background/70" data-oid="d068e5a604">
                {perm === "unsupported"
                  ? "On iPhone, tap Share › Add to Home Screen, open Inhala from there, then allow notifications."
                  : perm === "denied"
                    ? "Open your browser's site settings for Inhala, set Notifications to Allow, then tap the button again."
                    : "Allow notifications so unsafe-air warnings and your morning briefing pop up on your phone."}
              </p>
            </div>
          </div>
          {isEmbedded() && perm !== "unsupported" && (
            <a href={window.location.href} target="_blank" rel="noopener noreferrer" className="relative mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-bold text-accent-foreground active:scale-95" data-oid="253861fba7">
              <BellRing className="size-4" data-oid="5fc50ffc14" />
              Open Inhala to allow notifications
            </a>
          )}
          {!isEmbedded() && perm !== "unsupported" && (
            <button type="button" onClick={allowNotifications} className="relative mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-bold text-accent-foreground active:scale-95" data-oid="c41e39d92f" data-oid-text-editable="false">
              <BellRing className="size-4" data-oid="468f68db13" />
              {perm === "denied" ? "Try again" : "Allow notifications"}
            </button>
          )}
        </div>
      )}

      <section className="flex flex-col gap-2" data-oid="d915bb0558" data-oid-text-editable="false" data-oid-text-source="expression:b020c034b12c|expression:226b11ffd5cd">
        {alerts.length === 0 && (
          <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border" data-oid="3d5f0a6952">All clear — nothing above your limit in the next 12 hours.</p>
        )}
        {alerts.map((a, index) => (
          <div key={a.id} data-index={index} className="flex items-start gap-3 rounded-2xl bg-card p-4 ring-1 ring-border" data-oid="cb1f6692d1" data-oid-shared="true" data-oid-instance-targetable="true">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl text-white" style={{ backgroundColor: getCategory(a.aqi).color }} data-oid="b0ebbf6646" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor">
              <AlertTriangle className="size-5" data-oid="965985a32f" data-oid-shared="true" data-oid-instance-targetable="true" />
            </span>
            <div data-oid="1382a1194d" data-oid-shared="true" data-oid-instance-targetable="true">
              <h2 className="text-sm font-semibold" data-oid="8c59d0e52b" data-oid-shared="true" data-oid-instance-targetable="true">{a.title}</h2>
              <p className="text-xs text-muted-foreground" data-oid="fe25d7cf52" data-oid-shared="true" data-oid-instance-targetable="true">{a.detail}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="rounded-[28px] bg-card p-5 ring-1 ring-border" data-oid="a4721a0997">
        <div className="flex items-baseline justify-between" data-oid="cc10355def">
          <h2 className="font-display text-lg font-bold" data-oid="a298c4d77e">Alert me above</h2>
          <span className="font-display text-3xl font-extrabold" style={{ color: tc.color }} data-oid="5b4d56adc1" data-oid-style-dynamic="color">{threshold}</span>
        </div>
        <p className="text-xs text-muted-foreground" data-oid="35bb853c46">{tc.label}</p>
        <input
          type="range" min={50} max={250} step={5} value={threshold}
          onChange={(e) => onThreshold(Number(e.target.value))}
          aria-label="AQI alert threshold"
          className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-[linear-gradient(90deg,#2FA36B,#D9A21B,#EC7A33,#E0453F,#8B4BC4)] accent-foreground" data-oid="4e637dee17"
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground" data-oid="bcd60a662a">
          <span data-oid="9a548aae82">50</span><span data-oid="fda0001174">150</span><span data-oid="26d595410f">250</span>
        </div>
      </section>

      <section data-oid="5744ad3f05">
        <h2 className="font-display text-xl font-bold" data-oid="735e488ddb">Health profile</h2>
        <p className="text-xs text-muted-foreground" data-oid="67f407a038">Personalises AI coach advice and lowers risk thresholds.</p>
        <ul className="mt-3 flex flex-wrap gap-2" data-oid="3ff7c18c78">
          {PROFILE_OPTIONS.map((p, index) => (
            <li key={p} data-index={index} data-oid="6c86b909d6" data-oid-shared="true" data-oid-instance-targetable="true">
              <button type="button" aria-pressed={profile.includes(p)} onClick={() => onToggleProfile(p)} className="rounded-full bg-card px-4 py-2.5 text-sm font-semibold ring-1 ring-border active:scale-95 aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:ring-primary" data-oid="4d83bb337a" data-oid-shared="true" data-oid-instance-targetable="true">
                {p}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-[28px] bg-card p-2 ring-1 ring-border" data-oid="518cfe52e8">
        <div className="flex items-center gap-3 p-3" data-oid="4ecdf7d59c">
          <div className="flex-1" data-oid="e37de9254d">
            <h3 className="text-sm font-semibold" data-oid="a1b1f083d8">Morning air briefing</h3>
            <p className="text-xs text-muted-foreground" data-oid="f806b0a622">Daily at 7:00 am</p>
          </div>
          <Switch on={briefing} onChange={() => toggleNotify("briefing", briefing, setBriefing, "Morning air briefing")} label="Morning air briefing" />
        </div>
        <div className="flex items-center gap-3 border-t p-3" data-oid="c105711570">
          <div className="flex-1" data-oid="f7ccfa7c60">
            <h3 className="text-sm font-semibold" data-oid="3c336b64b9">Unsafe air spikes</h3>
            <p className="text-xs text-muted-foreground" data-oid="4d88020f80">When AQI crosses your limit</p>
          </div>
          <Switch on={spikes} onChange={() => toggleNotify("spikes", spikes, setSpikes, "Unsafe air alerts")} label="Unsafe air spikes" />
        </div>
        <div className="flex items-center gap-3 border-t p-3" data-oid="9822c4e6a1">
          <div className="flex-1" data-oid="3b29a71239">
            <h3 className="text-sm font-semibold" data-oid="cb829aff2e">Weekly exposure report</h3>
            <p className="text-xs text-muted-foreground" data-oid="13be453223">Sundays</p>
          </div>
          <Switch on={weekly} onChange={() => toggleNotify("weekly", weekly, setWeekly, "Weekly exposure report")} label="Weekly exposure report" />
        </div>
      </section>

      {notifyMsg && (
        <p role="status" className="-mt-2 rounded-2xl bg-secondary p-3 text-xs leading-5 text-secondary-foreground" data-oid="d58834f10a">{notifyMsg}</p>
      )}

      <section data-oid="d80bb1216c">
        <div className="flex items-center gap-2" data-oid="069f620a3a">
          <Bluetooth className="size-5 text-primary" data-oid="d0a2840b4a" />
          <h2 className="font-display text-xl font-bold" data-oid="636a86e3fc">Devices</h2>
          <button type="button" onClick={() => setAddOpen(true)} aria-label="Add device" className="ml-auto flex items-center gap-1.5 rounded-full bg-primary py-2 pl-3 pr-4 text-sm font-bold text-primary-foreground shadow-md active:scale-95" data-oid="f1805395e9">
            <Plus className="size-4" data-oid="a6fb8a3acd" />
            Add
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-2" data-oid="b32556a582" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|element:div|expression:8b41de50f173|element:button">
          <div className="flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border" data-oid="92a7b53f0a">
            <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary" data-oid="6e34167040"><Cpu className="size-5" data-oid="438c4fe857" /></span>
            <div className="flex-1" data-oid="005216fe5e">
              <h3 className="text-sm font-semibold" data-oid="78434dbadf">AeroSense Home Sensor</h3>
              <p className="font-mono text-[11px] text-muted-foreground" data-oid="55c500da76">{sensor ? `Indoor AQI ${Math.max(5, Math.round(city.aqi * 0.4))} · Living room` : "Disconnected"}</p>
            </div>
            <Switch on={sensor} onChange={() => setSensor(!sensor)} label="Home sensor" />
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border" data-oid="1e8a395c40">
            <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary" data-oid="5ce6506028"><Fan className="size-5" data-oid="d27d0847d5" /></span>
            <div className="flex-1" data-oid="f8e16720b7">
              <h3 className="text-sm font-semibold" data-oid="f8f5d1ce5e">Bedroom Purifier</h3>
              <p className="font-mono text-[11px] text-muted-foreground" data-oid="af5af1f90f">{purifier ? (city.aqi > 100 ? "Boost mode · outdoor air is poor" : "Auto mode · HEPA 82%") : "Off"}</p>
            </div>
            <Switch on={purifier} onChange={() => setPurifier(!purifier)} label="Bedroom purifier" />
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border" data-oid="16d82ed625">
            <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary" data-oid="197aeff8db"><Watch className="size-5" data-oid="82b98c51d1" /></span>
            <div className="flex-1" data-oid="ba33decfb8">
              <h3 className="text-sm font-semibold" data-oid="fc45dca04c">Wearable</h3>
              <p className="font-mono text-[11px] text-muted-foreground" data-oid="a342b27385">{wearable ? "Syncing breathing rate" : "Tap to pair"}</p>
            </div>
            <Switch on={wearable} onChange={() => setWearable(!wearable)} label="Wearable" />
          </div>
          {added.map((d, index) => {
            const Icon = DEVICE_ICON[d.kind]
            return (
              <div key={d.id} data-index={index} className="flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border" data-oid="6e63141e0a" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="d9c08b743b" data-oid-shared="true" data-oid-instance-targetable="true"><Icon className="size-5" /></span>
                <div className="min-w-0 flex-1" data-oid="b8824ab069" data-oid-shared="true" data-oid-instance-targetable="true">
                  <h3 className="truncate text-sm font-semibold" data-oid="646eb47732" data-oid-shared="true" data-oid-instance-targetable="true">{d.name}</h3>
                  <p className="font-mono text-[11px] text-muted-foreground" data-oid="ed2f91e1fc" data-oid-shared="true" data-oid-instance-targetable="true">{d.on ? DEVICE_STATUS[d.kind] : "Paused"}</p>
                </div>
                <Switch on={d.on} onChange={() => saveDevices(added.map((x) => (x.id === d.id ? { ...x, on: !x.on } : x)))} label={d.name} />
              </div>
            )
          })}
          <button type="button" onClick={() => setAddOpen(true)} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-4 text-sm font-semibold text-muted-foreground active:scale-[0.98]" data-oid="98b89639ce">
            <Plus className="size-4" data-oid="783d683ef2" />
            Add a device
          </button>
        </div>
      </section>
      <AddDeviceSheet open={addOpen} onClose={() => setAddOpen(false)} onAdd={(d) => saveDevices([...added, d])} />
    </div>
  )
}
