import { HeartPulse, Play, RotateCcw, Volume2, Wind } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { assetPath } from "../lib/assetPath"

type Props = { onDone: () => void }

const DURATION = 20

const SCRIPT = [
  { t: 0, text: "Good evening. A new global health report warns that dirty air is now one of the biggest threats to our health." },
  { t: 5, text: "Tiny particles called PM2.5 travel deep into the lungs and the bloodstream." },
  { t: 9.5, text: "Doctors link them to asthma attacks, heart disease and stroke." },
  { t: 13, text: "Children, older adults and pregnant women are most at risk." },
  { t: 16.5, text: "Experts urge everyone to check the air where they live, every single day." },
]

function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() ?? []
  const pref = ["Samantha", "Google UK English Female", "Karen", "Moira", "Serena", "Google US English"]
  for (const p of pref) {
    const v = voices.find((x) => x.name.includes(p))
    if (v) return v
  }
  return voices.find((v) => v.lang.startsWith("en")) ?? null
}

export function NewsIntro({ onDone }: Props) {
  const [phase, setPhase] = useState<"ready" | "playing" | "brand">("ready")
  const [elapsed, setElapsed] = useState(0)
  const [caption, setCaption] = useState(0)
  const timer = useRef<number | null>(null)
  const start = useRef(0)

  const stopAll = () => {
    if (timer.current) window.clearInterval(timer.current)
    window.speechSynthesis?.cancel()
  }

  useEffect(() => () => stopAll(), [])

  const play = () => {
    stopAll()
    setElapsed(0)
    setCaption(0)
    setPhase("playing")
    start.current = performance.now()

    const synth = window.speechSynthesis
    if (synth) {
      const voice = pickVoice()
      SCRIPT.forEach((s, i) => {
        const u = new SpeechSynthesisUtterance(s.text)
        if (voice) u.voice = voice
        u.rate = 1.02
        u.pitch = 1
        u.onstart = () => setCaption(i)
        synth.speak(u)
      })
    }

    timer.current = window.setInterval(() => {
      const sec = (performance.now() - start.current) / 1000
      setElapsed(sec)
      if (!synth) setCaption(SCRIPT.reduce((b, s, i) => (sec >= s.t ? i : b), 0))
      if (sec >= DURATION) {
        stopAll()
        setPhase("brand")
      }
    }, 100)
  }

  const skip = () => { stopAll(); setPhase("brand") }
  const broll = elapsed >= 8 && elapsed < 14.5

  if (phase === "brand") {
    return (
      <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-background" data-oid="4d05bec0dd" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <div className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-accent/40 blur-3xl" data-oid="027796dd8e" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 size-[380px] rounded-full bg-primary/25 blur-3xl" data-oid="c6c95d90d8" />
        <div className="grain pointer-events-none absolute inset-0" data-oid="5df88561ee" />
        <div className="relative flex w-full max-w-[430px] animate-fade-in flex-col px-6 pb-12 pt-20" data-oid="d7252a6a7c">
          <div className="flex items-center gap-2" data-oid="fae4abe8cd">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg" data-oid="5d66a055b2">
              <Wind className="size-6" data-oid="6301a88e18" />
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tight" data-oid="c3566866ec">AeroHealth</span>
          </div>
          <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.2em] text-primary" data-oid="858337c4fd">You just heard the news</p>
          <h1 className="mt-3 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight" data-oid="eb9041e1a8">In times like these, every breath matters.</h1>
          <p className="mt-4 text-base leading-7 text-foreground/75" data-oid="2f48874165">AeroHealth reads the air around you live and tells you exactly how to protect yourself and the people you care about.</p>
          <ul className="mt-6 flex flex-col gap-2" data-oid="2f1b4eb08f">
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="11004b0846">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="a4cd9ca851"><Wind className="size-4" data-oid="5039a16584" /></span>
              Live AQI for your exact location
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="bec7759b08">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="227c22b0d4"><HeartPulse className="size-4" data-oid="1ee7e284e3" /></span>
              Health advice for asthma, kids and seniors
            </li>
          </ul>
          <button type="button" onClick={onDone} className="mt-8 w-full rounded-2xl bg-primary py-4 font-display text-lg font-bold text-primary-foreground shadow-[0_20px_40px_-16px_rgba(10,90,70,0.7)] active:scale-[0.98]" data-oid="735499f055">
            Check the air around me
          </button>
          <button type="button" onClick={play} className="mx-auto mt-4 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground" data-oid="8d64abeeef">
            <RotateCcw className="size-4" data-oid="8cf0f65c70" />
            Replay news
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-black text-white" data-oid="f083915b81" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="relative h-full w-full max-w-[430px] overflow-hidden" data-oid="555989a443" data-oid-text-editable="false" data-oid-text-source="element:img|element:img|element:div|element:div|expression:31b3cbb6063f|expression:d0ef5019d6aa|expression:95c656c63739">
        <img
          src={assetPath("mercury-stock/adobe-stock-753570244-4880c0a9febf.jpg")}
          alt="News presenter reporting from a television studio"
          className={phase === "playing" ? "kenburns absolute inset-0 size-full object-cover object-[62%_center]" : "absolute inset-0 size-full object-cover object-[62%_center]"}
          onError={(event) => { event.currentTarget.hidden = true }} data-oid="ea9480964b" data-oid-classname-dynamic="true"
        />
        <img
          src={assetPath("mercury-stock/adobe-stock-546198196-7bf326059b7b.jpg")}
          alt="Thick haze over a city skyline"
          data-on={broll}
          className="absolute inset-0 size-full scale-110 object-cover opacity-0 transition-opacity duration-700 data-[on=true]:opacity-100"
          onError={(event) => { event.currentTarget.hidden = true }} data-oid="f1917c626f"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90" data-oid="040c545dfe" />

        <div className="absolute inset-x-4 top-14 flex items-center justify-between" data-oid="ecc40feb2a" data-oid-text-editable="false" data-oid-text-source="element:div|element:p|expression:c5ce86fb2aab">
          <div className="flex items-center gap-2 rounded-md bg-[#D7261E] px-2 py-1" data-oid="75c7ef81ba">
            <span className="live-dot size-2 rounded-full bg-white" data-oid="8b2b975503" />
            <span className="font-mono text-[11px] font-bold tracking-[0.18em]" data-oid="efec131657">LIVE</span>
          </div>
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-white/85" data-oid="22deb7f3aa">WORLD HEALTH NEWS</p>
          {phase === "playing" ? (
            <button type="button" onClick={skip} className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur" data-oid="ee1d30d7a6">Skip</button>
          ) : (
            <span className="w-12" data-oid="d0b8ba614a" />
          )}
        </div>

        {broll && (
          <p className="absolute left-4 top-24 rounded bg-black/50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-white/90" data-oid="f4cea88e83">Haze over a major city</p>
        )}

        {phase === "ready" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center" data-oid="be45fa0cb4">
            <button type="button" onClick={play} aria-label="Play news report" className="flex size-24 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/40 backdrop-blur-md active:scale-95" data-oid="049433d81a">
              <Play className="ml-1 size-10 fill-white" data-oid="a84918247e" />
            </button>
            <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight" data-oid="eee8c9603f">Tonight: the air we breathe</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-white/75" data-oid="7be9dfd14d">
              <Volume2 className="size-4" data-oid="3c4475a211" />
              Tap to watch with sound · 20 sec
            </p>
            <button type="button" onClick={skip} className="mt-8 text-sm font-semibold text-white/60 underline underline-offset-4" data-oid="20d9f0a137">Skip intro</button>
          </div>
        )}

        {phase === "playing" && (
          <div className="absolute inset-x-0 bottom-0 pb-10" data-oid="89801bedfd">
            <p className="mx-4 mb-4 rounded-lg bg-black/55 px-3 py-2 text-center text-[15px] font-medium leading-6 backdrop-blur" data-oid="c55333bac1">{SCRIPT[caption].text}</p>
            <div className="mx-4 flex items-stretch overflow-hidden rounded-md" data-oid="797a530b80">
              <span className="flex items-center bg-[#D7261E] px-2.5 font-mono text-[10px] font-bold tracking-[0.15em]" data-oid="95ba446087">BREAKING</span>
              <div className="flex-1 bg-white px-3 py-1.5 text-foreground" data-oid="4cc113d986">
                <h2 className="font-display text-[15px] font-extrabold leading-tight" data-oid="cd518da65f">Air pollution: a growing health emergency</h2>
                <p className="text-[11px] text-muted-foreground" data-oid="8b68d6e264">Ama Mensah · Health Correspondent</p>
              </div>
            </div>
            <div className="mx-4 mt-1 overflow-hidden rounded-sm bg-[#0B2E2A] py-1" data-oid="5d33bbd778">
              <p className="ticker w-max whitespace-nowrap font-mono text-[11px] text-white/90" data-oid="dca6ca4fe2">
                WHO: 99% of the world's people breathe air above safe limits ● Air pollution linked to about 7 million early deaths a year ● Check your local AQI before heading outdoors ● WHO: 99% of the world's people breathe air above safe limits ● Air pollution linked to about 7 million early deaths a year ● Check your local AQI before heading outdoors ●&nbsp;
              </p>
            </div>
            <div className="mx-4 mt-3 h-1 overflow-hidden rounded-full bg-white/20" data-oid="82da12147a">
              <div className="h-full bg-white" style={{ width: `${Math.min(elapsed / DURATION, 1) * 100}%` }} data-oid="262639a8c7" data-oid-style-dynamic="width" />
            </div>
            <p className="mt-2 text-center text-[10px] text-white/45" data-oid="b923ea29a1">Illustrative news segment · narration by your device's voice</p>
          </div>
        )}
      </div>
    </div>
  )
}
