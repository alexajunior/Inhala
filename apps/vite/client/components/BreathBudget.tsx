import { Armchair, Bike, CalendarClock, Footprints, Fan, Gauge, Zap } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { hourLabels } from "../lib/aqi"
import type { LiveAir } from "../lib/live"

type Props = { data: LiveAir }
type Mode = "rest" | "walk" | "cycle" | "run"
type Activity = "walk" | "cycle" | "run"

// Breathing volume (m³ of air per hour) by activity, adult averages.
const VENT: Record<Mode, number> = { rest: 0.5, walk: 1.4, cycle: 2.2, run: 3.2 }
const MODE_LABEL: Record<Mode, string> = { rest: "Resting indoors", walk: "Walking outside", cycle: "Cycling", run: "Running" }
// WHO 24h PM2.5 guideline (15 µg/m³) × ~16 m³ of air an adult breathes per day.
const BUDGET = 240

const dayKey = () => `aero-dose-live-${new Date().toISOString().slice(0, 10)}`
const REST_RATE_FACTOR = VENT.rest * 0.5 // resting indoors, windows closed

function loadTracked() {
  try {
    const raw = localStorage.getItem(dayKey())
    if (raw) return JSON.parse(raw).extra as number
  } catch { /* ignore */ }
  return 0
}

/** Dose so far today at this location, from its real hourly readings (assumes resting indoors). */
function baselineDose(data: LiveAir, now: Date) {
  const toPm = data.pollutants.pm25 / Math.max(1, data.aqi)
  const h = now.getHours()
  const hist = data.past24.slice(Math.max(0, data.past24.length - 1 - h), data.past24.length - 1)
  const full = hist.reduce((sum, aqi) => sum + aqi * toPm * REST_RATE_FACTOR, 0)
  const partial = data.pollutants.pm25 * REST_RATE_FACTOR * (now.getMinutes() / 60)
  return full + partial
}

