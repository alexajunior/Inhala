import { ChevronDown, Lightbulb } from "lucide-react"
import { useState } from "react"
import { assetPath } from "../lib/assetPath"
import { CATEGORIES } from "../lib/aqi"

const ARTICLES = [
  { id: "pm", tag: "Pollutants", title: "What is PM2.5 and why it matters", body: "PM2.5 are particles 30× thinner than a human hair. They slip past your nose and throat, reach deep into the lungs and even enter the bloodstream — linked to asthma attacks, heart disease and stroke. Main sources: vehicle exhaust, burning waste, cooking fuels and dust." },
  { id: "mask", tag: "Protection", title: "Choosing a mask that actually works", body: "Cloth and surgical masks block little of the finest particles. A well-fitted N95, KN95 or FFP2 filters about 95% of PM2.5. The fit matters most: pinch the nose clip and check for air leaking at the edges." },
  { id: "indoor", tag: "Home", title: "Cleaner air indoors in 4 steps", body: "Close windows during pollution peaks, run a HEPA purifier sized for the room, avoid burning incense or candles, and ventilate after cooking. On clean-air hours, open up for cross-ventilation." },
  { id: "kids", tag: "Families", title: "Children, asthma and polluted days", body: "Kids breathe faster and are closer to exhaust height, so they inhale more pollution per kilo of body weight. On orange days and above, move play indoors and keep reliever inhalers at school." },
]

export function LearnScreen() {
  const [band, setBand] = useState<string | null>("good")
  const [open, setOpen] = useState<string | null>(null)
  const [fact1, setFact1] = useState(false)
  const [fact2, setFact2] = useState(false)

  return (
    <div className="flex flex-col gap-5 px-5" data-oid="14505d8a08" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <header data-oid="14e4b0da8e">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="3fa9ba11d3">Air literacy</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight" data-oid="1e8896a3fa">Learn</h1>
      </header>

      <section className="relative h-56 overflow-hidden rounded-[32px] bg-secondary" data-oid="c205af50b3">
        <img
          src={assetPath("mercury-stock/adobe-stock-379386763-7ba14eb927ee.jpg")}
          alt="Woman breathing fresh air in a green park"
          className="absolute inset-0 size-full object-cover"
          onError={(event) => { event.currentTarget.hidden = true }} data-oid="52dff84444"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/20 to-transparent" data-oid="8c01385a73" />
        <div className="absolute inset-x-0 bottom-0 p-5" data-oid="1e9284b817">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent" data-oid="ba7ef2edc7">WHO fact</p>
          <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-white" data-oid="4724f72e7b">99% of people breathe air above safe limits.</h2>
        </div>
      </section>

      <section data-oid="b6f302ff98">
        <h2 className="font-display text-xl font-bold" data-oid="dfde4fb198">Read the AQI scale</h2>
        <ul className="mt-3 flex flex-col gap-2" data-oid="3b0e37c4f5">
          {CATEGORIES.map((c, index) => (
            <li key={c.key} data-index={index} data-oid="b2d7d2e5d1" data-oid-shared="true" data-oid-instance-targetable="true">
              <button type="button" aria-expanded={band === c.key} onClick={() => setBand(band === c.key ? null : c.key)} className="w-full rounded-2xl bg-card p-3 text-left ring-1 ring-border" data-oid="5ac9d46134" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:span|expression:ddb68512a157">
                <span className="flex items-center gap-3" data-oid="2adb823955" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="h-9 w-1.5 rounded-full" style={{ backgroundColor: c.color }} data-oid="143ecd8d4e" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor" />
                  <span className="flex-1" data-oid="ebed5b8254" data-oid-shared="true" data-oid-instance-targetable="true">
                    <span className="block text-sm font-semibold" data-oid="ecf877bae9" data-oid-shared="true" data-oid-instance-targetable="true">{c.label}</span>
                    <span className="block font-mono text-[11px] text-muted-foreground" data-oid="ec73bb449f" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:48d406020451|text|expression:89a238788ce9">{c.min}–{c.key === "hazardous" ? "500" : c.max}</span>
                  </span>
                  <ChevronDown className="size-4 text-muted-foreground transition-transform" style={{ transform: band === c.key ? "rotate(180deg)" : "none" }} data-oid="4222c2c5a8" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="transform" />
                </span>
                {band === c.key && <span className="mt-2 block pl-4.5 text-xs leading-5 text-foreground/75" data-oid="dbea11685d" data-oid-shared="true">{c.advice}</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section data-oid="1543fa655f">
        <h2 className="font-display text-xl font-bold" data-oid="651bf142e3">Guides</h2>
        <ul className="mt-3 flex flex-col gap-2" data-oid="ea1ccd550d">
          {ARTICLES.map((a, index) => (
            <li key={a.id} data-index={index} className="overflow-hidden rounded-2xl bg-card ring-1 ring-border" data-oid="e0a1083a13" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:button|expression:ff7842a2dc0e">
              <button type="button" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)} className="flex w-full items-center gap-3 p-4 text-left" data-oid="e249bc5c26" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="flex-1" data-oid="101b121340" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-primary" data-oid="e28696aea9" data-oid-shared="true" data-oid-instance-targetable="true">{a.tag}</span>
                  <span className="mt-0.5 block font-display text-base font-semibold leading-snug" data-oid="2ef8ca252f" data-oid-shared="true" data-oid-instance-targetable="true">{a.title}</span>
                </span>
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform" style={{ transform: open === a.id ? "rotate(180deg)" : "none" }} data-oid="89fe558470" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="transform" />
              </button>
              {open === a.id && <p className="animate-fade-in px-4 pb-4 text-sm leading-6 text-foreground/80" data-oid="14807bf710" data-oid-shared="true">{a.body}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-[28px] bg-accent p-5 text-accent-foreground" data-oid="01660bc727">
        <div className="flex items-center gap-2" data-oid="393da8e449">
          <Lightbulb className="size-5" data-oid="d12e2aa182" />
          <h2 className="font-display text-xl font-bold" data-oid="ed95a6912c">Myth or fact?</h2>
        </div>
        <button type="button" onClick={() => setFact1(!fact1)} className="mt-3 w-full rounded-2xl bg-white/50 p-4 text-left active:scale-[0.98]" data-oid="63fe04b6d7">
          <span className="block text-sm font-semibold" data-oid="a87f8c1e4c">“If I can't see smog, the air is clean.”</span>
          <span className="mt-1 block text-xs leading-5" data-oid="243eaf3c91">{fact1 ? "Myth. PM2.5 and ozone are invisible at harmful levels — always check the AQI." : "Tap to reveal"}</span>
        </button>
        <button type="button" onClick={() => setFact2(!fact2)} className="mt-2 w-full rounded-2xl bg-white/50 p-4 text-left active:scale-[0.98]" data-oid="4e9845ae89">
          <span className="block text-sm font-semibold" data-oid="cd1b68da83">“Houseplants clean indoor air.”</span>
          <span className="mt-1 block text-xs leading-5" data-oid="6828771222">{fact2 ? "Mostly myth. You'd need hundreds per room; a HEPA purifier does far more." : "Tap to reveal"}</span>
        </button>
      </section>
    </div>
  )
}
