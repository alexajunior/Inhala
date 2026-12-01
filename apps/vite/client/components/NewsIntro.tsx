import { ChevronLeft, ChevronRight, HeartPulse, Wind } from "lucide-react"
import { Logo, LogoMark } from "./Logo"
import { useEffect, useRef, useState } from "react"
import { assetPath } from "../lib/assetPath"

type Props = { onDone: () => void }

const SLIDE_SECONDS = 4
const BRAND_SECONDS = 5

const SLIDES = [
  {
    img: "mercury-stock/adobe-stock-246647530-735c5cac5f62.jpg",
    alt: "Exhaust smoke from a vehicle on a city road",
    tag: "A silent killer",
    stat: "7 million",
    text: "early deaths every year are linked to air pollution — more than malaria, HIV and road accidents combined.",
  },
  {
    img: "mercury-stock/adobe-stock-1670220548-0b2b29f71cb4.jpg",
    alt: "Young woman using an asthma inhaler outdoors",
    tag: "Your lungs",
    stat: "30× thinner",
    text: "than a human hair, PM2.5 slips deep into the lungs — triggering asthma attacks, bronchitis and lung cancer.",
  },
  {
    img: "mercury-stock/adobe-stock-423761138-15286f8a99aa.jpg",
    alt: "Senior man holding his chest in pain",
    tag: "Your heart & brain",
    stat: "Into the blood",
    text: "Fine particles enter the bloodstream, inflaming arteries and raising the risk of heart attack, stroke and dementia.",
  },
  {
    img: "mercury-stock/adobe-stock-349616223-c7e088ea7402.jpg",
    alt: "Young boy wearing a face mask",
    tag: "Our children",
    stat: "93%",
    text: "of the world's children breathe polluted air every day, stunting lung growth while they're still developing.",
  },
]

