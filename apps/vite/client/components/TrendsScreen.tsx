import { ArrowDownRight, ArrowUpRight, Cigarette } from "lucide-react"
import { useState } from "react"
import { dayLabels, getCategory } from "../lib/aqi"
import type { LiveAir } from "../lib/live"

type Props = { data: LiveAir }

const W = 340
const H = 170

export function TrendsScreen({ data }: Props) {
  const [range, setRange] = useState<"24h" | "7d" | "14d" | "30d">("24h")
  const daily = data.daily ?? data.weekly
  const dates = data.dailyDates ?? []
  const series = range === "24h" ? data.past24 : range === "7d" ? data.weekly : range === "14d" ? daily.slice(-14) : daily.slice(-30)
  const n = series.length
  const fmt = (d?: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "")
  const dateSlice = dates.slice(-n)
  const step = range === "14d" ? 4 : 7
  const labels = range === "24h"
    ? series.map((_, i) => (i === n - 1 ? "Now" : (n - 1 - i) % 6 === 0 ? `-${n - 1 - i}h` : ""))
    : range === "7d"
      ? dayLabels().slice(7 - n)
      : series.map((_, i) => (i === n - 1 ? "Today" : (n - 1 - i) % step === 0 ? fmt(dateSlice[i]) : ""))
  const max = Math.max(60, ...series) * 1.15
  const pts = series.map((v, i) => [16 + (i / Math.max(1, n - 1)) * (W - 32), 12 + (1 - v / max) * (H - 36)] as const)
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")
  const area = pts.length ? `${line} L${pts[n - 1][0]} ${H - 24} L${pts[0][0]} ${H - 24} Z` : ""
  const avg = Math.round(series.reduce((a, b) => a + b, 0) / Math.max(1, n))
  const peak = Math.max(...series)
  const low = Math.min(...series)
  const change = series[n - 1] - series[0]
  const cigs = (data.pollutants.pm25 / 22).toFixed(1)

  return (
    <div className="flex flex-col gap-4 px-4" data-oid="9079417961" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <header data-oid="88cc763da7">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="9a65f3ec03" data-oid-text-editable="false" data-oid-text-source="expression:d7a91f861f50|text">{data.name} · Live history</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight" data-oid="9a8341bfa6">Trends</h1>
      </header>

      <div className="flex rounded-full bg-muted p-1" data-oid="7482916243">
        <button type="button" aria-pressed={range === "24h"} onClick={() => setRange("24h")} className="flex-1 rounded-full py-1.5 text-[13px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="bffcef11c3">24H</button>
        <button type="button" aria-pressed={range === "7d"} onClick={() => setRange("7d")} className="flex-1 rounded-full py-1.5 text-[13px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="49ed5c0a46">7D</button>
        <button type="button" aria-pressed={range === "14d"} onClick={() => setRange("14d")} className="flex-1 rounded-full py-1.5 text-[13px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="af44b80405">2 Weeks</button>
        <button type="button" aria-pressed={range === "30d"} onClick={() => setRange("30d")} className="flex-1 rounded-full py-1.5 text-[13px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="ce70e4225c">Month</button>
      </div>

      <section className="rounded-[22px] p-4 ring-1 ring-border glass" data-oid="5434470951">
        <div className="flex items-baseline justify-between" data-oid="01807f1eb6">
          <p className="text-[28px] font-normal tabular" data-oid="905363d0de" data-oid-text-editable="false" data-oid-text-source="expression:97e77871b5fc|element:span">{avg}<span className="ml-1.5 text-[13px] text-foreground/50" data-oid="7d65ab1f91">avg AQI</span></p>
          <span className="flex items-center gap-0.5 text-[13px] font-semibold" style={{ color: change > 0 ? "#E0453F" : "#2FA36B" }} data-oid="5364b285f7" data-oid-text-editable="false" data-oid-text-source="expression:c3be308924ff|expression:9f27887d72c0" data-oid-style-dynamic="color">
            {change > 0 ? <ArrowUpRight className="size-4" data-oid="edd40056c2" /> : <ArrowDownRight className="size-4" data-oid="89dc7f6fd3" />}
            {Math.abs(change)}
          </span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full" aria-label="AQI chart" data-oid="2a65a8bbf2" data-oid-text-editable="false" data-oid-text-source="element:defs|expression:4a845b2ab4f9|element:path|element:path|expression:8e21bf33576a|expression:55b242e83b07">
          <defs>
            <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[50, 100, 150, 200].filter((v) => v < max).map((v) => {
            const y = 12 + (1 - v / max) * (H - 36)
            return (
              <g key={v}>
                <line x1="16" x2={W - 16} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 4" />
                <text x={W - 14} y={y - 3} textAnchor="end" fill="currentColor" fillOpacity="0.45" fontSize="8">{v}</text>
              </g>
            )
          })}
          <path d={area} fill="url(#area)" />
          <path d={line} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {pts.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={range === "7d" ? 5 : range === "14d" ? 3.6 : range === "30d" ? 2.8 : 2.4} fill={getCategory(series[i]).color} stroke="#fff" strokeWidth="1.5" />
          ))}
          {labels.map((l, i) => (
            <text key={i} x={pts[i]?.[0] ?? 0} y={H - 6} textAnchor="middle" fill="currentColor" fillOpacity="0.55" fontSize="9">{l}</text>
          ))}
        </svg>
      </section>

      <section className="grid grid-cols-3 gap-3" data-oid="f71067ccf4">
        <div className="rounded-[18px] p-3 ring-1 ring-border glass" data-oid="7c18bf33e6">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-foreground/50" data-oid="948ab4368c">Peak</h3>
          <p className="mt-1 text-[22px] tabular" style={{ color: getCategory(peak).color }} data-oid="57bd725a6d" data-oid-style-dynamic="color">{peak}</p>
        </div>
        <div className="rounded-[18px] p-3 ring-1 ring-border glass" data-oid="e5fc41bdae">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-foreground/50" data-oid="ae3ae9bc86">Low</h3>
          <p className="mt-1 text-[22px] tabular" style={{ color: getCategory(low).color }} data-oid="08cfa393de" data-oid-style-dynamic="color">{low}</p>
        </div>
        <div className="rounded-[18px] p-3 ring-1 ring-border glass" data-oid="292b224055">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-foreground/50" data-oid="7e2e097164">Now</h3>
          <p className="mt-1 text-[22px] tabular" style={{ color: getCategory(data.aqi).color }} data-oid="f22def2366" data-oid-style-dynamic="color">{data.aqi}</p>
        </div>
      </section>

      <section className="flex items-center gap-4 rounded-[22px] p-4 ring-1 ring-border glass" data-oid="4d5be5653d">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-accent text-accent-foreground" data-oid="4ca78127c1">
          <Cigarette className="size-6" data-oid="a154db3757" />
        </span>
        <div data-oid="4470e13ffb">
          <h2 className="text-[17px] font-semibold" data-oid="705c874309" data-oid-text-editable="false" data-oid-text-source="text|expression:d47bc0f1f9b2|text">≈ {cigs} cigarettes today</h2>
          <p className="text-[13px] leading-5 text-foreground/60" data-oid="8c78d06913" data-oid-text-editable="false" data-oid-text-source="text|expression:0b7a9e7e8786|text">Breathing {data.pollutants.pm25} µg/m³ of PM2.5 for 24 hours, using Berkeley Earth's 22 µg/m³ = 1 cigarette estimate.</p>
        </div>
      </section>
    </div>
  )
}
