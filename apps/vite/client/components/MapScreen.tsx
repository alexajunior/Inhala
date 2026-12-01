import { Layers, Loader2, LocateFixed, Minus, Navigation, Plus, Wind, X } from "lucide-react"
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react"
import { getCategory } from "../lib/aqi"
import { fetchGrid, fromTile, toTile, type GridPoint, type LiveAir } from "../lib/live"

type Props = { data: LiveAir; onOpenLocation: () => void }
type Layer = "aqi" | "pm25"

const TILE = 256
const COLS = 6
const ROWS = 8
const STOPS: Record<Layer, [number, number[]][]> = {
  aqi: [[0, [47, 163, 107]], [50, [217, 162, 27]], [100, [236, 122, 51]], [150, [224, 69, 63]], [200, [139, 75, 196]], [300, [124, 29, 53]]],
  pm25: [[0, [47, 163, 107]], [12, [217, 162, 27]], [35, [236, 122, 51]], [55, [224, 69, 63]], [150, [139, 75, 196]], [250, [124, 29, 53]]],
}

function colorAt(layer: Layer, v: number) {
  const s = STOPS[layer]
  if (v <= s[0][0]) return s[0][1]
  for (let i = 1; i < s.length; i++) {
    if (v <= s[i][0]) {
      const t = (v - s[i - 1][0]) / (s[i][0] - s[i - 1][0])
      return s[i - 1][1].map((c, k) => c + (s[i][1][k] - c) * t)
    }
  }
  return s[s.length - 1][1]
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
const compass = (deg: number) => COMPASS[Math.round(deg / 45) % 8]

function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180
  const d = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(d))
}