export function NewsIntro({ onDone }: Props) {
  const [phase, setPhase] = useState<"story" | "brand">("story")
  const [index, setIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [brandLeft, setBrandLeft] = useState(BRAND_SECONDS)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const slideStart = useRef(performance.now())
  const indexRef = useRef(0)

  const goTo = (i: number) => {
    if (i >= SLIDES.length) { setPhase("brand"); return }
    const next = Math.max(0, i)
    indexRef.current = next
    slideStart.current = performance.now()
    setIndex(next)
    setProgress(0)
  }

  // Story: each slide 4 s, advancing automatically; tap left / right to go back / forward.
  useEffect(() => {
    if (phase !== "story") return
    slideStart.current = performance.now()
    const t = window.setInterval(() => {
      const sec = (performance.now() - slideStart.current) / 1000
      if (sec >= SLIDE_SECONDS) {
        if (indexRef.current >= SLIDES.length - 1) { window.clearInterval(t); setPhase("brand"); return }
        indexRef.current += 1
        slideStart.current = performance.now()
        setIndex(indexRef.current)
        setProgress(0)
      } else {
        setProgress(sec / SLIDE_SECONDS)
      }
    }, 50)
    return () => window.clearInterval(t)
  }, [phase])

  // Brand screen: 5 s, then the dashboard.
  useEffect(() => {
    if (phase !== "brand") return
    const t0 = performance.now()
    const t = window.setInterval(() => {
      const left = BRAND_SECONDS - (performance.now() - t0) / 1000
      setBrandLeft(Math.max(0, left))
      if (left <= 0) { window.clearInterval(t); doneRef.current() }
    }, 100)
    return () => window.clearInterval(t)
  }, [phase])

  if (phase === "brand") {
    return (
      <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-background" data-oid="8ef21594c2" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <div className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-accent/40 blur-3xl" data-oid="f318a48602" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 size-[380px] rounded-full bg-primary/25 blur-3xl" data-oid="63bee198c8" />
        <div className="grain pointer-events-none absolute inset-0" data-oid="6b74547f88" />
        <div className="relative flex w-full max-w-[430px] animate-fade-in flex-col px-6 pb-14 pt-20 lg:my-8 lg:min-h-[calc(100vh-4rem)] lg:max-w-5xl lg:justify-center lg:px-16 lg:py-12" data-oid="3dffc781ac">
          <Logo size={48} />
          <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.2em] text-primary lg:mt-8" data-oid="1470b8e5c5">Now you know the risk</p>
          <h1 className="mt-3 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight lg:max-w-4xl lg:text-7xl" data-oid="a1bdb0a325">In times like these, every breath matters.</h1>
          <p className="mt-4 text-base leading-7 text-foreground/75 lg:max-w-2xl lg:text-lg" data-oid="db3a2d0978">Inhala reads the air around you live and tells you exactly how to protect yourself and the people you care about.</p>
          <ul className="mt-6 flex flex-col gap-2 lg:grid lg:grid-cols-2" data-oid="05541b6f19">
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="4f6ffe3694">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="68f43eec49"><Wind className="size-4" data-oid="0b765556aa" /></span>
              Live AQI for your exact location
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="1b6f08d42e">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="e455e387ff"><HeartPulse className="size-4" data-oid="93fd17c152" /></span>
              Health advice for asthma, kids and seniors
            </li>
          </ul>
          <div className="mt-10 h-1.5 overflow-hidden rounded-full bg-muted" data-oid="75a8cdebd5">
            <div className="h-full rounded-full bg-primary" style={{ width: `${((BRAND_SECONDS - brandLeft) / BRAND_SECONDS) * 100}%` }} data-oid="b2f886efbf" data-oid-style-dynamic="width" />
          </div>
        </div>
      </div>
    )
  }

  const s = SLIDES[index]
  return (
    <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-[#0B1A17] text-white" data-oid="c951ed342d" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="relative h-full w-full max-w-[430px] overflow-hidden lg:my-8 lg:h-[calc(100vh-4rem)] lg:max-w-6xl lg:rounded-[32px]" data-oid="26cc402fee">
        <img
          key={s.img}
          src={assetPath(s.img)}
          alt={s.alt}
          className="kenburns absolute inset-0 size-full object-cover"
          onError={(event) => { event.currentTarget.hidden = true }} data-oid="7be5318a92"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/10 to-black/95" data-oid="86f4fcd7f3" />

        <div className="absolute inset-x-4 top-14 flex gap-1.5 lg:inset-x-14 lg:top-8" data-oid="040c545dfe">
          {SLIDES.map((_, i) => (
            <div key={i} data-index={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25" data-oid="abfafb366b" data-oid-shared="true" data-oid-instance-targetable="true">
              <div className="h-full bg-white" style={{ width: `${i < index ? 100 : i === index ? progress * 100 : 0}%` }} data-oid="2f06711c4e" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width" />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-4 top-[76px] flex items-center gap-2 lg:inset-x-14 lg:top-16" data-oid="cd23fd7b5e">
          <LogoMark size={28} />
          <span className="text-sm font-bold" data-oid="862d4cd488">The effects of air pollution</span>
        </div>

        <button type="button" aria-label="Previous" onClick={() => goTo(indexRef.current - 1)} className="absolute inset-y-0 left-0 w-1/3 cursor-w-resize bg-transparent" data-oid="1cd1bee16f" />
        <button type="button" aria-label="Next" onClick={() => goTo(indexRef.current + 1)} className="absolute inset-y-0 right-0 w-2/3 cursor-e-resize bg-transparent" data-oid="ffa4b1902a" />
        <div className="absolute bottom-6 right-6 z-10 flex gap-2" data-oid="bd770764bd">
          <button type="button" aria-label="Previous tip" disabled={index === 0} onClick={() => goTo(indexRef.current - 1)} className="flex size-10 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md active:scale-90 disabled:opacity-30" data-oid="d48a7306b6">
            <ChevronLeft className="size-5" data-oid="20d9f0a137" />
          </button>
          <button type="button" aria-label="Next tip" onClick={() => goTo(indexRef.current + 1)} className="flex size-10 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md active:scale-90" data-oid="296ed5afdf">
            <ChevronRight className="size-5" data-oid="c54bbd690c" />
          </button>
        </div>

        <div key={index} className="pointer-events-none absolute inset-x-6 bottom-16 animate-fade-in lg:inset-x-14 lg:bottom-14 lg:max-w-2xl" data-oid="5d31c1b7ab">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent" data-oid="31d2e13d78">{s.tag}</p>
          <h1 className="mt-2 font-display text-[64px] font-extrabold leading-[0.95] tracking-tight lg:text-8xl" data-oid="c5b8a36500">{s.stat}</h1>
          <p className="mt-4 max-w-[340px] text-lg leading-7 text-white/90 lg:max-w-xl" data-oid="810ded45b3">{s.text}</p>
        </div>
      </div>
    </div>
  )
}