export function BreathBudget({ data }: Props) {
  const pm = data.pollutants.pm25
  const [mode, setMode] = useState<Mode>(() => (localStorage.getItem("aero-mode") as Mode) || "rest")
  const [purifier, setPurifier] = useState(() => localStorage.getItem("aero-purifier") === "1")
  const [extra, setExtra] = useState(loadTracked)
  const [clock, setClock] = useState(() => new Date())
  const [activity, setActivity] = useState<Activity>("run")
  const [duration, setDuration] = useState(30)
  const last = useRef(performance.now())

  const infiltration = mode === "rest" ? (purifier ? 0.2 : 0.5) : 1
  const rate = pm * VENT[mode] * infiltration // µg per hour
  const restRate = pm * REST_RATE_FACTOR
  // Live tracking adds only what your activity breathes in beyond resting indoors at this place.
  const dose = Math.max(0, baselineDose(data, clock) + extra)

  useEffect(() => {
    last.current = performance.now()
    const t = setInterval(() => {
      const nowT = performance.now()
      const dt = (nowT - last.current) / 3600000
      last.current = nowT
      setClock(new Date())
      setExtra((x) => {
        const next = x + (rate - restRate) * dt
        try { localStorage.setItem(dayKey(), JSON.stringify({ extra: next })) } catch { /* ignore */ }
        return next
      })
    }, 1000)
    return () => clearInterval(t)
  }, [rate, restRate])

  useEffect(() => { localStorage.setItem("aero-mode", mode) }, [mode])
  useEffect(() => { localStorage.setItem("aero-purifier", purifier ? "1" : "0") }, [purifier])

  const pct = Math.min(dose / BUDGET, 1)
  const ringColor = pct < 0.5 ? "#2FA36B" : pct < 0.8 ? "#D9A21B" : pct < 1 ? "#EC7A33" : "#E0453F"
  const left = Math.max(0, BUDGET - dose)
  const hoursLeft = rate > 0 ? left / rate : Infinity

  // Exposure planner over the 12-hour forecast.
  const hours = hourLabels(data.hourly.length)
  const ratio = pm / Math.max(1, data.aqi)
  const doses = data.hourly.map((a) => a * ratio * VENT[activity] * (duration / 60))
  const best = doses.reduce((b, v, i) => (v < doses[b] ? i : b), 0)
  const saving = doses[0] > 0 ? Math.round((1 - doses[best] / doses[0]) * 100) : 0
  const maxDose = Math.max(...doses, 1)

  return (
    <section className="relative overflow-hidden rounded-[32px] bg-foreground p-5 text-background" data-oid="8018c60819" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|element:p|element:p|element:div|element:h3|element:div|expression:bbdf6f534861|element:p|element:div|element:p">
      <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-accent/25 blur-3xl" data-oid="6ebae61258" />
      <div className="relative flex items-center justify-between" data-oid="2a18bfd0a2">
        <div data-oid="f486a1ab39">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent" data-oid="be4b55d4f5">Only on AeroHealth</p>
          <h2 className="font-display text-2xl font-extrabold tracking-tight" data-oid="3c4e843d03">Lung Dose</h2>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-background/10 px-2.5 py-1 font-mono text-[10px] font-bold" data-oid="e82a0c41a5">
          <span className="live-dot size-1.5 rounded-full bg-accent" data-oid="78ca064578" />
          Tracking
        </span>
      </div>
      <p className="relative mt-1 text-xs leading-5 text-background/65" data-oid="1d10fe2eab">Other apps show how dirty the air is. This shows how much of it actually reaches your lungs, based on what you're doing right now.</p>
      <p className="relative mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-background/10 px-2.5 py-1 font-mono text-[10px] font-bold text-background/80" data-oid="389408a8a5" data-oid-text-editable="false" data-oid-text-source="element:span|expression:d7a91f861f50|text|expression:c4dcbb4b94a4|text">
        <span className="live-dot size-1.5 rounded-full bg-accent" data-oid="9c42ba0438" />
        {data.name} · PM2.5 {pm} µg/m³ now
      </p>

      <div className="relative mt-4 flex items-center gap-4" data-oid="eced572d79">
        <div className="relative size-[132px] shrink-0" data-oid="1eb7dfb92a">
          <svg viewBox="0 0 132 132" className="size-full -rotate-90" aria-hidden="true" data-oid="dc3f927d33">
            <circle cx="66" cy="66" r="56" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="12" />
            <circle cx="66" cy="66" r="56" fill="none" stroke={ringColor} strokeWidth="12" strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.max(1, pct * 100)} 100`} style={{ transition: "stroke-dasharray 800ms ease, stroke 600ms" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center" data-oid="f21dc47ace">
            <span className="font-display text-3xl font-extrabold leading-none" data-oid="dd7c64e8ba">{Math.round(dose)}</span>
            <span className="mt-0.5 font-mono text-[9px] text-background/60" data-oid="97d899c94f" data-oid-text-editable="false" data-oid-text-source="text|expression:f6b5d8dd1ec2|text">of {BUDGET} µg today</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2" data-oid="ce109aef5e">
          <div className="rounded-2xl bg-background/10 p-3" data-oid="df66399464">
            <p className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-background/55" data-oid="044d1fd2fa"><Zap className="size-3" data-oid="eb6915e032" />Inhaling now</p>
            <p className="font-display text-lg font-bold" data-oid="b78a457d1f" data-oid-text-editable="false" data-oid-text-source="expression:acf0a6d5132e|text">{rate.toFixed(1)} µg/hr</p>
          </div>
          <div className="rounded-2xl bg-background/10 p-3" data-oid="c64f933983">
            <p className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-background/55" data-oid="6f6b51cc89"><Gauge className="size-3" data-oid="22a0eabd9f" />Budget left</p>
            <p className="font-display text-lg font-bold" data-oid="4261c9abc3">{left <= 0 ? "Used up" : hoursLeft > 24 ? "All day" : `${hoursLeft.toFixed(1)} hrs`}</p>
          </div>
        </div>
      </div>

      <h3 className="relative mt-5 text-xs font-semibold text-background/70" data-oid="828acc2d26">What are you doing?</h3>
      <div className="relative mt-2 grid grid-cols-4 gap-2" data-oid="7d896d7ee6">
        <button type="button" aria-pressed={mode === "rest"} onClick={() => setMode("rest")} className="flex flex-col items-center gap-1 rounded-2xl bg-background/10 py-2.5 text-[10px] font-semibold text-background/75 active:scale-95 aria-pressed:bg-accent aria-pressed:text-accent-foreground" data-oid="acf0050d50">
          <Armchair className="size-4" data-oid="7987aa68b5" />
          Indoors
        </button>
        <button type="button" aria-pressed={mode === "walk"} onClick={() => setMode("walk")} className="flex flex-col items-center gap-1 rounded-2xl bg-background/10 py-2.5 text-[10px] font-semibold text-background/75 active:scale-95 aria-pressed:bg-accent aria-pressed:text-accent-foreground" data-oid="f3b4aaab9a">
          <Footprints className="size-4" data-oid="8b4e614e54" />
          Walking
        </button>
        <button type="button" aria-pressed={mode === "cycle"} onClick={() => setMode("cycle")} className="flex flex-col items-center gap-1 rounded-2xl bg-background/10 py-2.5 text-[10px] font-semibold text-background/75 active:scale-95 aria-pressed:bg-accent aria-pressed:text-accent-foreground" data-oid="949e81c4e5">
          <Bike className="size-4" data-oid="2c7105daf2" />
          Cycling
        </button>
        <button type="button" aria-pressed={mode === "run"} onClick={() => setMode("run")} className="flex flex-col items-center gap-1 rounded-2xl bg-background/10 py-2.5 text-[10px] font-semibold text-background/75 active:scale-95 aria-pressed:bg-accent aria-pressed:text-accent-foreground" data-oid="434c3f7715">
          <Zap className="size-4" data-oid="44de1e34c2" />
          Running
        </button>
      </div>
      {mode === "rest" && (
        <button type="button" aria-pressed={purifier} onClick={() => setPurifier(!purifier)} className="relative mt-2 flex w-full items-center justify-between rounded-2xl bg-background/10 px-3 py-2.5 text-xs font-semibold active:scale-[0.98] aria-pressed:bg-background/20" data-oid="d1cfd1ce48">
          <span className="flex items-center gap-2" data-oid="f84b077001"><Fan className="size-4" data-oid="e14a30dcb5" />Air purifier running</span>
          <span className="font-mono text-[10px] text-accent" data-oid="ea627a2c71">{purifier ? "ON · −60% dose" : "OFF"}</span>
        </button>
      )}
      <p className="relative mt-2 text-[11px] text-background/55" data-oid="c03f7e7344" data-oid-text-editable="false" data-oid-text-source="expression:912e74414f1e|text|expression:75b1e1b8054c|text|expression:019fbac005e1|text">{MODE_LABEL[mode]} · you breathe ~{VENT[mode]} m³ of air an hour{mode === "rest" ? ", and walls filter part of it" : ""}.</p>

      <div className="relative mt-5 rounded-[24px] bg-background p-4 text-foreground" data-oid="1681e8ee91">
        <h3 className="flex items-center gap-2 font-display text-base font-bold" data-oid="d9b9b36bae">
          <CalendarClock className="size-4 text-primary" data-oid="9542655b00" />
          Plan my workout
        </h3>
        <div className="mt-3 flex gap-2" data-oid="4116ca6c04">
          <div className="flex flex-1 rounded-full bg-muted p-1" data-oid="b3583a75d7">
            <button type="button" aria-pressed={activity === "walk"} onClick={() => setActivity("walk")} className="flex-1 rounded-full py-1.5 text-[11px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="9de3c6473f">Walk</button>
            <button type="button" aria-pressed={activity === "cycle"} onClick={() => setActivity("cycle")} className="flex-1 rounded-full py-1.5 text-[11px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="651389b21e">Cycle</button>
            <button type="button" aria-pressed={activity === "run"} onClick={() => setActivity("run")} className="flex-1 rounded-full py-1.5 text-[11px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="93ad855c88">Run</button>
          </div>
          <div className="flex rounded-full bg-muted p-1" data-oid="f9e811cf11">
            <button type="button" aria-pressed={duration === 30} onClick={() => setDuration(30)} className="rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="f6c8aaa348">30m</button>
            <button type="button" aria-pressed={duration === 60} onClick={() => setDuration(60)} className="rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow" data-oid="4a9efa9b2d">1h</button>
          </div>
        </div>
        <div className="mt-4 flex h-16 items-end gap-1" data-oid="56de5ca125">
          {doses.map((d, index) => (
            <div key={index} data-index={index} data-best={index === best} className="flex-1 rounded-t-md bg-muted data-[best=true]:bg-primary" style={{ height: `${Math.max(10, (d / maxDose) * 100)}%` }} data-oid="30415706cc" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="height" />
          ))}
        </div>
        <div className="mt-1 flex justify-between font-mono text-[9px] text-muted-foreground" data-oid="c0d707579b">
          <span data-oid="3602b1eeb8">{hours[0]}</span>
          <span data-oid="90e02f35ec">{hours[Math.floor(hours.length / 2)]}</span>
          <span data-oid="da2a0e81a7">{hours[hours.length - 1]}</span>
        </div>
        <p className="mt-3 text-sm leading-6" data-oid="04a06c9167">
          {best === 0 ? (
            <>Go <strong data-oid="8d4eb605f9">now</strong> — this is the cleanest window in the next 12 hours ({Math.round(doses[0])} µg inhaled).</>
          ) : (
            <>Start at <strong data-oid="e746251003">{hours[best]}</strong> to breathe in <strong data-oid="6397906e09" data-oid-text-editable="false" data-oid-text-source="expression:e7912bf7c891|text">{saving}% less</strong> pollution ({Math.round(doses[best])} µg vs {Math.round(doses[0])} µg now).</>
          )}
        </p>
      </div>
      <p className="relative mt-3 text-[10px] leading-4 text-background/45" data-oid="b2b3412fd2">Estimate from live PM2.5 × typical breathing rates. Budget = WHO daily limit of 15 µg/m³ × 16 m³ of air. Not medical advice.</p>
    </section>
  )
}
