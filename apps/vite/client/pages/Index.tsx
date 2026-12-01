import { useCallback, useEffect, useRef, useState } from "react"
import { AlertsScreen, buildAlerts } from "../components/AlertsScreen"
import { BottomNav, type Tab } from "../components/BottomNav"
import { HomeScreen } from "../components/HomeScreen"
import { LearnScreen } from "../components/LearnScreen"
import { LocationGate } from "../components/LocationGate"
import { LocationSheet } from "../components/LocationSheet"
import { MapScreen } from "../components/MapScreen"
import { TrendsScreen } from "../components/TrendsScreen"
import { getCategory } from "../lib/aqi"
import { fetchLiveAir, getDevicePosition, ipLocate, reverseGeocode, type LiveAir, type Place, type Source } from "../lib/live"

type Status = "locating" | "loading" | "ready" | "denied" | "error"

export default function Index() {
  const [tab, setTab] = useState<Tab>("home")
  const [data, setData] = useState<LiveAir | null>(null)
  const [status, setStatus] = useState<Status>("locating")
  const [message, setMessage] = useState("AeroHealth uses your device location to fetch live air-quality readings for exactly where you are.")
  const [notice, setNotice] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [now, setNow] = useState(Date.now())
  const [profile, setProfile] = useState<string[]>(["Asthma"])
  const [threshold, setThreshold] = useState(100)
  const req = useRef(0)
  const hasData = useRef(false)

  const loadAt = useCallback(async (lat: number, lon: number, place: { name: string; region: string; country: string }, source: Source, accuracy?: number) => {
    const id = ++req.current
    if (!hasData.current) setStatus("loading")
    setRefreshing(true)
    try {
      const live = await fetchLiveAir(lat, lon, place, source, accuracy)
      if (id !== req.current) return
      setData(live)
      hasData.current = true
      setStatus("ready")
    } catch {
      if (id !== req.current) return
      if (!hasData.current) {
        setStatus("error")
        setMessage("We couldn't reach the live air-quality service. Check your connection and try again.")
      }
    } finally {
      if (id === req.current) setRefreshing(false)
    }
  }, [])

  const locateDevice = useCallback(async () => {
    if (!hasData.current) setStatus("locating")
    setRefreshing(true)
    try {
      const pos = await getDevicePosition()
      const { latitude, longitude, accuracy } = pos.coords
      const place = await reverseGeocode(latitude, longitude)
      setNotice(null)
      await loadAt(latitude, longitude, place, "gps", accuracy)
    } catch (err) {
      const denied = (err as GeolocationPositionError)?.code === 1
      try {
        const ip = await ipLocate()
        setNotice(denied ? "Location access is off — showing your approximate area. Tap to use precise location." : "Precise location unavailable — showing your approximate area.")
        await loadAt(ip.lat, ip.lon, ip, "ip")
      } catch {
        setRefreshing(false)
        if (!hasData.current) {
          setStatus("denied")
          setMessage(denied ? "Location access was declined. Enable it in your browser settings, or search a place instead." : "We couldn't determine your location. Try again or search a place.")
        }
      }
    }
  }, [loadAt])

  useEffect(() => { locateDevice() }, [locateDevice])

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

  const refresh = () => {
    if (!data) return
    if (data.source === "search") loadAt(data.lat, data.lon, data, "search")
    else locateDevice()
  }
  const pickPlace = (p: Place) => { setNotice(null); loadAt(p.lat, p.lon, p, "search") }
  const toggleProfile = (p: string) => setProfile((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))

  const cat = getCategory(data?.aqi ?? 20)
  const alerts = data ? buildAlerts(data, threshold) : []
  const mins = data ? Math.floor((now - data.fetchedAt) / 60000) : 0
  const updatedLabel = refreshing ? "Updating…" : mins < 1 ? "Updated just now" : `Updated ${mins} min ago`

  return (
    <main className="relative min-h-screen bg-background" data-oid="aba168a71a" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" data-oid="991d81eeed">
        <div className="absolute inset-0 transition-[background] duration-1000" style={{ background: `radial-gradient(120% 60% at 50% -5%, ${cat.color}55 0%, transparent 65%)` }} data-oid="c6195dd7f5" data-oid-style-dynamic="background" />
        <div className="absolute -bottom-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" data-oid="91039e5449" />
        <div className="grain absolute inset-0 opacity-60" data-oid="59427a6679" />
      </div>

      <div key={data ? tab : "gate"} className="relative mx-auto w-full max-w-[430px] animate-fade-in pb-36 pt-14" data-oid="7d04c75067" data-oid-text-editable="false" data-oid-text-source="expression:9a0f97ee7b29|expression:4919a12fa1c9|expression:b112eac4826d|expression:000b5e5e283f|expression:e7191c590c51|expression:c5e6b71a49b8|expression:e8bb1c2bdcd5">
        {!data && status !== "ready" && (
          <LocationGate status={status === "ready" ? "loading" : status} message={message} onAllow={locateDevice} onSearch={() => setSheet(true)} />
        )}
        {data && notice && tab === "home" && (
          <button type="button" onClick={locateDevice} className="mx-4 mb-3 w-[calc(100%-2rem)] rounded-[14px] bg-white/10 px-4 py-2.5 text-left text-[13px] leading-5 text-foreground/75 ring-1 ring-white/10" data-oid="4217dd8d54">
            {notice}
          </button>
        )}
        {data && tab === "home" && (
          <HomeScreen
            data={data}
            profile={profile}
            updatedLabel={updatedLabel}
            refreshing={refreshing}
            unread={alerts.length}
            onOpenLocation={() => setSheet(true)}
            onOpenAlerts={() => setTab("alerts")}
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
