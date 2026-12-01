import { Check, Search, X } from "lucide-react"
import { useState } from "react"
import { CITIES, getCategory } from "../lib/aqi"

type Props = { open: boolean; currentId: string; onSelect: (id: string) => void; onClose: () => void }

export function CitySheet({ open, currentId, onSelect, onClose }: Props) {
  const [q, setQ] = useState("")
  if (!open) return null
  const list = CITIES.filter((c) => `${c.name} ${c.country}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" data-oid="c625833d35" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" data-oid="e848012d4b" />
      <div className="relative w-full max-w-[430px] animate-fade-in rounded-t-[32px] bg-card px-5 pb-10 pt-3 shadow-2xl" data-oid="49e22a3a8d">
        <span className="mx-auto block h-1.5 w-10 rounded-full bg-muted" data-oid="5e10116b3f" />
        <div className="mt-4 flex items-center justify-between" data-oid="ceafeafb34">
          <h2 className="font-display text-2xl font-bold" data-oid="26620106c3">Locations</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-10 items-center justify-center rounded-full bg-muted" data-oid="85584c3b3e">
            <X className="size-4" data-oid="00ef2793b4" />
          </button>
        </div>
        <label className="mt-4 flex items-center gap-2 rounded-2xl bg-muted px-4 py-3" data-oid="2408fc2f9a">
          <Search className="size-4 text-muted-foreground" data-oid="f165321dfa" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search city" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" data-oid="e0e763680d" />
        </label>
        <ul className="mt-3 flex max-h-[50vh] flex-col gap-2 overflow-y-auto" data-oid="2cbc8e6cdf" data-oid-text-editable="false" data-oid-text-source="expression:f8fc25242adc|expression:bc4764c5928e">
          {list.map((c, index) => {
            const cat = getCategory(c.aqi)
            return (
              <li key={c.id} data-index={index} data-oid="b967205963" data-oid-shared="true" data-oid-instance-targetable="true">
                <button
                  type="button"
                  onClick={() => { onSelect(c.id); onClose() }}
                  aria-selected={c.id === currentId}
                  className="flex w-full items-center gap-3 rounded-2xl p-3 text-left ring-1 ring-border active:scale-[0.98] aria-selected:bg-secondary aria-selected:ring-primary" data-oid="1a4dde29a4" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:span|element:span|expression:8042a41b7108"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl font-mono text-sm font-bold text-white" style={{ backgroundColor: cat.color }} data-oid="8817628db8" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor">{c.aqi}</span>
                  <span className="flex-1" data-oid="776c9434e6" data-oid-shared="true" data-oid-instance-targetable="true">
                    <span className="block font-display text-base font-semibold" data-oid="b3251d1dde" data-oid-shared="true" data-oid-instance-targetable="true">{c.name}</span>
                    <span className="block text-xs text-muted-foreground" data-oid="c03997724a" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:551f9b87b9ea|text|expression:b9cfc79bb8f0">{c.country} · {cat.short}</span>
                  </span>
                  {c.id === currentId && <Check className="size-5 text-primary" data-oid="9e1664089b" data-oid-shared="true" />}
                </button>
              </li>
            )
          })}
          {list.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground" data-oid="bb718b2d4d">No matching city</li>}
        </ul>
      </div>
    </div>
  )
}
