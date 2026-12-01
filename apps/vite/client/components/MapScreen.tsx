import { ChevronDown, Layers, MapPin, Navigation } from "lucide-react"
import { useState } from "react"
import { getCategory, type City } from "../lib/aqi"

type Props = { city: City; onOpenCities: () => void }

export function MapScreen({ city, onOpenCities }: Props) {
  const [selected, setSelected] = useState<string | null>(null)
  const [riskOnly, setRiskOnly] = useState(false)
  const zones = riskOnly ? city.zones.filter((z) => z.aqi > 100) : city.zones
  const active = city.zones.find((z) => z.name === selected) ?? null
  const ranked = [...city.zones].sort((a, b) => b.aqi - a.aqi)
  const highRisk = city.zones.filter((z) => z.aqi > 100).length

  return (
    <div className="flex flex-col gap-5 px-5" data-oid="0ac971187b" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <header className="flex items-end justify-between" data-oid="b7ed3b74dd">
        <div data-oid="3649bfbd3c">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="40196dc41d">Geo risk map</p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight" data-oid="852cde0577">Hotspots</h1>
        </div>
        <button type="button" onClick={onOpenCities} className="flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-sm font-semibold ring-1 ring-border active:scale-95" data-oid="c75776e96f" data-oid-text-editable="false">
          <MapPin className="size-4 text-primary" data-oid="1f3b7b44e4" />
          {city.name}
          <ChevronDown className="size-4 text-muted-foreground" data-oid="792d32841c" />
        </button>
      </header>

      <div className="flex gap-2" data-oid="cc324ec508">
        <button type="button" aria-pressed={!riskOnly} onClick={() => setRiskOnly(false)} className="rounded-full bg-card px-4 py-2 text-sm font-semibold ring-1 ring-border aria-pressed:bg-foreground aria-pressed:text-background" data-oid="9f842f8dab">
          All areas
        </button>
        <button type="button" aria-pressed={riskOnly} onClick={() => setRiskOnly(true)} className="rounded-full bg-card px-4 py-2 text-sm font-semibold ring-1 ring-border aria-pressed:bg-foreground aria-pressed:text-background" data-oid="6c13a099e3" data-oid-text-editable="false" data-oid-text-source="text|expression:cb921346e9b2|text">
          High risk ({highRisk})
        </button>
      </div>

      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[32px] bg-[#E3EEE6] ring-1 ring-border" data-oid="a9e67e510d" data-oid-text-editable="false" data-oid-text-source="element:svg|expression:639aaa25de69|expression:c984ac3351dd|element:div|element:button|expression:50fa3a955483">
        <svg viewBox="0 0 100 125" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true" data-oid="6a4ca9ac8f">
          <defs>
            <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M8 0H0V8" fill="none" stroke="#C9DACE" strokeWidth="0.25" />
            </pattern>
          </defs>
          <rect width="100" height="125" fill="url(#grid)" />
          <path d="M0 112 C 20 104, 40 118, 60 108 S 90 100, 100 106 V125 H0Z" fill="#B9D7E4" />
          <path d="M-5 40 C 20 46, 34 30, 52 52 S 80 70, 105 58" fill="none" stroke="#B9D7E4" strokeWidth="3" />
          <path d="M10 0 L 30 125 M 0 70 L 100 82 M 62 0 L 54 125 M 0 22 L 100 34 M 86 0 L 100 70" stroke="#fff" strokeWidth="1.6" fill="none" />
          <path d="M40 0 L 44 125 M 0 96 L 100 92" stroke="#fff" strokeWidth="0.8" fill="none" />
          <ellipse cx="74" cy="18" rx="10" ry="7" fill="#C5DFC3" />
          <ellipse cx="18" cy="102" rx="9" ry="6" fill="#C5DFC3" />
        </svg>
        {zones.map((z, index) => {
          const c = getCategory(z.aqi)
          const size = 40 + Math.min(z.aqi / 300, 1) * 70
          return (
            <div key={z.name} data-index={index} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${z.x}%`, top: `${z.y}%` }} data-oid="1e94caf290" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="left,top">
              <span className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full blur-md" style={{ width: size, height: size, backgroundColor: c.color, opacity: 0.35 }} data-oid="146652158c" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width,height,backgroundColor" />
            </div>
          )
        })}
        {zones.map((z, index) => {
          const c = getCategory(z.aqi)
          return (
            <button
              key={z.name}
              data-index={index}
              type="button"
              onClick={() => setSelected(z.name)}
              aria-pressed={selected === z.name}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 transition-transform aria-pressed:scale-110"
              style={{ left: `${z.x}%`, top: `${z.y}%` }} data-oid="2682263ef9" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="left,top"
            >
              <span className="flex h-9 min-w-11 items-center justify-center rounded-full border-[3px] border-white px-2 font-mono text-xs font-bold text-white shadow-lg" style={{ backgroundColor: c.color }} data-oid="370f17dbf2" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor">{z.aqi}</span>
              <span className="whitespace-nowrap rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-semibold text-foreground" data-oid="09dd490bf5" data-oid-shared="true" data-oid-instance-targetable="true">{z.name}</span>
            </button>
          )
        })}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-foreground shadow" data-oid="cbf6c993c4">
          <Layers className="size-3.5" data-oid="513ca1198a" />
          <span data-oid="138b3d92ee">US AQI layer</span>
        </div>
        <button type="button" onClick={() => setSelected(ranked[ranked.length - 1].name)} aria-label="Find cleanest area" className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-white/90 text-primary shadow active:scale-95" data-oid="a40d812603">
          <Navigation className="size-4" data-oid="64bbbdee8f" />
        </button>
        {active && (
          <div className="absolute inset-x-3 bottom-3 flex animate-fade-in items-center gap-3 rounded-2xl bg-card p-3 shadow-xl" data-oid="43e7589323">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl font-display text-xl font-extrabold text-white" style={{ backgroundColor: getCategory(active.aqi).color }} data-oid="18041211f0" data-oid-style-dynamic="backgroundColor">{active.aqi}</span>
            <div className="min-w-0 flex-1" data-oid="51469d277d">
              <h2 className="font-display text-base font-bold" data-oid="2ce565c78d">{active.name}</h2>
              <p className="text-xs text-muted-foreground" data-oid="5fbe8971bb">{getCategory(active.aqi).label}</p>
              <p className="mt-0.5 text-xs" data-oid="b31f688050" data-oid-text-editable="false" data-oid-text-source="text|expression:b2f22b073215">Source: {active.note}</p>
            </div>
            <button type="button" onClick={() => setSelected(null)} className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold" data-oid="5f7ca80f61">Close</button>
          </div>
        )}
      </div>

      <div className="flex overflow-hidden rounded-full" data-oid="53d69040d9">
        <span className="h-2 flex-1 bg-[#2FA36B]" data-oid="c6c47566d4" />
        <span className="h-2 flex-1 bg-[#D9A21B]" data-oid="0ec95b63c0" />
        <span className="h-2 flex-1 bg-[#EC7A33]" data-oid="e14e4281d6" />
        <span className="h-2 flex-1 bg-[#E0453F]" data-oid="dfb3456a6f" />
        <span className="h-2 flex-1 bg-[#8B4BC4]" data-oid="2f4e0b3982" />
        <span className="h-2 flex-1 bg-[#7C1D35]" data-oid="928dd8d586" />
      </div>
      <div className="-mt-3 flex justify-between font-mono text-[10px] text-muted-foreground" data-oid="7cc2343d19">
        <span data-oid="3717af6d73">0</span><span data-oid="381e04918f">50</span><span data-oid="5df7c0039f">100</span><span data-oid="7ec12fcef2">150</span><span data-oid="a765dd0ffd">200</span><span data-oid="5c7d24b6c6">300+</span>
      </div>

      <section data-oid="02b93cc6fd">
        <h2 className="font-display text-xl font-bold" data-oid="2775994a2f">Riskiest neighbourhoods</h2>
        <ol className="mt-3 flex flex-col gap-2" data-oid="bc7ab4639b">
          {ranked.map((z, index) => {
            const c = getCategory(z.aqi)
            return (
              <li key={z.name} data-index={index} data-oid="42aea1cfd1" data-oid-shared="true" data-oid-instance-targetable="true">
                <button type="button" onClick={() => setSelected(z.name)} className="flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-left ring-1 ring-border active:scale-[0.98]" data-oid="a38b8683ff" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="w-5 font-mono text-xs text-muted-foreground" data-oid="46100ecb22" data-oid-shared="true" data-oid-instance-targetable="true">{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex-1" data-oid="f44c4fdd8b" data-oid-shared="true" data-oid-instance-targetable="true">
                    <span className="block text-sm font-semibold" data-oid="c95c96f031" data-oid-shared="true" data-oid-instance-targetable="true">{z.name}</span>
                    <span className="block text-xs text-muted-foreground" data-oid="b63179bac2" data-oid-shared="true" data-oid-instance-targetable="true">{z.note}</span>
                  </span>
                  <span className="rounded-full px-2.5 py-1 font-mono text-xs font-bold text-white" style={{ backgroundColor: c.color }} data-oid="1d7fcb271d" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor">{z.aqi}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
