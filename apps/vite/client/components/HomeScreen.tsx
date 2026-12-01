import {
  AppWindow, Baby, Bell, Bike, ChevronDown, Clock, Droplets, Fan, HeartPulse, MapPin, RefreshCw, Shield, Sun, Thermometer, Wind, ArrowRight, CheckCircle2, PlayCircle,
} from "lucide-react"
import { AqiGauge } from "./AqiGauge"
import { BreathBudget } from "./BreathBudget"
import { LocationGate, type LocState } from "./LocationGate"
import { getCategory, getRecommendations, hourLabels, POLLUTANT_META, type Recommendation } from "../lib/aqi"
import type { LiveAir } from "../lib/live"

type Props = {
  data: LiveAir | null
  locState: LocState
  profile: string[]
  updatedLabel: string
  refreshing: boolean
  unread: number
  onOpenLocation: () => void
  onEnableLocation: () => void
  frameBlocked?: boolean
  onOpenAlerts: () => void
  onReplayIntro?: () => void
  onRefresh: () => void
}

const ICONS: Record<Recommendation["icon"], typeof Bike> = {
  run: Bike, window: AppWindow, mask: Shield, purifier: Fan, heart: HeartPulse, child: Baby,
}

export function HomeScreen({ data, locState, frameBlocked, profile, updatedLabel, refreshing, unread, onOpenLocation, onEnableLocation, onOpenAlerts, onReplayIntro, onRefresh }: Props) {
  return (
    <div className="flex flex-col gap-4 px-5 lg:gap-6 lg:px-0" data-oid="50064c054c" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
      <header className="flex items-center justify-between" data-oid="65f500fa3e">
        <button type="button" onClick={onOpenLocation} className="flex max-w-[70%] items-center gap-2 rounded-full bg-card/80 py-2 pl-3 pr-4 shadow-sm ring-1 ring-border backdrop-blur active:scale-95" data-oid="3c883cd64f">
          <MapPin className="size-4 shrink-0 text-primary" data-oid="8685dba18f" />
          <span className="truncate font-display text-base font-semibold" data-oid="bca7a03644">{data ? data.name : "Locating…"}</span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" data-oid="40ef3e47f7" />
        </button>
        <div className="flex items-center gap-2" data-oid="a4165b7c83">
        <button type="button" onClick={onReplayIntro} aria-label="Play the air pollution tips and Inhala intro" className="flex size-11 items-center justify-center rounded-full bg-card/80 text-primary ring-1 ring-border backdrop-blur active:scale-95" data-oid="c17b1ffb73">
          <PlayCircle className="size-5" data-oid="5e9485d885" />
        </button>
        <button type="button" onClick={onOpenAlerts} aria-label="Alerts" className="relative flex size-11 items-center justify-center rounded-full bg-card/80 ring-1 ring-border backdrop-blur active:scale-95" data-oid="d1401197ac" data-oid-text-editable="false">
          <Bell className="size-5" data-oid="120bb98ae4" />
          {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-destructive font-mono text-[10px] font-bold text-white" data-oid="6415e8a670">{unread}</span>}
        </button>
        </div>
      </header>

      <LocationGate state={locState} frameBlocked={frameBlocked} accuracy={data?.accuracy} onEnable={onEnableLocation} onSearch={onOpenLocation} />

      {!data ? <Skeleton /> : <Dashboard data={data} profile={profile} updatedLabel={updatedLabel} refreshing={refreshing} onRefresh={onRefresh} />}
    </div>
  )
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-4" data-oid="991ac3be0c" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="h-[380px] animate-pulse rounded-[32px] bg-card ring-1 ring-border" data-oid="58629e2d54" />
      <div className="grid grid-cols-3 gap-2" data-oid="0246a20d1c">
        <div className="h-24 animate-pulse rounded-2xl bg-card ring-1 ring-border" data-oid="9971bda53c" />
        <div className="h-24 animate-pulse rounded-2xl bg-card ring-1 ring-border" data-oid="b2dd6ba0a6" />
        <div className="h-24 animate-pulse rounded-2xl bg-card ring-1 ring-border" data-oid="ce97617ae8" />
      </div>
      <p className="text-center font-mono text-[11px] text-muted-foreground" data-oid="e8f09da161">Waiting for your location to read the live air…</p>
    </div>
  )
}

