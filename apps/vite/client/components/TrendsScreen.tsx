import { ArrowDownRight, ArrowUpRight, Cigarette, Trophy } from "lucide-react"
import { useState } from "react"
import { CITIES, dayLabels, getCategory, type City } from "../lib/aqi"

type Props = { city: City; onPickCity: (id: string) => void }

const W = 340
const H = 170

export function TrendsScreen({ city, onPickCity }: Props) {
  const [range, setRange] = useState<"24h" | "7d">("24h")
  const past24 = [...city.hourly.map((v) => Math.round(v * 0.88 + 6)).reverse(), ...city.hourly].slice(0, 24)
  const data = range === "24h" ? past24 : city.weekly
  const labels = range === "24h" ? data.map((_, i) => (i % 6 === 0 ? `-${24 - i}h` : i === 23 ? "Now" : "")) : dayLabels()
  const max = Math.max(...data) * 1.15
  const min = 0
  const pts = data.map((v, i) => [16 + (i / (data.length - 1)) * (W - 32), 12 + (1 - (v - min) / (max - min)) * (H - 36)] as const)
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")
  const area = `${line} L${pts[pts.length - 1][0]} ${H - 24} L${pts[0][0]} ${H - 24} Z`
  const avg = Math.round(data.reduce((a, b) => a + b, 0) / data.length)
  const peak = Math.max(...data)
  const low = Math.min(...data)
  const change = data[data.length - 1] - data[0]
  const cigs = (city.pollutants.pm25 / 22).toFixed(1)
  const ranking = [...CITIES].sort((a, b) => a.aqi - b.aqi)

  return (
    <div className="flex flex-col gap-5 px-5" data-oid="7bb1562f9e" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <header data-oid="f3be4ea99e">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="147c474d41" data-oid-text-editable="false" data-oid-text-source="expression:19a915dc9eac|text">{city.name} · Pollution trends</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight" data-oid="9a65f3ec03">Trends</h1>
      </header>

      <section className="rounded-[32px] bg-card p-5 ring-1 ring-border" data-oid="73ea6e24f2">
        <div className="flex items-center justify-between" data-oid="df6663e2d0">
          <div className="flex rounded-full bg-muted p-1" data-oid="d9e2ec4773">
            <button type="button" aria-pressed={range === "24h"} onClick={() => setRange("24h")} className="rounded-full px-4 py-1.5 text-xs font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="6868d7c7b0">24 hours</button>
            <button type="button" aria-pressed={range === "7d"} onClick={() => setRange("7d")} className="rounded-full px-4 py-1.5 text-xs font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="745dadac4f">7 days</button>
          </div>
          <span className="flex items-center gap-1 font-mono text-xs font-bold" style={{ color: change > 0 ? "#E0453F" : "#2FA36B" }} data-oid="8b85b1fada" data-oid-text-editable="false" data-oid-text-source="expression:74253c688f1c|expression:9f27887d72c0" data-oid-style-dynamic="color">
            {change > 0 ? <ArrowUpRight className="size-4" data-oid="d6391602f6" /> : <ArrowDownRight className="size-4" data-oid="95184c65e2" />}
            {Math.abs(change)}
          </span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 h-auto w-full" aria-label="AQI chart" data-oid="af44b80405" data-oid-text-editable="false" data-oid-text-source="element:defs|expression:022eda4b7400|element:path|element:path|expression:8cdd8521d7b4|expression:74f7a873b824">
          <defs>
            <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[50, 100, 150, 200].filter((v) => v < max).map((v) => {
            const y = 12 + (1 - v / max) * (H - 36)
            return (
              <g key={v}>
                <line x1="16" x2={W - 16} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 4" />
                <text x={W - 14} y={y - 3} textAnchor="end" className="fill-muted-foreground font-mono" fontSize="8">{v}</text>
              </g>
            )
          })}
          <path d={area} fill="url(#area)" />
          <path d={line} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {pts.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={range === "7d" ? 5 : 2.6} fill={getCategory(data[i]).color} stroke="#fff" strokeWidth="1.5" />
          ))}
          {labels.map((l, i) => (
            <text key={i} x={pts[i][0]} y={H - 6} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize="9">{l}</text>
          ))}
        </svg>
        <div className="mt-4 grid grid-cols-3 gap-2" data-oid="e44cafee72">
          <div className="rounded-2xl bg-muted/70 p-3" data-oid="89fd2828fd">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground" data-oid="c23b374634">Average</p>
            <p className="font-display text-2xl font-extrabold" style={{ color: getCategory(avg).color }} data-oid="ecf199b825" data-oid-style-dynamic="color">{avg}</p>
          </div>
          <div className="rounded-2xl bg-muted/70 p-3" data-oid="1e1d2588e4">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground" data-oid="efab384303">Peak</p>
            <p className="font-display text-2xl font-extrabold" style={{ color: getCategory(peak).color }} data-oid="9870400fac" data-oid-style-dynamic="color">{peak}</p>
          </div>
          <div className="rounded-2xl bg-muted/70 p-3" data-oid="9bdd0ecefc">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground" data-oid="365e5340c2">Lowest</p>
            <p className="font-display text-2xl font-extrabold" style={{ color: getCategory(low).color }} data-oid="fa5e255f82" data-oid-style-dynamic="color">{low}</p>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden rounded-[28px] bg-foreground p-5 text-background" data-oid="e4965c367b">
        <div className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full bg-accent/30 blur-2xl" data-oid="3dce2600e5" />
        <div className="relative flex items-center gap-4" data-oid="ad2cb0598a">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-foreground" data-oid="159fbcb085">
            <Cigarette className="size-6" data-oid="d9914653e3" />
          </span>
          <div data-oid="a154db3757">
            <p className="text-xs text-background/60" data-oid="04e4cb663a" data-oid-text-editable="false" data-oid-text-source="text|expression:19a915dc9eac|text">Breathing {city.name}'s air today equals</p>
            <p className="font-display text-3xl font-extrabold" data-oid="7b6e17f28c" data-oid-text-editable="false" data-oid-text-source="expression:d47bc0f1f9b2|text">{cigs} cigarettes</p>
          </div>
        </div>
        <p className="relative mt-3 text-xs leading-5 text-background/60" data-oid="1a5851cf0e">Based on Berkeley Earth's estimate: 22 µg/m³ of PM2.5 over 24h ≈ one cigarette.</p>
      </section>

      <section data-oid="5dae165a26">
        <div className="flex items-center gap-2" data-oid="fab2eae938">
          <Trophy className="size-5 text-primary" data-oid="37f5f8717b" />
          <h2 className="font-display text-xl font-bold" data-oid="44459dfc0c">Cleanest cities right now</h2>
        </div>
        <ol className="mt-3 flex flex-col gap-2" data-oid="2e5f91e66e">
          {ranking.map((c, index) => {
            const cat = getCategory(c.aqi)
            return (
              <li key={c.id} data-index={index} data-oid="d2c2e5ff97" data-oid-shared="true" data-oid-instance-targetable="true">
                <button type="button" onClick={() => onPickCity(c.id)} aria-current={c.id === city.id ? "true" : undefined} className="flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-left ring-1 ring-border active:scale-[0.98] aria-[current=true]:ring-2 aria-[current=true]:ring-primary" data-oid="d67c217d1d" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="w-6 font-mono text-sm font-bold text-muted-foreground" data-oid="e611ca4bb5" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="text|expression:e0eb03ee3065">#{index + 1}</span>
                  <span className="flex-1" data-oid="c409be63e3" data-oid-shared="true" data-oid-instance-targetable="true">
                    <span className="block text-sm font-semibold" data-oid="8b4cf561fa" data-oid-shared="true" data-oid-instance-targetable="true">{c.name}</span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted" data-oid="c8ba1a5ff2" data-oid-shared="true" data-oid-instance-targetable="true">
                      <span className="block h-full rounded-full" style={{ width: `${Math.min(c.aqi / 250, 1) * 100}%`, backgroundColor: cat.color }} data-oid="67bcc64afc" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width,backgroundColor" />
                    </span>
                  </span>
                  <span className="w-10 text-right font-mono text-sm font-bold" style={{ color: cat.color }} data-oid="2ba31d6147" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="color">{c.aqi}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
