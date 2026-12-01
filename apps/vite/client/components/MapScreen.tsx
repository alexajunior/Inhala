import { Navigation } from "lucide-react"
import { useState } from "react"
import { getCategory } from "../lib/aqi"
import { toTile, type LiveAir } from "../lib/live"

type Props = { data: LiveAir; onOpenLocation: () => void }

const Z = 11
const TW = 40 // tile width as % of map width
const TH = 32 // tile height as % of map height (4:5 frame)

export function MapScreen({ data, onOpenLocation }: Props) {
  const [selected, setSelected] = useState<string | null>(null)
  const c = toTile(data.lat, data.lon, Z)
  const place = (lat: number, lon: number) => {
    const t = toTile(lat, lon, Z)
    return { left: 50 + (t.x - c.x) * TW, top: 50 + (t.y - c.y) * TH }
  }
  const tiles: { x: number; y: number }[] = []
  for (let dx = -2; dx <= 2; dx++) for (let dy = -3; dy <= 3; dy++) tiles.push({ x: Math.floor(c.x) + dx, y: Math.floor(c.y) + dy })

  const active = data.zones.find((z) => z.name === selected) ?? null
  const ranked = [...data.zones].sort((a, b) => b.aqi - a.aqi)
  const me = getCategory(data.aqi)

  return (
    <div className="flex flex-col gap-4 px-4" data-oid="e53c206655" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <header data-oid="3855b0b189">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="b80baf1018" data-oid-text-editable="false" data-oid-text-source="text|expression:d7a91f861f50">Around {data.name}</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight" data-oid="9f842f8dab">Air Map</h1>
      </header>

      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[26px] bg-[#E3EEE6] ring-1 ring-border" data-oid="8b809405ea" data-oid-text-editable="false" data-oid-text-source="element:div|expression:6463778547a5|expression:850405862829|element:span|expression:1035ba91b5db|element:div|element:button|element:p|expression:5d74e03ff8e6">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(10,60,50,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(10,60,50,0.05)_1px,transparent_1px)] bg-[size:28px_28px]" data-oid="877a775812" />
        {tiles.map((t, index) => (
          <img
            key={`${t.x}-${t.y}`}
            data-index={index}
            src={`https://a.basemaps.cartocdn.com/rastertiles/voyager/${Z}/${t.x}/${t.y}@2x.png`}
            alt=""
            className="pointer-events-none absolute select-none"
            style={{ left: `${50 + (t.x - c.x) * TW}%`, top: `${50 + (t.y - c.y) * TH}%`, width: `${TW + 0.2}%`, height: `${TH + 0.2}%` }}
            onError={(event) => { event.currentTarget.hidden = true }} data-oid="bc74aa29aa" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="left,top,width,height"
          />
        ))}
        {data.zones.map((z, index) => {
          const p = place(z.y, z.x)
          const col = getCategory(z.aqi).color
          return (
            <span key={`glow-${z.name}-${index}`} data-index={index} className="pointer-events-none absolute size-28 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl" style={{ left: `${p.left}%`, top: `${p.top}%`, backgroundColor: col, opacity: 0.35 }} data-oid="a86f92963d" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="left,top,backgroundColor" />
          )
        })}
        <span className="pointer-events-none absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl" style={{ backgroundColor: me.color, opacity: 0.4 }} data-oid="5925a5afe9" data-oid-style-dynamic="backgroundColor" />

        {data.zones.map((z, index) => {
          const p = place(z.y, z.x)
          return (
            <button
              key={`${z.name}-${index}`}
              type="button"
              data-index={index}
              aria-pressed={selected === z.name}
              onClick={() => setSelected(selected === z.name ? null : z.name)}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 active:scale-95 aria-pressed:z-10 aria-pressed:scale-110"
              style={{ left: `${p.left}%`, top: `${p.top}%` }} data-oid="a901e9caa3" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="left,top"
            >
              <span className="flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-[13px] font-semibold text-black shadow-lg ring-2 ring-white" style={{ backgroundColor: getCategory(z.aqi).color }} data-oid="855c1d3dfb" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor">{z.aqi}</span>
              <span className="max-w-[92px] truncate rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-semibold text-foreground" data-oid="4bf35fca28" data-oid-shared="true" data-oid-instance-targetable="true">{z.name}</span>
            </button>
          )
        })}

        <div className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" data-oid="ac2ace6eeb">
          <span className="breathe absolute size-14 rounded-full bg-primary/40" data-oid="f7b86bdd52" />
          <span className="relative flex size-12 items-center justify-center rounded-full border-[3px] border-white text-[15px] font-bold text-black shadow-xl" style={{ backgroundColor: me.color }} data-oid="ff8547eab0" data-oid-style-dynamic="backgroundColor">{data.aqi}</span>
        </div>

        <button type="button" onClick={onOpenLocation} aria-label="Location details" className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full text-primary ring-1 ring-border glass active:scale-95" data-oid="32d9c19e29">
          <Navigation className="size-4 fill-current" data-oid="11bf6fa363" />
        </button>
        <p className="pointer-events-none absolute bottom-2 right-3 text-[9px] text-foreground/50" data-oid="589908931a">© OpenStreetMap · © CARTO</p>

        {active && (
          <div className="absolute inset-x-3 bottom-7 flex items-center gap-3 rounded-[18px] p-3 ring-1 ring-border glass" data-oid="64bbbdee8f">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-[12px] text-lg font-semibold text-black" style={{ backgroundColor: getCategory(active.aqi).color }} data-oid="9613732225" data-oid-style-dynamic="backgroundColor">{active.aqi}</span>
            <div className="min-w-0" data-oid="15668667cf">
              <h2 className="truncate text-[15px] font-semibold" data-oid="de3affb6c5">{active.name}</h2>
              <p className="text-[12px] text-foreground/65" data-oid="7398505fb1">{getCategory(active.aqi).label}</p>
              <p className="truncate text-[11px] text-foreground/50" data-oid="8139a4c552">{active.note}</p>
            </div>
          </div>
        )}
      </div>

      <section className="overflow-hidden rounded-[22px] ring-1 ring-border glass" data-oid="0795d180c2">
        <h2 className="px-4 pb-2 pt-4 text-[12px] font-semibold uppercase tracking-[0.06em] text-foreground/55" data-oid="e12fc1303f">Nearby · ranked by AQI</h2>
        <ul data-oid="74d37c373a">
          {ranked.map((z, index) => (
            <li key={`${z.name}-${index}`} data-index={index} data-oid="dd54b85cda" data-oid-shared="true" data-oid-instance-targetable="true">
              <button type="button" onClick={() => setSelected(z.name)} className="flex w-full items-center gap-3 border-t border-border px-4 py-3 text-left active:bg-muted" data-oid="c60162a8de" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: getCategory(z.aqi).color }} data-oid="1b49b4b38e" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor" />
                <span className="min-w-0 flex-1" data-oid="66d13bda18" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="block truncate text-[15px] font-medium" data-oid="b008e5dcf9" data-oid-shared="true" data-oid-instance-targetable="true">{z.name}</span>
                  <span className="block truncate text-[12px] text-foreground/50" data-oid="5b1daee641" data-oid-shared="true" data-oid-instance-targetable="true">{z.note}</span>
                </span>
                <span className="text-[17px] font-medium tabular" data-oid="78858cee98" data-oid-shared="true" data-oid-instance-targetable="true">{z.aqi}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