export function MapScreen({ data, onOpenLocation }: Props) {
  const [z, setZ] = useState(9)
  const [center, setCenter] = useState(() => toTile(data.lat, data.lon, 9))
  const [size, setSize] = useState({ w: 390, h: 540 })
  const [layer, setLayer] = useState<Layer>("aqi")
  const [windOn, setWindOn] = useState(true)
  const [grid, setGrid] = useState<GridPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<number | null>(null)

  const boxRef = useRef<HTMLDivElement>(null)
  const heatRef = useRef<HTMLCanvasElement>(null)
  const windRef = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean; id: number } | null>(null)
  const fetchId = useRef(0)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const toPx = (lat: number, lon: number) => {
    const t = toTile(lat, lon, z)
    return { x: size.w / 2 + (t.x - center.x) * TILE, y: size.h / 2 + (t.y - center.y) * TILE }
  }

  // Fetch a live grid covering the visible map (debounced while panning).
  useEffect(() => {
    const t = setTimeout(async () => {
      const id = ++fetchId.current
      setLoading(true)
      const pts: { lat: number; lon: number }[] = []
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const px = -0.08 * size.w + (c / (COLS - 1)) * size.w * 1.16
          const py = -0.06 * size.h + (r / (ROWS - 1)) * size.h * 1.12
          const tx = center.x + (px - size.w / 2) / TILE
          const ty = center.y + (py - size.h / 2) / TILE
          pts.push(fromTile(tx, ty, z))
        }
      }
      try {
        const g = await fetchGrid(pts)
        if (id === fetchId.current) { setGrid(g); setSelected(null) }
      } catch {
        /* keep previous grid */
      } finally {
        if (id === fetchId.current) setLoading(false)
      }
    }, 450)
    return () => clearTimeout(t)
  }, [z, center.x, center.y, size.w, size.h])

  const gridPx = useMemo(
    () => grid.map((g) => ({ ...g, ...toPx(g.lat, g.lon) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [grid, z, center.x, center.y, size.w, size.h],
  )

  // Interpolated heat layer.
  useEffect(() => {
    const cv = heatRef.current
    if (!cv || gridPx.length === 0) return
    const S = 6
    const w = Math.ceil(size.w / S)
    const h = Math.ceil(size.h / S)
    cv.width = w
    cv.height = h
    const ctx = cv.getContext("2d")
    if (!ctx) return
    const img = ctx.createImageData(w, h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x * S + S / 2
        const py = y * S + S / 2
        let num = 0
        let den = 0
        for (const g of gridPx) {
          const d2 = (g.x - px) ** 2 + (g.y - py) ** 2 + 400
          const wt = 1 / (d2 * d2)
          num += (layer === "aqi" ? g.aqi : g.pm25) * wt
          den += wt
        }
        const col = colorAt(layer, num / den)
        const i = (y * w + x) * 4
        img.data[i] = col[0]
        img.data[i + 1] = col[1]
        img.data[i + 2] = col[2]
        img.data[i + 3] = 150
      }
    }
    ctx.putImageData(img, 0, 0)
  }, [gridPx, layer, size.w, size.h])

  // Animated wind particles.
  useEffect(() => {
    const cv = windRef.current
    if (!cv) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    cv.width = size.w * dpr
    cv.height = size.h * dpr
    const ctx = cv.getContext("2d")
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size.w, size.h)
    if (!windOn || gridPx.length === 0) return

    const field = gridPx.map((g) => {
      const rad = (g.dir * Math.PI) / 180
      const s = Math.min(g.wind, 60) * 0.055
      return { x: g.x, y: g.y, u: -Math.sin(rad) * s, v: Math.cos(rad) * s }
    })
    const vec = (px: number, py: number) => {
      let u = 0, v = 0, den = 0
      for (const f of field) {
        const wt = 1 / ((f.x - px) ** 2 + (f.y - py) ** 2 + 900)
        u += f.u * wt
        v += f.v * wt
        den += wt
      }
      return { u: u / den, v: v / den }
    }
    const spawn = () => ({ x: Math.random() * size.w, y: Math.random() * size.h, age: Math.floor(Math.random() * 90) })
    const parts = Array.from({ length: 420 }, spawn)
    let raf = 0
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (document.visibilityState === "hidden") return
      ctx.globalCompositeOperation = "destination-in"
      ctx.fillStyle = "rgba(0,0,0,0.9)"
      ctx.fillRect(0, 0, size.w, size.h)
      ctx.globalCompositeOperation = "source-over"
      ctx.strokeStyle = "rgba(255,255,255,0.75)"
      ctx.lineWidth = 1.1
      ctx.beginPath()
      for (const p of parts) {
        const { u, v } = vec(p.x, p.y)
        const nx = p.x + u
        const ny = p.y + v
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(nx, ny)
        p.x = nx
        p.y = ny
        p.age += 1
        if (p.age > 90 || nx < 0 || ny < 0 || nx > size.w || ny > size.h) Object.assign(p, spawn(), { age: 0 })
      }
      ctx.stroke()
    }
    frame()
    return () => cancelAnimationFrame(raf)
  }, [gridPx, windOn, size.w, size.h])

  const zoomTo = (nz: number) => {
    const clamped = Math.max(3, Math.min(12, nz))
    const ll = fromTile(center.x, center.y, z)
    setCenter(toTile(ll.lat, ll.lon, clamped))
    setZ(clamped)
  }
  const recenter = () => { setCenter(toTile(data.lat, data.lon, z)) }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, cx: center.x, cy: center.y, moved: false, id: e.pointerId }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true
      e.currentTarget.setPointerCapture(d.id)
    }
    if (d.moved) setCenter({ x: d.cx - dx / TILE, y: d.cy - dy / TILE })
  }
  const onUp = () => { drag.current = null }

  const n = 2 ** z
  const tiles: { x: number; y: number; key: string }[] = []
  const x0 = Math.floor(center.x - size.w / 2 / TILE)
  const x1 = Math.floor(center.x + size.w / 2 / TILE)
  const y0 = Math.max(0, Math.floor(center.y - size.h / 2 / TILE))
  const y1 = Math.min(n - 1, Math.floor(center.y + size.h / 2 / TILE))
  for (let tx = x0; tx <= x1; tx++) for (let ty = y0; ty <= y1; ty++) tiles.push({ x: tx, y: ty, key: `${z}-${tx}-${ty}` })

  const me = toPx(data.lat, data.lon)
  const meCat = getCategory(data.aqi)
  const active = selected != null ? gridPx[selected] : null
  const values = grid.map((g) => g.aqi)
  const lo = values.length ? Math.min(...values) : 0
  const hi = values.length ? Math.max(...values) : 0
  const ranked = [...data.zones].sort((a, b) => b.aqi - a.aqi)

  return (
    <div className="flex flex-col gap-4 px-5" data-oid="30f59db007" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <header className="flex items-end justify-between" data-oid="962c8eecd7">
        <div data-oid="63b793e7d2">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground" data-oid="42a4906695">Live air · Earth view</p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight" data-oid="7807023adb">Air Map</h1>
        </div>
        <button type="button" onClick={onOpenLocation} className="flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-sm font-semibold ring-1 ring-border active:scale-95" data-oid="5ead5c132e" data-oid-text-editable="false">
          <Navigation className="size-3.5 fill-current text-primary" data-oid="c4ba215c50" />
          {data.name}
        </button>
      </header>

      <div
        ref={boxRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="relative h-[560px] w-full cursor-grab touch-none select-none overflow-hidden rounded-[32px] bg-[#0E1416] shadow-[0_30px_60px_-30px_rgba(5,40,35,0.8)] ring-1 ring-border active:cursor-grabbing" data-oid="c209abe7a8" data-oid-text-editable="false" data-oid-text-source="expression:110ee7273e90|element:canvas|expression:e71d569e7400|element:canvas|expression:7b9d721c29d4|element:div|element:div|element:div|element:div|element:div|expression:4fbb87c9088c|element:p"
      >
        {tiles.map((t, index) => (
          <img
            key={t.key}
            data-index={index}
            src={`https://a.basemaps.cartocdn.com/dark_nolabels/${z}/${((t.x % n) + n) % n}/${t.y}@2x.png`}
            alt=""
            draggable={false}
            className="pointer-events-none absolute"
            style={{ left: size.w / 2 + (t.x - center.x) * TILE, top: size.h / 2 + (t.y - center.y) * TILE, width: TILE + 1, height: TILE + 1 }}
            onError={(event) => { event.currentTarget.hidden = true }} data-oid="9f8db3de73" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="left,top,width,height"
          />
        ))}
        <canvas ref={heatRef} className="pointer-events-none absolute inset-0 size-full mix-blend-screen blur-[6px]" style={{ imageRendering: "auto" }} data-oid="0c6c01f0f9" />
        {tiles.map((t, index) => (
          <img
            key={`l-${t.key}`}
            data-index={index}
            src={`https://a.basemaps.cartocdn.com/dark_only_labels/${z}/${((t.x % n) + n) % n}/${t.y}@2x.png`}
            alt=""
            draggable={false}
            className="pointer-events-none absolute opacity-80"
            style={{ left: size.w / 2 + (t.x - center.x) * TILE, top: size.h / 2 + (t.y - center.y) * TILE, width: TILE + 1, height: TILE + 1 }}
            onError={(event) => { event.currentTarget.hidden = true }} data-oid="f2e91bfaa8" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="left,top,width,height"
          />
        ))}
        <canvas ref={windRef} className="pointer-events-none absolute inset-0 size-full" data-oid="36bc4d42e9" />

        {gridPx.map((g, index) => {
          if (g.x < 12 || g.y < 70 || g.x > size.w - 12 || g.y > size.h - 70) return null
          const val = layer === "aqi" ? g.aqi : Math.round(g.pm25)
          const col = colorAt(layer, layer === "aqi" ? g.aqi : g.pm25)
          return (
            <button
              key={`${g.lat}-${g.lon}`}
              type="button"
              data-index={index}
              aria-pressed={selected === index}
              onClick={() => setSelected(selected === index ? null : index)}
              className="absolute flex h-7 min-w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-bold text-white shadow-[0_2px_8px_rgba(0,0,0,0.5)] ring-1 ring-white/40 transition-transform active:scale-90 aria-pressed:z-10 aria-pressed:scale-125 aria-pressed:ring-2 aria-pressed:ring-white"
              style={{ left: g.x, top: g.y, backgroundColor: `rgb(${col.map(Math.round).join(",")})` }} data-oid="6d22339b9a" data-oid-shared="true" data-oid-style-dynamic="left,top,backgroundColor"
            >
              {val}
            </button>
          )
        })}

        <div className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={{ left: me.x, top: me.y }} data-oid="3e87e93189" data-oid-style-dynamic="left,top">
          <span className="breathe absolute -inset-4 rounded-full bg-white/25" data-oid="9697ae849d" />
          <span className="relative flex size-11 items-center justify-center rounded-full border-[3px] border-white font-display text-sm font-extrabold text-white shadow-xl" style={{ backgroundColor: meCat.color }} data-oid="bc6e70b56d" data-oid-style-dynamic="backgroundColor">{data.aqi}</span>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent" data-oid="adc177f3d9" />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between" data-oid="550dc4d631">
          <div className="flex rounded-full bg-black/55 p-1 backdrop-blur-md" data-oid="1c3e8b7407">
            <button type="button" aria-pressed={layer === "aqi"} onClick={() => setLayer("aqi")} className="rounded-full px-3 py-1.5 text-xs font-bold text-white/70 aria-pressed:bg-white aria-pressed:text-foreground" data-oid="ec2569db29">US AQI</button>
            <button type="button" aria-pressed={layer === "pm25"} onClick={() => setLayer("pm25")} className="rounded-full px-3 py-1.5 text-xs font-bold text-white/70 aria-pressed:bg-white aria-pressed:text-foreground" data-oid="47ed191e34">PM2.5</button>
          </div>
          <button type="button" aria-pressed={windOn} onClick={() => setWindOn(!windOn)} className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-2 text-xs font-bold text-white/70 backdrop-blur-md aria-pressed:bg-accent aria-pressed:text-accent-foreground" data-oid="febc838917">
            <Wind className="size-3.5" data-oid="563d382bd8" />
            Wind
          </button>
        </div>
        <div className="absolute left-3 top-16 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white/85 backdrop-blur-md" data-oid="370718946f" data-oid-text-editable="false" data-oid-text-source="expression:ec26d604e63e|expression:4ea80e31abca">
          {loading ? <Loader2 className="size-3 animate-spin" data-oid="af8474ce65" /> : <span className="live-dot size-1.5 rounded-full bg-[#E0453F]" data-oid="998d95b366" />}
          {loading ? "Sampling live air…" : `${grid.length} live points · ${lo}–${hi} AQI`}
        </div>

        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-black/55 backdrop-blur-md" data-oid="c6383edcbf">
          <button type="button" onClick={() => zoomTo(z + 1)} aria-label="Zoom in" className="flex size-10 items-center justify-center text-white active:bg-white/10" data-oid="3cf5876649"><Plus className="size-4" data-oid="9f38594308" /></button>
          <span className="mx-2 h-px bg-white/15" data-oid="d386ccab88" />
          <button type="button" onClick={() => zoomTo(z - 1)} aria-label="Zoom out" className="flex size-10 items-center justify-center text-white active:bg-white/10" data-oid="573cee5f52"><Minus className="size-4" data-oid="63b26458ff" /></button>
          <span className="mx-2 h-px bg-white/15" data-oid="6bac6f570c" />
          <button type="button" onClick={recenter} aria-label="Recenter on me" className="flex size-10 items-center justify-center text-accent active:bg-white/10" data-oid="fc273f8869"><LocateFixed className="size-4" data-oid="b5b8c9fbd9" /></button>
        </div>

        {active ? (
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[22px] bg-black/70 p-3 text-white backdrop-blur-md" data-oid="d2546b096e">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold" style={{ backgroundColor: getCategory(active.aqi).color }} data-oid="e48fa4bcdd" data-oid-style-dynamic="backgroundColor">{active.aqi}</span>
            <div className="min-w-0 flex-1" data-oid="ca8c657ee8">
              <h2 className="text-sm font-bold" data-oid="ff366299cd">{getCategory(active.aqi).label}</h2>
              <p className="text-[11px] text-white/70" data-oid="3a844d01d6" data-oid-text-editable="false" data-oid-text-source="text|expression:73cfdb0273dc|text|expression:b6e5f5fbd76d|text|expression:716d311550ed">PM2.5 {active.pm25.toFixed(1)} µg/m³ · Wind {Math.round(active.wind)} km/h {compass(active.dir)}</p>
              <p className="text-[11px] text-white/50" data-oid="f3e10bdf1c" data-oid-text-editable="false" data-oid-text-source="expression:37ac32163e5c|text|expression:5f510b4a676e|text|expression:2043d9bd7567">{Math.round(distanceKm(data, active))} km from you · {active.lat.toFixed(2)}, {active.lon.toFixed(2)}</p>
            </div>
            <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="flex size-8 items-center justify-center rounded-full bg-white/10" data-oid="573728ab50"><X className="size-4" data-oid="1ef7f1130d" /></button>
          </div>
        ) : (
          <div className="absolute inset-x-3 bottom-3 rounded-[18px] bg-black/55 px-3 py-2.5 backdrop-blur-md" data-oid="143cb264cc">
            <div className="flex items-center justify-between text-[10px] font-semibold text-white/70" data-oid="9001a61b4c">
              <span className="flex items-center gap-1" data-oid="9c2c526bfe" data-oid-text-editable="false"><Layers className="size-3" data-oid="f9127fad19" />{layer === "aqi" ? "US AQI" : "PM2.5 µg/m³"}</span>
              <span data-oid="6ad9f7ab09">Drag to explore · tap a dot</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-[linear-gradient(90deg,#2FA36B,#D9A21B,#EC7A33,#E0453F,#8B4BC4,#7C1D35)]" data-oid="4c779825d9" />
            <div className="mt-1 flex justify-between font-mono text-[9px] text-white/60" data-oid="d88ea19584">
              <span data-oid="36d0fe01ee">0</span>
              <span data-oid="35dbaac5af">{layer === "aqi" ? "50" : "12"}</span>
              <span data-oid="e043591e80">{layer === "aqi" ? "100" : "35"}</span>
              <span data-oid="e15f0f4b96">{layer === "aqi" ? "150" : "55"}</span>
              <span data-oid="e46a6aa123">{layer === "aqi" ? "200" : "150"}</span>
              <span data-oid="9b649ebcb1">{layer === "aqi" ? "300+" : "250+"}</span>
            </div>
          </div>
        )}
        <p className="pointer-events-none absolute bottom-[86px] right-3 text-[8px] text-white/40" data-oid="00993453ea">© OpenStreetMap · © CARTO · Open-Meteo</p>
      </div>

      <section className="overflow-hidden rounded-[28px] bg-card ring-1 ring-border" data-oid="70b360b68f">
        <h2 className="px-5 pb-2 pt-4 font-display text-lg font-bold" data-oid="47bfb60e2f">Nearby places</h2>
        <ul data-oid="149fe0ae30">
          {ranked.map((zn, index) => (
            <li key={`${zn.name}-${index}`} data-index={index} className="flex items-center gap-3 border-t border-border px-5 py-3" data-oid="50902aca96" data-oid-shared="true" data-oid-instance-targetable="true">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold text-white" style={{ backgroundColor: getCategory(zn.aqi).color }} data-oid="8651280bc5" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor">{zn.aqi}</span>
              <span className="min-w-0 flex-1" data-oid="c4e7af15a1" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="block truncate text-sm font-semibold" data-oid="31781e4630" data-oid-shared="true" data-oid-instance-targetable="true">{zn.name}</span>
                <span className="block truncate text-xs text-muted-foreground" data-oid="481ed6975d" data-oid-shared="true" data-oid-instance-targetable="true">{zn.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
