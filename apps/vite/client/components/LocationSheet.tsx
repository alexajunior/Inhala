import { MapPin, Navigation, Search, X } from "lucide-react"
import { useEffect, useState } from "react"
import { searchPlaces, type LiveAir, type Place } from "../lib/live"

type Props = {
  open: boolean
  data: LiveAir | null
  onUseDevice: () => void
  onPick: (p: Place) => void
  onClose: () => void
}

export function LocationSheet({ open, data, onUseDevice, onPick, onClose }: Props) {
  const [q, setQ] = useState("")
  const [results, setResults] = useState<Place[]>([])

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return }
    const t = setTimeout(() => { searchPlaces(q).then(setResults).catch(() => setResults([])) }, 300)
    return () => clearTimeout(t)
  }, [q])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" data-oid="21e74a2634" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" data-oid="2ff0a28c20" />
      <div className="relative w-full max-w-[430px] animate-fade-in rounded-t-[28px] bg-popover px-4 pb-10 pt-2 ring-1 ring-white/10" data-oid="17031ae708" data-oid-text-editable="false" data-oid-text-source="element:span|element:div|expression:1d8be682da3f|element:button|element:label|element:ul">
        <span className="mx-auto block h-1.5 w-9 rounded-full bg-white/20" data-oid="0a02e67673" />
        <div className="mt-3 flex items-center justify-between" data-oid="7913033bb1">
          <h2 className="text-[22px] font-bold" data-oid="7033371c23">Location</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-8 items-center justify-center rounded-full bg-white/10 text-foreground/70" data-oid="9a80b9dcce">
            <X className="size-4" data-oid="0d139f5014" />
          </button>
        </div>

        {data && (
          <div className="mt-4 rounded-[16px] bg-white/5 p-4 ring-1 ring-white/10" data-oid="582e3cb941">
            <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-foreground/50" data-oid="e50fa4bcc0">{data.source === "gps" ? "Device GPS" : data.source === "ip" ? "Approximate (network)" : "Searched place"}</p>
            <h3 className="mt-1 text-[17px] font-semibold" data-oid="eedb8b20f4" data-oid-text-editable="false" data-oid-text-source="expression:d7a91f861f50|expression:bff043ac54d7">{data.name}{data.region ? `, ${data.region}` : ""}</h3>
            <p className="text-[13px] text-foreground/55" data-oid="9f4a01cff7" data-oid-text-editable="false" data-oid-text-source="expression:18047b86a244|text|expression:e2427a383114|text|expression:e9d04fcc530d|expression:6815aa7620fc">{data.country} · {data.lat.toFixed(4)}, {data.lon.toFixed(4)}{data.accuracy ? ` · ±${Math.round(data.accuracy)} m` : ""}</p>
          </div>
        )}

        <button type="button" onClick={() => { onUseDevice(); onClose() }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-[14px] bg-primary py-3.5 text-[17px] font-semibold text-primary-foreground active:opacity-80" data-oid="85121de40e">
          <Navigation className="size-4 fill-current" data-oid="fac6f1126c" />
          Use My Current Location
        </button>

        <label className="mt-5 flex items-center gap-2 rounded-[12px] bg-white/10 px-3 py-2.5" data-oid="2807ad8802">
          <Search className="size-4 text-foreground/50" data-oid="9cfa085fa2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Check another place" className="w-full bg-transparent text-[16px] outline-none placeholder:text-foreground/40" data-oid="91fbef66c4" />
        </label>
        <ul className="mt-2 max-h-[36vh] overflow-y-auto" data-oid="57c6788a98">
          {results.map((p, index) => (
            <li key={`${p.lat},${p.lon}`} data-index={index} data-oid="b467875db0" data-oid-shared="true" data-oid-instance-targetable="true">
              <button type="button" onClick={() => { onPick(p); onClose() }} className="flex w-full items-center gap-3 border-b border-white/10 px-1 py-3 text-left active:bg-white/5" data-oid="6e33c08ba3" data-oid-shared="true" data-oid-instance-targetable="true">
                <MapPin className="size-4 text-foreground/50" data-oid="e45fa66c40" data-oid-shared="true" data-oid-instance-targetable="true" />
                <span className="min-w-0 flex-1" data-oid="e58fa982b4" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="block truncate text-[15px] font-medium" data-oid="52da8afc5e" data-oid-shared="true" data-oid-instance-targetable="true">{p.name}</span>
                  <span className="block truncate text-[12px] text-foreground/50" data-oid="c649ff2339" data-oid-shared="true" data-oid-instance-targetable="true">{[p.region, p.country].filter(Boolean).join(", ")}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
