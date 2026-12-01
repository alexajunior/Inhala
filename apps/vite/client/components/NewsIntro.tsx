import { HeartPulse, Wind } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { assetPath } from "../lib/assetPath"

type Props = { onDone: () => void }

const SLIDE_SECONDS = 4
const BRAND_SECONDS = 5

const SLIDES = [
  {
    img: "mercury-stock/adobe-stock-546198196-7bf326059b7b.jpg",
    alt: "Thick haze over a city skyline",
    tag: "The air we breathe",
    stat: "99%",
    text: "of people on Earth breathe air that fails the World Health Organization's safe limits.",
  },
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

  // Story: 5 slides × 4 s, advancing automatically.
  useEffect(() => {
    if (phase !== "story") return
    const t0 = performance.now()
    const t = window.setInterval(() => {
      const sec = (performance.now() - t0) / 1000
      const i = Math.min(SLIDES.length - 1, Math.floor(sec / SLIDE_SECONDS))
      setIndex(i)
      setProgress((sec % SLIDE_SECONDS) / SLIDE_SECONDS)
      if (sec >= SLIDES.length * SLIDE_SECONDS) { window.clearInterval(t); setPhase("brand") }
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
        <div className="relative flex w-full max-w-[430px] animate-fade-in flex-col px-6 pb-14 pt-20" data-oid="3dffc781ac">
          <div className="flex items-center gap-2" data-oid="eb9041e1a8">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg" data-oid="b7dc7e413a">
              <Wind className="size-6" data-oid="ce525b97e7" />
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tight" data-oid="5201d49c36">AeroHealth</span>
          </div>
          <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.2em] text-primary" data-oid="1470b8e5c5">Now you know the risk</p>
          <h1 className="mt-3 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight" data-oid="a1bdb0a325">In times like these, every breath matters.</h1>
          <p className="mt-4 text-base leading-7 text-foreground/75" data-oid="db3a2d0978">AeroHealth reads the air around you live and tells you exactly how to protect yourself and the people you care about.</p>
          <ul className="mt-6 flex flex-col gap-2" data-oid="05541b6f19">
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
      <div className="relative h-full w-full max-w-[430px] overflow-hidden" data-oid="26cc402fee">
        <img
          key={s.img}
          src={assetPath(s.img)}
          alt={s.alt}
          className="kenburns absolute inset-0 size-full object-cover"
          onError={(event) => { event.currentTarget.hidden = true }} data-oid="7be5318a92"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/10 to-black/95" data-oid="86f4fcd7f3" />

        <div className="absolute inset-x-4 top-14 flex gap-1.5" data-oid="040c545dfe">
          {SLIDES.map((_, i) => (
            <div key={i} data-index={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25" data-oid="abfafb366b" data-oid-shared="true" data-oid-instance-targetable="true">
              <div className="h-full bg-white" style={{ width: `${i < index ? 100 : i === index ? progress * 100 : 0}%` }} data-oid="2f06711c4e" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width" />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-4 top-[76px] flex items-center gap-2" data-oid="cd23fd7b5e">
          <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground" data-oid="04a22b9888"><Wind className="size-4" data-oid="527b756a01" /></span>
          <span className="text-sm font-bold" data-oid="862d4cd488">The effects of air pollution</span>
        </div>

        <div key={index} className="absolute inset-x-6 bottom-16 animate-fade-in" data-oid="5d31c1b7ab">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent" data-oid="31d2e13d78">{s.tag}</p>
          <h1 className="mt-2 font-display text-[64px] font-extrabold leading-[0.95] tracking-tight" data-oid="c5b8a36500">{s.stat}</h1>
          <p className="mt-4 max-w-[340px] text-lg leading-7 text-white/90" data-oid="810ded45b3">{s.text}</p>
          <p className="mt-6 font-mono text-[10px] text-white/45" data-oid="f4cea88e83">Source: World Health Organization</p>
        </div>
      </div>
    </div>
  )
}
