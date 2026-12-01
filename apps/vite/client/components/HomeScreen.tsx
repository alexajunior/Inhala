import {
  AppWindow, Baby, Bell, Bike, Droplets, Fan, HeartPulse, LocateFixed, Navigation, RefreshCw, Shield, Sparkles, Sun, Thermometer, Wind,
} from "lucide-react"
import { getCategory, getRecommendations, hourLabels, POLLUTANT_META, type Recommendation } from "../lib/aqi"
import type { LiveAir } from "../lib/live"

type Props = {
  data: LiveAir
  profile: string[]
  updatedLabel: string
  refreshing: boolean
  unread: number
  onOpenLocation: () => void
  onOpenAlerts: () => void
  onRefresh: () => void
}

const ICONS: Record<Recommendation["icon"], typeof Bike> = {
  run: Bike, window: AppWindow, mask: Shield, purifier: Fan, heart: HeartPulse, child: Baby,
}
const LEVEL_TEXT = { ok: "Safe", caution: "Caution", avoid: "Avoid" }
const LEVEL_COLOR = { ok: "#30D158", caution: "#FFD60A", avoid: "#FF453A" }

export function HomeScreen({ data, profile, updatedLabel, refreshing, unread, onOpenLocation, onOpenAlerts, onRefresh }: Props) {
  const cat = getCategory(data.aqi)
  const recs = getRecommendations(data.aqi, profile)
  const hours = hourLabels(data.hourly.length)
  const best = data.hourly.reduce((b, v, i) => (v < data.hourly[b] ? i : b), 0)
  const pos = Math.min(data.aqi / 300, 1) * 100

  return (
    <div className="flex flex-col gap-3 px-4" data-oid="48060a4642" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <header className="flex items-center justify-between" data-oid="ec17b2b92e">
        <button type="button" onClick={onRefresh} aria-label="Refresh" className="flex size-10 items-center justify-center rounded-full text-foreground/80 ring-1 ring-white/10 glass active:scale-95" data-oid="865d14815f">
          <RefreshCw className={refreshing ? "size-4 animate-spin" : "size-4"} data-oid="40ef3e47f7" data-oid-classname-dynamic="true" />
        </button>
        <button type="button" onClick={onOpenAlerts} aria-label="Alerts" className="relative flex size-10 items-center justify-center rounded-full text-foreground/80 ring-1 ring-white/10 glass active:scale-95" data-oid="d1401197ac" data-oid-text-editable="false">
          <Bell className="size-4" data-oid="120bb98ae4" />
          {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex size-[18px] items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-white" data-oid="6415e8a670">{unread}</span>}
        </button>
      </header>

      <section className="flex flex-col items-center pb-4 pt-2 text-center" data-oid="61f3ac5492">
        <button type="button" onClick={onOpenLocation} className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-foreground/70 active:opacity-60" data-oid="54ec4f93ae" data-oid-text-editable="false" data-oid-text-source="expression:e10b093ab8f9|expression:bf5eaf659a71">
          {data.source === "gps" ? <Navigation className="size-3 fill-current" data-oid="e677375dff" /> : <LocateFixed className="size-3.5" data-oid="b4ec5c0c2f" />}
          {data.source === "gps" ? "My Location" : data.source === "ip" ? "Approximate Location" : "Selected Place"}
        </button>
        <h1 className="mt-1 text-[34px] font-normal leading-tight tracking-tight" data-oid="4f0ac8f84d">{data.name}</h1>
        <p className="text-[96px] font-thin leading-[1] tracking-[-0.04em] tabular" data-oid="d39356f218">{data.aqi}</p>
        <p className="text-xl font-semibold" style={{ color: cat.color }} data-oid="7b6506603d" data-oid-style-dynamic="color">{cat.label}</p>
        <p className="mt-1 text-[15px] font-medium text-foreground/70" data-oid="6aacd7a9cd" data-oid-text-editable="false" data-oid-text-source="text|expression:8c9072184ef4|text|expression:b8e78380e18f|text">Main pollutant {data.main} · {data.temp}°</p>
      </section>

      <section className="rounded-[22px] p-4 ring-1 ring-white/10 glass" data-oid="0246a20d1c">
        <div className="flex items-center justify-between" data-oid="9971bda53c">
          <h2 className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-foreground/55" data-oid="3dd057aa5d">
            <Wind className="size-3.5" data-oid="7457df1907" />
            Air Quality
          </h2>
          <span className="text-[12px] font-medium text-foreground/45" data-oid="417f1add1c">{updatedLabel}</span>
        </div>
        <p className="mt-2 text-[22px] font-semibold leading-tight" data-oid="53a31657f2" data-oid-text-editable="false" data-oid-text-source="expression:093b6c76cd49|text|expression:b9cfc79bb8f0">{data.aqi} — {cat.short}</p>
        <p className="mt-1 text-[15px] leading-6 text-foreground/75" data-oid="368692b78b">{cat.advice}</p>
        <div className="relative mt-4 h-1.5 rounded-full bg-[linear-gradient(90deg,#30D158_0%,#FFD60A_22%,#FF9F0A_40%,#FF453A_58%,#BF5AF2_78%,#8E2443_100%)]" data-oid="c453910f97">
          <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_3px_rgba(0,0,0,0.45)] transition-[left] duration-700" style={{ left: `${pos}%` }} data-oid="4264f869c5" data-oid-style-dynamic="left" />
        </div>
      </section>

      <section className="rounded-[22px] py-4 ring-1 ring-white/10 glass" data-oid="50a42ff876">
        <h2 className="px-4 text-[13px] font-medium text-foreground/70" data-oid="f3974dc3dd" data-oid-text-editable="false" data-oid-text-source="text|expression:63b3d77339e1|text|expression:66ea39bff425">Cleanest air around {hours[best]} · AQI {data.hourly[best]}</h2>
        <div className="mx-4 mt-3 h-px bg-white/10" data-oid="ab68d86bb3" />
        <ol className="no-scrollbar mt-3 flex gap-1 overflow-x-auto px-3" data-oid="c282916f03">
          {data.hourly.map((v, index) => (
            <li key={index} data-index={index} className="flex min-w-[52px] flex-col items-center gap-2.5 py-1" data-oid="27ebf64ccd" data-oid-shared="true" data-oid-instance-targetable="true">
              <span className="text-[13px] font-semibold text-foreground/80" data-oid="c5e9219082" data-oid-shared="true" data-oid-instance-targetable="true">{hours[index]}</span>
              <span className="size-2.5 rounded-full" style={{ backgroundColor: getCategory(v).color }} data-oid="a9dae6057c" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor" />
              <span className="text-[17px] font-medium tabular" data-oid="32d0193bbc" data-oid-shared="true" data-oid-instance-targetable="true">{v}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid grid-cols-2 gap-3" data-oid="c8656b7c46">
        {POLLUTANT_META.map((p, index) => {
          const v = data.pollutants[p.key]
          const ratio = v / p.limit
          const color = ratio <= 1 ? "#30D158" : ratio <= 2 ? "#FFD60A" : ratio <= 4 ? "#FF9F0A" : "#FF453A"
          return (
            <div key={p.key} data-index={index} className="flex aspect-[1.25] flex-col rounded-[22px] p-4 ring-1 ring-white/10 glass" data-oid="432e258fc0" data-oid-shared="true" data-oid-instance-targetable="true">
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-foreground/55" data-oid="0b2d852686" data-oid-shared="true" data-oid-instance-targetable="true">{p.label}</h3>
              <p className="mt-1 text-[28px] font-normal leading-none tabular" data-oid="557c58a2d2" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:7a38d8cbd20d|element:span">{v}<span className="ml-1 text-[12px] text-foreground/50" data-oid="7683b3cdca" data-oid-shared="true" data-oid-instance-targetable="true">{p.unit}</span></p>
              <p className="mt-auto text-[12px] text-foreground/60" data-oid="24486872a9" data-oid-shared="true" data-oid-instance-targetable="true">{ratio <= 1 ? "Within WHO limit" : `${ratio.toFixed(1)}× WHO limit`}</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" data-oid="7655bd419c" data-oid-shared="true" data-oid-instance-targetable="true">
                <div className="h-full rounded-full" style={{ width: `${Math.min(ratio / 4, 1) * 100}%`, backgroundColor: color }} data-oid="e3626169f7" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width,backgroundColor" />
              </div>
            </div>
          )
        })}
      </section>

      <section className="grid grid-cols-4 gap-2 rounded-[22px] p-3 ring-1 ring-white/10 glass" data-oid="27e45ff302">
        <div className="flex flex-col items-center gap-1 py-1" data-oid="475f96d2db">
          <Thermometer className="size-4 text-foreground/55" data-oid="1b14b8c2dd" />
          <p className="text-[17px] font-medium tabular" data-oid="0f1ee88a48" data-oid-text-editable="false" data-oid-text-source="expression:b8e78380e18f|text">{data.temp}°</p>
          <p className="text-[11px] text-foreground/50" data-oid="a542ddb808">Temp</p>
        </div>
        <div className="flex flex-col items-center gap-1 py-1" data-oid="85d07e6ad4">
          <Droplets className="size-4 text-foreground/55" data-oid="37213db921" />
          <p className="text-[17px] font-medium tabular" data-oid="81f0913289" data-oid-text-editable="false" data-oid-text-source="expression:d3fde9c37f6a|text">{data.humidity}%</p>
          <p className="text-[11px] text-foreground/50" data-oid="236713ce59">Humidity</p>
        </div>
        <div className="flex flex-col items-center gap-1 py-1" data-oid="4403d7efa7">
          <Wind className="size-4 text-foreground/55" data-oid="17e8799559" />
          <p className="text-[17px] font-medium tabular" data-oid="0c2f112973">{data.wind}</p>
          <p className="text-[11px] text-foreground/50" data-oid="ad6b3ad0df">km/h</p>
        </div>
        <div className="flex flex-col items-center gap-1 py-1" data-oid="52da93f7b0">
          <Sun className="size-4 text-foreground/55" data-oid="e98a597a7c" />
          <p className="text-[17px] font-medium tabular" data-oid="95f0465292">{data.uv}</p>
          <p className="text-[11px] text-foreground/50" data-oid="0e136bb2a0">UV</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-[22px] ring-1 ring-white/10 glass" data-oid="39c7d2b2c3">
        <div className="flex items-center gap-2 px-4 pb-2 pt-4" data-oid="ac17a63b33">
          <Sparkles className="size-4 text-accent" data-oid="5983777e9f" />
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-foreground/55" data-oid="165ab126cc">Health Coach</h2>
        </div>
        <ul data-oid="5cda39f07c">
          {recs.map((r, index) => {
            const Icon = ICONS[r.icon]
            return (
              <li key={r.id} data-index={index} className="flex items-center gap-3 border-t border-white/10 px-4 py-3 first:border-t-0" data-oid="3cd3f0c61b" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white/10" data-oid="38d8ce0463" data-oid-shared="true" data-oid-instance-targetable="true">
                  <Icon className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1" data-oid="4b822edca8" data-oid-shared="true" data-oid-instance-targetable="true">
                  <h3 className="text-[15px] font-semibold" data-oid="e7a4f7722c" data-oid-shared="true" data-oid-instance-targetable="true">{r.title}</h3>
                  <p className="text-[13px] leading-5 text-foreground/60" data-oid="fcb0fe006f" data-oid-shared="true" data-oid-instance-targetable="true">{r.detail}</p>
                </div>
                <span className="text-[12px] font-semibold" style={{ color: LEVEL_COLOR[r.level] }} data-oid="55e3615935" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="color">{LEVEL_TEXT[r.level]}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <p className="px-2 pt-2 text-center text-[11px] leading-4 text-foreground/40" data-oid="cf93c3ebc5" data-oid-text-editable="false" data-oid-text-source="text|expression:9cf1482d77c9|text|expression:e432f667f181|expression:6815aa7620fc">
        Live data from Open-Meteo (Copernicus CAMS) for {data.lat.toFixed(3)}, {data.lon.toFixed(3)}{data.accuracy ? ` · ±${Math.round(data.accuracy)} m` : ""}
      </p>
    </div>
  )
}