function Dashboard({ data, profile, updatedLabel, refreshing, onRefresh }: { data: LiveAir; profile: string[]; updatedLabel: string; refreshing: boolean; onRefresh: () => void }) {
  const cat = getCategory(data.aqi)
  const recs = getRecommendations(data.aqi, profile)
  const change = [...recs.filter((r) => r.level === "avoid"), ...recs.filter((r) => r.level === "caution")]
  const keep = recs.filter((r) => r.level === "ok")
  const hours = hourLabels(data.hourly.length)
  const best = data.hourly.reduce((b, v, i) => (v < data.hourly[b] ? i : b), 0)

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <section className="relative overflow-hidden rounded-[32px] bg-card p-5 shadow-[0_24px_60px_-30px_rgba(10,60,50,0.45)] ring-1 ring-border lg:col-span-5" data-oid="a085c8b9f4">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full blur-3xl" style={{ backgroundColor: cat.color, opacity: 0.22 }} data-oid="24e58b988c" data-oid-style-dynamic="backgroundColor" />
        <div className="relative flex items-center justify-between" data-oid="b5f61cfc8d">
          <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="b92caf7ff6">
            <span className="live-dot size-1.5 rounded-full bg-destructive" data-oid="20bc277f0b" />
            Live
          </p>
          <button type="button" onClick={onRefresh} className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-mono text-[11px] text-muted-foreground active:scale-95" data-oid="74ab0d90d1" data-oid-text-editable="false">
            <RefreshCw className={refreshing ? "size-3 animate-spin" : "size-3"} data-oid="701999989d" data-oid-classname-dynamic="true" />
            {updatedLabel}
          </button>
        </div>
        <div className="relative mx-auto mt-2 max-w-[280px]" data-oid="07d19605cd">
          <AqiGauge aqi={data.aqi} color={cat.color} />
          <div className="absolute inset-0 flex flex-col items-center justify-center" data-oid="829f4dd2a6">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground" data-oid="8c7395e6cb">Exposure</span>
            <span className="font-display text-[76px] font-extrabold leading-[0.95] tracking-tight" style={{ color: cat.color }} data-oid="292a5fb2a5" data-oid-style-dynamic="color">{data.aqi}</span>
          </div>
        </div>
        <div className="relative mt-3 flex flex-col items-center text-center" data-oid="fd7b50398a">
          <h1 className="font-display text-2xl font-bold tracking-tight" data-oid="75b8db2661">{cat.label}</h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground" data-oid="a9a33c83f4" data-oid-text-editable="false" data-oid-text-source="text|expression:8c9072184ef4">Main pollutant · {data.main}</p>
          <p className="mt-3 text-sm leading-6 text-foreground/80" data-oid="ebfc281a34">{cat.advice}</p>
        </div>
        <div className="relative mt-5 grid grid-cols-4 gap-2" data-oid="d2e5926f9e">
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted/70 py-3" data-oid="f8d1b16309">
            <Thermometer className="size-4 text-primary" data-oid="c8e17e2f2d" />
            <p className="font-mono text-sm font-bold" data-oid="917251d81d" data-oid-text-editable="false" data-oid-text-source="expression:b8e78380e18f|text">{data.temp}°</p>
            <p className="text-[10px] text-muted-foreground" data-oid="f4e3686dfe">Temp</p>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted/70 py-3" data-oid="06e6c4d52a">
            <Droplets className="size-4 text-primary" data-oid="da519da951" />
            <p className="font-mono text-sm font-bold" data-oid="e88ed32ace" data-oid-text-editable="false" data-oid-text-source="expression:d3fde9c37f6a|text">{data.humidity}%</p>
            <p className="text-[10px] text-muted-foreground" data-oid="22b0f3f665">Humidity</p>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted/70 py-3" data-oid="0529f95b7c">
            <Wind className="size-4 text-primary" data-oid="b29f0ad063" />
            <p className="font-mono text-sm font-bold" data-oid="bcc7f91efd">{data.wind}</p>
            <p className="text-[10px] text-muted-foreground" data-oid="ea6a4da2f6">km/h</p>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted/70 py-3" data-oid="26f0724ad2">
            <Sun className="size-4 text-primary" data-oid="cdbc693d6b" />
            <p className="font-mono text-sm font-bold" data-oid="454ff3e1c4">{data.uv}</p>
            <p className="text-[10px] text-muted-foreground" data-oid="d8bb697d3f">UV</p>
          </div>
        </div>
      </section>

      <section className="lg:col-span-7" data-oid="4b5986b48a">
        <div className="flex items-baseline justify-between" data-oid="7d9be07866">
          <h2 className="font-display text-xl font-bold" data-oid="6b93cad41c">Pollutants</h2>
          <p className="font-mono text-[11px] text-muted-foreground" data-oid="aa2c342684">vs WHO limit</p>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2" data-oid="86ebf37375">
          {POLLUTANT_META.map((p, index) => {
            const v = data.pollutants[p.key]
            const ratio = v / p.limit
            const color = ratio <= 1 ? "#2FA36B" : ratio <= 2 ? "#D9A21B" : ratio <= 4 ? "#EC7A33" : "#E0453F"
            return (
              <div key={p.key} data-index={index} className="flex flex-col items-center rounded-2xl bg-card p-3 text-center ring-1 ring-border" data-oid="7ac49a133f" data-oid-shared="true" data-oid-instance-targetable="true">
                <div className="relative size-[72px]" data-oid="f23efd4295" data-oid-shared="true" data-oid-instance-targetable="true">
                  <svg viewBox="0 0 72 72" className="size-full -rotate-90" aria-hidden="true" data-oid="1735c5fcb1" data-oid-shared="true" data-oid-instance-targetable="true">
                    <circle cx="36" cy="36" r="30" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="7" />
                    <circle cx="36" cy="36" r="30" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.max(2, Math.min(ratio / 2, 1) * 100)} 100`} style={{ transition: "stroke-dasharray 900ms cubic-bezier(.16,1,.3,1)" }} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center" data-oid="e7a4f7722c" data-oid-shared="true" data-oid-instance-targetable="true">
                    <span className="font-display text-base font-bold leading-none" data-oid="3113250544" data-oid-shared="true" data-oid-instance-targetable="true">{v}</span>
                    <span className="text-[8px] text-muted-foreground" data-oid="c7f276ebde" data-oid-shared="true" data-oid-instance-targetable="true">{p.unit}</span>
                  </div>
                </div>
                <h3 className="mt-1.5 font-mono text-[11px] font-bold" data-oid="bfe6d3fa51" data-oid-shared="true" data-oid-instance-targetable="true">{p.label}</h3>
                <p className="text-[10px] font-semibold" style={{ color }} data-oid="b2857edec2" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="color">{ratio <= 1 ? `${Math.round(ratio * 100)}% of limit` : `${ratio.toFixed(1)}× limit`}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="rounded-[28px] bg-card p-5 ring-1 ring-border lg:col-span-7" data-oid="036fd43662">
        <div className="flex items-center justify-between" data-oid="2004ba7ade">
          <h2 className="font-display text-xl font-bold" data-oid="e3a8f1816d">Next 12 hours</h2>
          <p className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 font-mono text-[11px] font-bold text-primary" data-oid="27a10cabd6" data-oid-text-editable="false">
            <Clock className="size-3" data-oid="302af27eab" />
            Best {hours[best]}
          </p>
        </div>
        <ol className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1" data-oid="121613874b">
          {data.hourly.map((v, index) => (
            <li key={index} data-index={index} className="flex min-w-[48px] flex-col items-center gap-2" data-oid="23608a0468" data-oid-shared="true" data-oid-instance-targetable="true">
              <div className="flex h-20 w-8 items-end overflow-hidden rounded-full bg-muted" data-oid="be2567f9df" data-oid-shared="true" data-oid-instance-targetable="true">
                <div className="w-full rounded-full" style={{ height: `${Math.max(12, Math.min(v / 200, 1) * 100)}%`, backgroundColor: getCategory(v).color }} data-oid="10160f83cc" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="height,backgroundColor" />
              </div>
              <span className="font-mono text-xs font-bold" data-oid="1913ce4dc5" data-oid-shared="true" data-oid-instance-targetable="true">{v}</span>
              <span className="text-[10px] text-muted-foreground" data-oid="fadb66c35c" data-oid-shared="true" data-oid-instance-targetable="true">{hours[index]}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="lg:col-span-5">
        <BreathBudget data={data} />
      </div>

      <section className="relative overflow-hidden rounded-[28px] bg-card p-5 text-foreground ring-1 ring-border shadow-[0_24px_60px_-34px_rgba(10,60,50,0.35)] lg:col-span-12" data-oid="80adefde4c" data-oid-text-editable="false" data-oid-text-source="element:div|element:h2|element:p|element:p|expression:6735b3f6d7e9|expression:3acfdf4e241b">
        <div className="pointer-events-none absolute -bottom-16 -left-10 size-48 rounded-full bg-accent/25 blur-3xl" data-oid="2049146b1b" />
        <h2 className="relative flex items-center gap-2 font-display text-xl font-bold" data-oid="15fd5f6f94">
          <HeartPulse className="size-5 text-primary" data-oid="1c49c70565" />
          Health coach
        </h2>
        <p className="relative mt-1 text-xs text-muted-foreground" data-oid="4ae575fe84" data-oid-text-editable="false" data-oid-text-source="text|expression:1118e25da7db|text|expression:093b6c76cd49|text">Tailored to {profile.length ? profile.join(", ").toLowerCase() : "you"} · {data.aqi} AQI now</p>
        <p className="relative mt-3 font-display text-lg font-bold leading-snug" data-oid="f28674e960">{change.length === 0 ? "You're all set. Keep your routine going today." : `${change.length} ${change.length === 1 ? "change" : "changes"} will protect you today.`}</p>

        {change.length > 0 && (
          <div className="relative mt-4" data-oid="cb2c0b2309">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary" data-oid="65fe06dc4f">Do this instead</h3>
            <ol className="mt-2 flex flex-col gap-2 lg:grid lg:grid-cols-2" data-oid="f4fc857057">
              {change.map((r, index) => {
                const Icon = ICONS[r.icon]
                return (
                  <li key={r.id} data-index={index} className="flex items-start gap-3 rounded-2xl bg-secondary p-3" data-oid="3b53fe2036" data-oid-shared="true" data-oid-instance-targetable="true">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="f3a6852e17" data-oid-shared="true" data-oid-instance-targetable="true">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1" data-oid="f82fccd782" data-oid-shared="true" data-oid-instance-targetable="true">
                      <h4 className="text-sm font-semibold" data-oid="983fa579b7" data-oid-shared="true" data-oid-instance-targetable="true">{r.title}</h4>
                      <p className="mt-0.5 flex items-start gap-1 text-[13px] leading-5 text-foreground/85" data-oid="89ae320261" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false">
                        <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-primary" data-oid="e3c529a187" data-oid-shared="true" data-oid-instance-targetable="true" />
                        {r.detail}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        )}

        {keep.length > 0 && (
          <div className="relative mt-4" data-oid="f8ef9ff326">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="b7fcdb6ad9">Good to continue</h3>
            <ul className="mt-2 flex flex-col divide-y divide-border rounded-2xl bg-muted/60" data-oid="efbfff798d">
              {keep.map((r, index) => (
                <li key={r.id} data-index={index} className="flex items-start gap-3 px-3 py-2.5" data-oid="bc9297772f" data-oid-shared="true" data-oid-instance-targetable="true">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" data-oid="c4208b6754" data-oid-shared="true" data-oid-instance-targetable="true" />
                  <p className="text-[13px] leading-5" data-oid="bc19b767ba" data-oid-shared="true" data-oid-instance-targetable="true"><span className="font-semibold" data-oid="4506f48421" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:9f0545ad260f|text">{r.title}:</span> <span className="text-muted-foreground" data-oid="bf7bb9d11e" data-oid-shared="true" data-oid-instance-targetable="true">{r.detail}</span></p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

    </div>
  )
}
