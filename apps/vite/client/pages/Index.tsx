import { useEffect, useState } from "react"
import { AlertsScreen, buildAlerts } from "../components/AlertsScreen"
import { BottomNav, type Tab } from "../components/BottomNav"
import { CitySheet } from "../components/CitySheet"
import { HomeScreen } from "../components/HomeScreen"
import { LearnScreen } from "../components/LearnScreen"
import { MapScreen } from "../components/MapScreen"
import { TrendsScreen } from "../components/TrendsScreen"
import { CITIES, getCategory } from "../lib/aqi"

export default function Index() {
  const [tab, setTab] = useState<Tab>("home")
  const [cityId, setCityId] = useState("accra")
  const [sheet, setSheet] = useState(false)
  const [drift, setDrift] = useState(0)
  const [lastUpdate, setLastUpdate] = useState(Date.now())
  const [now, setNow] = useState(Date.now())
  const [profile, setProfile] = useState<string[]>(["Asthma"])
  const [threshold, setThreshold] = useState(100)

  const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0]
  const aqi = Math.max(1, city.aqi + drift)
  const cat = getCategory(aqi)
  const alerts = buildAlerts(city, threshold)

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    const live = setInterval(() => {
      setDrift(Math.round(Math.random() * 6 - 3))
      setLastUpdate(Date.now())
    }, 15000)
    return () => { clearInterval(t); clearInterval(live) }
  }, [])

  useEffect(() => { window.scrollTo({ top: 0 }) }, [tab])

  const refresh = () => {
    setDrift(Math.round(Math.random() * 6 - 3))
    setLastUpdate(Date.now())
  }
  const pickCity = (id: string) => { setCityId(id); setDrift(0); setLastUpdate(Date.now()) }
  const toggleProfile = (p: string) => setProfile((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))

  return (
    <main className="relative min-h-screen bg-background" data-oid="7c9db281d7" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" data-oid="e9bdaea37c">
        <div className="absolute -left-32 -top-32 size-[420px] rounded-full blur-3xl transition-colors duration-700" style={{ backgroundColor: cat.color, opacity: 0.16 }} data-oid="0bc0ef221e" data-oid-style-dynamic="backgroundColor" />
        <div className="absolute -right-40 top-1/3 size-[380px] rounded-full bg-accent/25 blur-3xl" data-oid="f7a1b2b07b" />
        <div className="grain absolute inset-0" data-oid="eb204b2131" />
      </div>
      <div key={tab} className="relative mx-auto w-full max-w-[430px] animate-fade-in pb-36 pt-14" data-oid="82251dc84d" data-oid-text-editable="false" data-oid-text-source="expression:284a2f282007|expression:10ab9b67cedc|expression:25d3c45adf68|expression:4b58441e42fa|expression:6c620dc4ed13">
        {tab === "home" && (
          <HomeScreen
            city={city}
            aqi={aqi}
            profile={profile}
            secondsAgo={Math.floor((now - lastUpdate) / 1000)}
            unread={alerts.length}
            onOpenCities={() => setSheet(true)}
            onOpenAlerts={() => setTab("alerts")}
            onRefresh={refresh}
          />
        )}
        {tab === "map" && <MapScreen key={city.id} city={city} onOpenCities={() => setSheet(true)} />}
        {tab === "trends" && <TrendsScreen city={city} onPickCity={pickCity} />}
        {tab === "learn" && <LearnScreen />}
        {tab === "alerts" && (
          <AlertsScreen city={city} alerts={alerts} profile={profile} onToggleProfile={toggleProfile} threshold={threshold} onThreshold={setThreshold} />
        )}
      </div>
      <BottomNav tab={tab} onChange={setTab} />
      <CitySheet open={sheet} currentId={cityId} onSelect={pickCity} onClose={() => setSheet(false)} />
    </main>
  )
}
