import { useEffect, useState } from "react"
import { assetPath } from "../lib/assetPath"

const FACTS = [
  { img: "mercury-stock/adobe-stock-379386763-7ba14eb927ee.jpg", alt: "Woman breathing fresh air in a green park", text: "99% of people breathe air above WHO safe limits." },
  { img: "mercury-stock/adobe-stock-1880170520-689e6caf5a6c.jpg", alt: "Factory smokestacks releasing smoke", text: "Air pollution causes about 7 million early deaths every year." },
  { img: "mercury-stock/adobe-stock-2219218801-52275999dee3.jpg", alt: "Pot cooking over an open fire", text: "2.3 billion people still cook with polluting fuels like wood and charcoal." },
  { img: "mercury-stock/adobe-stock-412937451-918b57a56204.jpg", alt: "Man running in a green park", text: "Cleaner air means fewer strokes, heart attacks and asthma attacks." },
]

const SLIDE_MS = 4500

export function WhoFactsSlider() {
  const [i, setI] = useState(0)

  useEffect(() => {
    const t = window.setTimeout(() => setI((v) => (v + 1) % FACTS.length), SLIDE_MS)
    return () => window.clearTimeout(t)
  }, [i])

  return (
    <section className="relative h-60 overflow-hidden rounded-[32px] bg-secondary" aria-roledescription="carousel" aria-label="WHO facts" data-oid="d28e0e59d0" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="expression:337dfb307d38|element:div|element:div|element:div">
      {FACTS.map((f, index) => (
        <img
          key={f.img}
          data-index={index}
          data-active={index === i}
          src={assetPath(f.img)}
          alt={f.alt}
          className="absolute inset-0 size-full scale-105 object-cover opacity-0 transition-[opacity,transform] duration-[1200ms] data-[active=true]:scale-100 data-[active=true]:opacity-100"
          onError={(event) => { event.currentTarget.hidden = true }} data-oid="1db3de13f4" data-oid-shared="true" data-oid-instance-targetable="true"
        />
      ))}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/25 to-transparent" data-oid="72b6aa03a1" />
      <div key={i} className="absolute inset-x-0 bottom-0 animate-fade-in p-5 pb-9" data-oid="401a181da1">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent" data-oid="9380b7250f" data-oid-text-editable="false" data-oid-text-source="text|expression:80ab2b274cc6|text|expression:5e7b173e5af8">WHO fact {i + 1}/{FACTS.length}</p>
        <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-white" data-oid="c5e0ef3cc3">{FACTS[i].text}</h2>
      </div>
      <div className="absolute inset-x-5 bottom-4 flex gap-1.5" data-oid="fff5fae18a">
        {FACTS.map((f, index) => (
          <button
            key={f.img}
            type="button"
            data-index={index}
            aria-label={`Show fact ${index + 1}`}
            aria-current={index === i}
            onClick={() => setI(index)}
            className="h-1.5 w-4 rounded-full bg-white/40 transition-all aria-[current=true]:w-8 aria-[current=true]:bg-white" data-oid="6a73dab282" data-oid-shared="true" data-oid-instance-targetable="true"
          />
        ))}
      </div>
    </section>
  )
}
