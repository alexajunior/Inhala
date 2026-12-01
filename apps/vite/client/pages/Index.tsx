import { useCallback, useEffect, useRef, useState } from "react"
import { AlertsScreen, buildAlerts } from "../components/AlertsScreen"
import { BottomNav, type Tab } from "../components/BottomNav"
import { HomeScreen } from "../components/HomeScreen"
import { LearnScreen } from "../components/LearnScreen"
import type { LocState } from "../components/LocationGate"
import { LocationSheet } from "../components/LocationSheet"
import { MapScreen } from "../components/MapScreen"
import { NewsIntro } from "../components/NewsIntro"
import { TrendsScreen } from "../components/TrendsScreen"
import { getCategory } from "../lib/aqi"
import { fetchLiveAir, getDevicePosition, ipLocate, reverseGeocode, type LiveAir, type Place, type Source } from "../lib/live"

export default function Index() {
  const [phase, setPhase] = useState<"intro" | "app">("intro")
  const [tab, setTab] = useState<Tab>("home")
  const [data, setData] = useState<LiveAir | null>(null)
  const [locState, setLocState] = useState<LocState>("locating")
  const [refreshing, setRefreshing] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [now, setNow] = useState(Date.now())
  const [profile, setProfile] = useState<string[]>([])
  const [threshold, setThreshold] = useState(100)
  const req = useRef(0)
  const hasData = useRef(false)
  const gpsOk = useRef(false)
  const approxPending = useRef(false)
  const permState = useRef<PermissionState | null>(null)
  const lastDenied = useRef(false)
  const embedded = typeof window !== "undefined" && window.self !== window.top
  const [frameBlocked, setFrameBlocked] = useState(() => {
    if (!embedded) return false
    const doc = document as Document & { featurePolicy?: { allowsFeature: (f: string) => boolean }; permissionsPolicy?: { allowsFeature: (f: string) => boolean } }
    const policy = doc.permissionsPolicy ?? doc.featurePolicy
    return policy ? !policy.allowsFeature("geolocation") : false
  })

  const loadAt = useCallback(async (lat: number, lon: number, place: { name: string; region: string; country: string }, source: Source, accuracy?: number) => {
    const id = ++req.current
    setRefreshing(true)
    try {
      const live = await fetchLiveAir(lat, lon, place, source, accuracy)
      if (id !== req.current) return
      setData(live)
      hasData.current = true
    } catch {
      /* keep the last good reading on screen */
    } finally {
      if (id === req.current) setRefreshing(false)
    }
  }, [])

  const loadApprox = useCallback(async (force = false) => {
    if ((hasData.current && !force) || approxPending.current) return
    approxPending.current = true
    try {
      // Prefer the last real GPS fix from this device; otherwise estimate from the network.
      const saved = localStorage.getItem("aero-last-device")
      if (force && saved) {
        const p = JSON.parse(saved)
        if (!gpsOk.current) await loadAt(p.lat, p.lon, p, "gps", p.accuracy)
        return
      }
      const ip = await ipLocate()
      if (!gpsOk.current) await loadAt(ip.lat, ip.lon, ip, "ip")
    } catch {
      /* no network fallback available */
    } finally {
      approxPending.current = false
    }
  }, [loadAt])

  /** Asks the device for its position — triggers the OS / browser permission prompt when location is off. */
  const locateDevice = useCallback(async () => {
    if (!("geolocation" in navigator)) {
      setLocState("unsupported")
      loadApprox(true)
      return
    }
    setLocState("locating")
    setRefreshing(true)
    loadApprox()
    try {
      const pos = await getDevicePosition()
      gpsOk.current = true
      const { latitude, longitude, accuracy } = pos.coords
      const place = await reverseGeocode(latitude, longitude)
      try { localStorage.setItem("aero-last-device", JSON.stringify({ lat: latitude, lon: longitude, accuracy, ...place })) } catch { /* ignore */ }
      await loadAt(latitude, longitude, place, "gps", accuracy)
      setLocState("gps")
    } catch (err) {
      gpsOk.current = false
      const code = (err as GeolocationPositionError)?.code
      lastDenied.current = code === 1
      if (code === 1 && embedded) setFrameBlocked(true)
      setLocState(code === 1 ? "denied" : "off")
      setRefreshing(false)
      // Always return to the user's own area (never stay on a searched place).
      loadApprox(true)
    }
  }, [loadAt, loadApprox])

  // Location detection starts on the dashboard, right after the intro.
  useEffect(() => {
    if (phase !== "app") return
    const mobileDevice = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    if (mobileDevice) {
      setLocState("approx")
      loadApprox()
    } else {
      locateDevice()
    }
    let status: PermissionStatus | null = null
    navigator.permissions?.query({ name: "geolocation" as PermissionName }).then((s) => {
      status = s
      permState.current = s.state
      s.onchange = () => { permState.current = s.state; if (s.state === "granted" && !mobileDevice) locateDevice() }
    }).catch(() => {})
    return () => { if (status) status.onchange = null }
  }, [phase, locateDevice, loadApprox])

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(tick)
  }, [])

  useEffect(() => {
    if (!data) return
    const t = setInterval(() => loadAt(data.lat, data.lon, data, data.source, data.accuracy), 10 * 60 * 1000)
    return () => clearInterval(t)
  }, [data, loadAt])

  useEffect(() => { window.scrollTo({ top: 0 }) }, [tab])

  // "Turn on location" — asks the device directly. If the browser blocks the prompt inside an
  // embedded preview, open the app in its own tab where the device permission dialog can appear.
  const enableLocation = () => {
    locateDevice()
  }

  const refresh = () => {
    if (!data) return
    if (data.source === "gps") locateDevice()
    else loadAt(data.lat, data.lon, data, data.source)
  }
  const pickPlace = (p: Place) => {
    gpsOk.current = false
    setLocState("search")
    loadAt(p.lat, p.lon, p, "search")
  }
  const toggleProfile = (p: string) => setProfile((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))

  const cat = getCategory(data?.aqi ?? 40)
  const alerts = data ? buildAlerts(data, threshold) : []
  const mins = data ? Math.floor((now - data.fetchedAt) / 60000) : 0
  const updatedLabel = refreshing ? "updating…" : mins < 1 ? "just now" : `${mins} min ago`

  if (phase === "intro") return <NewsIntro onDone={() => setPhase("app")} />

  return (
    <main className="relative min-h-screen bg-background" data-oid="453326f16e" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" data-oid="dbb78a95a1">
        <div className="absolute -left-32 -top-32 size-[420px] rounded-full blur-3xl transition-colors duration-700" style={{ backgroundColor: cat.color, opacity: 0.16 }} data-oid="e961390570" data-oid-style-dynamic="backgroundColor" />
        <div className="absolute -right-40 top-1/3 size-[380px] rounded-full bg-accent/25 blur-3xl" data-oid="ff316abcb6" />
        <div className="grain absolute inset-0" data-oid="5b4bde366e" />
      </div>

      <div key={tab} className="relative mx-auto w-full max-w-[430px] animate-fade-in pb-36 pt-14 lg:max-w-7xl lg:px-8 lg:pb-16 lg:pt-28" data-oid="bd0b6d4297" data-oid-text-editable="false" data-oid-text-source="expression:509abb1ce765|expression:000b5e5e283f|expression:e7191c590c51|expression:c5e6b71a49b8|expression:e8bb1c2bdcd5">
        {(tab === "home" || !data) && (
          <HomeScreen
            data={data}
            locState={locState}
            frameBlocked={frameBlocked}
            profile={profile}
            updatedLabel={updatedLabel}
            refreshing={refreshing}
            unread={alerts.filter((a) => a.id !== "good").length}
            onOpenLocation={() => setSheet(true)}
            onEnableLocation={enableLocation}
            onOpenAlerts={() => setTab("alerts")}
            onReplayIntro={() => { window.scrollTo({ top: 0 }); setPhase("intro") }}
            onRefresh={refresh}
          />
        )}
        {data && tab === "map" && <MapScreen key={data.id} data={data} onOpenLocation={() => setSheet(true)} />}
        {data && tab === "trends" && <TrendsScreen data={data} />}
        {data && tab === "learn" && <LearnScreen />}
        {data && tab === "alerts" && (
          <AlertsScreen city={data} alerts={alerts} profile={profile} onToggleProfile={toggleProfile} threshold={threshold} onThreshold={setThreshold} />
        )}
      </div>
      {data && <BottomNav tab={tab} onChange={setTab} />}
      <LocationSheet open={sheet} data={data} onUseDevice={locateDevice} onPick={pickPlace} onClose={() => setSheet(false)} />
    </main>
  )
}
