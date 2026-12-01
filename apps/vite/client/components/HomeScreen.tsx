import {
  AppWindow, Baby, Bell, Bike, ChevronDown, Droplets, Fan, HeartPulse, MapPin, RefreshCw, Shield, Sparkles, Sun, Thermometer, Wind,
} from "lucide-react"
import { AqiGauge } from "./AqiGauge"
import { getCategory, getRecommendations, hourLabels, POLLUTANT_META, type City, type Recommendation } from "../lib/aqi"

type Props = {
  city: City
  aqi: number
  profile: string[]
  secondsAgo: number
  unread: number
  onOpenCities: () => void
  onOpenAlerts: () => void
  onRefresh: () => void
}

const ICONS: Record<Recommendation["icon"], typeof Bike> = {
  run: Bike, window: AppWindow, mask: Shield, purifier: Fan, heart: HeartPulse, child: Baby,
}

const LEVEL_TEXT = { ok: "Safe", caution: "Caution", avoid: "Avoid" }
const LEVEL_COLOR = { ok: "#2FA36B", caution: "#D9A21B", avoid: "#E0453F" }

export function HomeScreen({ city, aqi, profile, secondsAgo, unread, onOpenCities, onOpenAlerts, onRefresh }: Props) {
  const cat = getCategory(aqi)
  const recs = getRecommendations(aqi, profile)
  const hours = hourLabels(city.hourly.length)
  const best = city.hourly.reduce((b, v, i) => (v < city.hourly[b] ? i : b), 0)

  return (
    <div className="flex flex-col gap-5 px-5" data-oid="48060a4642" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <header className="flex items-center justify-between" data-oid="ec17b2b92e">
        <button type="button" onClick={onOpenCities} className="flex items-center gap-2 rounded-full bg-card/80 py-2 pl-3 pr-4 shadow-sm ring-1 ring-border backdrop-blur active:scale-95" data-oid="865d14815f">
          <MapPin className="size-4 text-primary" data-oid="40ef3e47f7" />
          <span className="font-display text-base font-semibold" data-oid="28ac98a6f5">{city.name}</span>
          <ChevronDown className="size-4 text-muted-foreground" data-oid="7678f89f00" />
        </button>
        <button type="button" onClick={onOpenAlerts} aria-label="Alerts" className="relative flex size-11 items-center justify-center rounded-full bg-card/80 ring-1 ring-border backdrop-blur active:scale-95" data-oid="c17b1ffb73" data-oid-text-editable="false">
          <Bell className="size-5" data-oid="5e9485d885" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-destructive font-mono text-[10px] font-bold text-white" data-oid="8d209d59b6">{unread}</span>
          )}
        </button>
      </header>

      <section className="relative overflow-hidden rounded-[32px] bg-card p-5 shadow-[0_24px_60px_-30px_rgba(10,60,50,0.45)] ring-1 ring-border" data-oid="506bfd35b8">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full blur-3xl" style={{ backgroundColor: cat.color, opacity: 0.22 }} data-oid="4f0ac8f84d" data-oid-style-dynamic="backgroundColor" />
        <div className="relative flex items-center justify-between" data-oid="d39356f218">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="d1a9355177">US AQI · Live</p>
          <button type="button" onClick={onRefresh} className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-mono text-[11px] text-muted-foreground active:scale-95" data-oid="6cc0459d9b" data-oid-text-editable="false">
            <RefreshCw className="size-3" data-oid="3698aa8b04" />
            {secondsAgo < 5 ? "just now" : `${secondsAgo}s ago`}
          </button>
        </div>
        <div className="relative mx-auto mt-2 max-w-[280px]" data-oid="b2dd6ba0a6">
          <AqiGauge aqi={aqi} color={cat.color} />
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center" data-oid="2014feed33">
            <span className="font-display text-[84px] font-extrabold leading-[0.9] tracking-tight" style={{ color: cat.color }} data-oid="d11813da3f" data-oid-style-dynamic="color">{aqi}</span>
          </div>
        </div>
        <div className="relative mt-3 flex flex-col items-center text-center" data-oid="53a31657f2">
          <h1 className="font-display text-2xl font-bold tracking-tight" data-oid="8bf2558b99">{cat.label}</h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground" data-oid="262d18ae8e" data-oid-text-editable="false" data-oid-text-source="text|expression:42f48014d46f">Main pollutant · {city.main}</p>
          <p className="mt-3 text-sm leading-6 text-foreground/80" data-oid="4264f869c5">{cat.advice}</p>
        </div>
        <div className="relative mt-5 grid grid-cols-4 gap-2" data-oid="538c375382">
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted/70 py-3" data-oid="b5e59c954c">
            <Thermometer className="size-4 text-primary" data-oid="9835d03203" />
            <span className="font-mono text-sm font-bold" data-oid="b9fd7c9b04" data-oid-text-editable="false" data-oid-text-source="expression:b48ae97fa8b1|text">{city.temp}°</span>
            <span className="text-[10px] text-muted-foreground" data-oid="94e1a5fb1c">Temp</span>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted/70 py-3" data-oid="c260963b56">
            <Droplets className="size-4 text-primary" data-oid="27ebf64ccd" />
            <span className="font-mono text-sm font-bold" data-oid="477997fe53" data-oid-text-editable="false" data-oid-text-source="expression:8083cd2956ce|text">{city.humidity}%</span>
            <span className="text-[10px] text-muted-foreground" data-oid="20bc277f0b">Humidity</span>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted/70 py-3" data-oid="b2d059914e">
            <Wind className="size-4 text-primary" data-oid="a44cdb49a2" />
            <span className="font-mono text-sm font-bold" data-oid="701999989d">{city.wind}</span>
            <span className="text-[10px] text-muted-foreground" data-oid="9fa7ad2058">km/h</span>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted/70 py-3" data-oid="a4d1231960">
            <Sun className="size-4 text-primary" data-oid="62c56277e2" />
            <span className="font-mono text-sm font-bold" data-oid="75f8247672">{city.uv}</span>
            <span className="text-[10px] text-muted-foreground" data-oid="f032419035">UV index</span>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden rounded-[28px] bg-primary p-5 text-primary-foreground" data-oid="d7e9ddadad">
        <div className="pointer-events-none absolute -bottom-16 -left-10 size-48 rounded-full bg-accent/30 blur-3xl" data-oid="e95e7bb85f" />
        <div className="relative flex items-center gap-2" data-oid="bebe5da54b">
          <Sparkles className="size-4 text-accent" data-oid="f9948fe907" />
          <h2 className="font-display text-lg font-bold" data-oid="f588f9ce83">AI Health Coach</h2>
        </div>
        <p className="relative mt-1 text-xs text-primary-foreground/70" data-oid="a813d90e02">
          {profile.length ? `Tuned for: ${profile.join(", ")}` : "Add a health profile in Alerts for personal advice"}
        </p>
        <ul className="relative mt-4 flex flex-col gap-2" data-oid="f74d3c944e">
          {recs.map((r, index) => {
            const Icon = ICONS[r.icon]
            return (
              <li key={r.id} data-index={index} className="flex items-start gap-3 rounded-2xl bg-white/10 p-3" data-oid="0194c76181" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15" data-oid="1961e434ca" data-oid-shared="true" data-oid-instance-targetable="true">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1" data-oid="62c15534ce" data-oid-shared="true" data-oid-instance-targetable="true">
                  <div className="flex items-center justify-between gap-2" data-oid="9521aca72c" data-oid-shared="true" data-oid-instance-targetable="true">
                    <h3 className="text-sm font-semibold" data-oid="0540f4d834" data-oid-shared="true" data-oid-instance-targetable="true">{r.title}</h3>
                    <span className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white" style={{ backgroundColor: LEVEL_COLOR[r.level] }} data-oid="afc890391e" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor">{LEVEL_TEXT[r.level]}</span>
                  </div>
                  <p className="mt-0.5 text-xs leading-5 text-primary-foreground/75" data-oid="996a5a303d" data-oid-shared="true" data-oid-instance-targetable="true">{r.detail}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section data-oid="53c063aa86">
        <div className="flex items-end justify-between" data-oid="3f38f237c5">
          <h2 className="font-display text-xl font-bold" data-oid="a225d7273e">Next 12 hours</h2>
          <p className="font-mono text-[11px] text-muted-foreground" data-oid="88f3608e1e" data-oid-text-editable="false" data-oid-text-source="text|expression:63b3d77339e1">Cleanest at {hours[best]}</p>
        </div>
        <ul className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1" data-oid="185cd3392d">
          {city.hourly.map((v, index) => {
            const c = getCategory(v)
            return (
              <li key={index} className="flex w-16 shrink-0 flex-col items-center gap-2 rounded-2xl bg-card py-3 ring-1 ring-border data-[best=true]:ring-2 data-[best=true]:ring-primary" data-best={index === best} data-oid="7ac49a133f" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="font-mono text-[11px] text-muted-foreground" data-oid="e5e1827511" data-oid-shared="true" data-oid-instance-targetable="true">{hours[index]}</span>
                <span className="flex h-16 w-2 flex-col justify-end overflow-hidden rounded-full bg-muted" data-oid="a97749e976" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="block w-full rounded-full" style={{ height: `${Math.min(v / 250, 1) * 100}%`, backgroundColor: c.color }} data-oid="5e136911c5" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="height,backgroundColor" />
                </span>
                <span className="font-mono text-sm font-bold" style={{ color: c.color }} data-oid="8163fdd5a9" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="color">{v}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <section data-oid="3c29f145c1">
        <h2 className="font-display text-xl font-bold" data-oid="6d0cd44c4d">Pollutants</h2>
        <p className="mt-0.5 text-xs text-muted-foreground" data-oid="2004ba7ade">Bars compare to WHO daily guideline</p>
        <ul className="mt-3 grid grid-cols-2 gap-2" data-oid="b936beb921">
          {POLLUTANT_META.map((p, index) => {
            const value = city.pollutants[p.key]
            const ratio = value / p.limit
            const color = ratio <= 1 ? "#2FA36B" : ratio <= 2 ? "#D9A21B" : ratio <= 4 ? "#EC7A33" : "#E0453F"
            return (
              <li key={p.key} data-index={index} className="rounded-2xl bg-card p-3.5 ring-1 ring-border" data-oid="f5223904fc" data-oid-shared="true" data-oid-instance-targetable="true">
                <div className="flex items-baseline justify-between" data-oid="7780fad253" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="font-display text-base font-bold" data-oid="088d850912" data-oid-shared="true" data-oid-instance-targetable="true">{p.label}</span>
                  <span className="font-mono text-[10px] font-bold" style={{ color }} data-oid="391c014681" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:787dcc3b2d17|text" data-oid-style-dynamic="color">{ratio.toFixed(1)}×</span>
                </div>
                <p className="text-[11px] text-muted-foreground" data-oid="d362f6ffea" data-oid-shared="true" data-oid-instance-targetable="true">{p.name}</p>
                <p className="mt-2 font-mono text-lg font-bold" data-oid="a37b29b723" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:f32b67c7e263|element:span">
                  {value}
                  <span className="ml-1 text-[10px] font-normal text-muted-foreground" data-oid="1a68ef6108" data-oid-shared="true" data-oid-instance-targetable="true">{p.unit}</span>
                </p>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted" data-oid="f0068aee77" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="block h-full rounded-full" style={{ width: `${Math.min(ratio / 5, 1) * 100}%`, backgroundColor: color }} data-oid="0fce1537aa" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width,backgroundColor" />
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
