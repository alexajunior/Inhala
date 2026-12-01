import { Layers, Loader2, LocateFixed, Minus, Plus, Search, Wind, X } from "lucide-react"
import { useEffect, useMemo, useRef, useState, type PointerEvent, type WheelEvent } from "react"
import { getCategory } from "../lib/aqi"
import { fetchGrid, fromTile, toTile, type GridPoint, type LiveAir } from "../lib/live"

type Props = { data: LiveAir; onOpenLocation: () => void }
type Layer = "aqi" | "pm25"

const TILE = 256
const COLS = 6
const ROWS = 9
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
  const [z, setZ] = useState(12)
  const [center, setCenter] = useState(() => toTile(data.lat, data.lon, 12))
  const [size, setSize] = useState({ w: 430, h: 700 })
  const [layerSel, setLayer] = useState<Layer | null>(null)
  const layer: Layer = layerSel ?? "aqi"
  const [heatOn, setHeatOn] = useState(false)
  const [windOn, setWindOn] = useState(false)
  const [grid, setGrid] = useState<GridPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<number | null>(null)
  const [creditOpen, setCreditOpen] = useState(false)
  const [myPos, setMyPos] = useState<{ lat: number; lon: number; accuracy: number } | null>(null)
  const [locating, setLocating] = useState(false)
  const zRef = useRef(z)
  const centerRef = useRef(center)
  zRef.current = z
  centerRef.current = center

  const boxRef = useRef<HTMLDivElement>(null)
  const heatRef = useRef<HTMLCanvasElement>(null)
  const windRef = useRef<HTMLCanvasElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null)
  const pinch = useRef<{ dist: number } | null>(null)
  const lastTap = useRef(0)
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

  // Live grid of readings covering the visible map.
  useEffect(() => {
    const t = setTimeout(async () => {
      const id = ++fetchId.current
      setLoading(true)
      const pts: { lat: number; lon: number }[] = []
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const px = -0.08 * size.w + (c / (COLS - 1)) * size.w * 1.16
          const py = -0.06 * size.h + (r / (ROWS - 1)) * size.h * 1.12
          pts.push(fromTile(center.x + (px - size.w / 2) / TILE, center.y + (py - size.h / 2) / TILE, z))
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

  // Soft pollution overlay.
  useEffect(() => {
    const cv = heatRef.current
    if (!cv) return
    const S = 6
    const w = Math.ceil(size.w / S)
    const h = Math.ceil(size.h / S)
    cv.width = w
    cv.height = h
    const ctx = cv.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    if (!heatOn || gridPx.length === 0) return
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
        img.data[i + 3] = 95
      }
    }
    ctx.putImageData(img, 0, 0)
  }, [gridPx, layer, heatOn, size.w, size.h])

  // Animated wind streaks.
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
      const s = Math.min(g.wind, 60) * 0.05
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
    const parts = Array.from({ length: 360 }, spawn)
    let raf = 0
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (document.visibilityState === "hidden") return
      ctx.globalCompositeOperation = "destination-in"
      ctx.fillStyle = "rgba(0,0,0,0.9)"
      ctx.fillRect(0, 0, size.w, size.h)
      ctx.globalCompositeOperation = "source-over"
      ctx.strokeStyle = "rgba(26,115,232,0.55)"
      ctx.lineWidth = 1.2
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

  const zoomBy = (delta: number) => {
    const cur = zRef.current
    const nz = Math.max(4, Math.min(17, cur + delta))
    if (nz === cur) return
    const c = centerRef.current
    const ll = fromTile(c.x, c.y, cur)
    const nc = toTile(ll.lat, ll.lon, nz)
    zRef.current = nz
    centerRef.current = nc
    setSelected(null)
    setCenter(nc)
    setZ(nz)
  }
  const recenter = () => {
    const target = myPos ?? { lat: data.lat, lon: data.lon }
    const nz = Math.max(zRef.current, 14)
    const nc = toTile(target.lat, target.lon, nz)
    zRef.current = nz
    centerRef.current = nc
    setSelected(null)
    setZ(nz)
    setCenter(nc)
    if (!("geolocation" in navigator)) return
    setLocating(true)
    // Like Google Maps: ask the device for a fresh fix, then glide to it.
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const pos = { lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy }
        setMyPos(pos)
        const c2 = toTile(pos.lat, pos.lon, zRef.current)
        centerRef.current = c2
        setCenter(c2)
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    )
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y) }
      drag.current = null
      return
    }
    drag.current = { x: e.clientX, y: e.clientY, cx: center.x, cy: center.y, moved: false }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const ratio = dist / pinch.current.dist
      if (ratio > 1.35) { zoomBy(1); pinch.current = { dist } }
      else if (ratio < 0.74) { zoomBy(-1); pinch.current = { dist } }
      return
    }
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (d.moved) setCenter({ x: d.cx - dx / TILE, y: d.cy - dy / TILE })
  }
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    const d = drag.current
    drag.current = null
    if (d && !d.moved && e.target === e.currentTarget) {
      const now = Date.now()
      if (now - lastTap.current < 300) zoomBy(1)
      lastTap.current = now
    }
  }
  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 20) return
    zoomBy(e.deltaY < 0 ? 1 : -1)
  }

  const n = 2 ** z
  const tiles: { x: number; y: number; key: string }[] = []
  const x0 = Math.floor(center.x - size.w / 2 / TILE)
  const x1 = Math.floor(center.x + size.w / 2 / TILE)
  const y0 = Math.max(0, Math.floor(center.y - size.h / 2 / TILE))
  const y1 = Math.min(n - 1, Math.floor(center.y + size.h / 2 / TILE))
  for (let tx = x0; tx <= x1; tx++) for (let ty = y0; ty <= y1; ty++) tiles.push({ x: tx, y: ty, key: `${z}-${tx}-${ty}` })

  const me = toPx(myPos?.lat ?? data.lat, myPos?.lon ?? data.lon)
  const myAccuracy = myPos?.accuracy ?? data.accuracy
  const meCat = getCategory(data.aqi)
  const metersPerPx = (156543.03 * Math.cos((data.lat * Math.PI) / 180)) / n
  const accuracyPx = myAccuracy ? Math.min(160, Math.max(14, myAccuracy / metersPerPx)) : 0
  const active = selected != null ? gridPx[selected] : null
  const values = grid.map((g) => g.aqi)
  const lo = values.length ? Math.min(...values) : 0
  const hi = values.length ? Math.max(...values) : 0
  const ranked = [...data.zones].sort((a, b) => b.aqi - a.aqi)

  return (
    <div className="-mt-14 flex flex-col" data-oid="8f82db2c04" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div
        ref={boxRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={onWheel}
        className="relative h-[calc(100vh-110px)] min-h-[560px] w-full cursor-grab touch-none select-none overflow-hidden bg-[#F2EFE9] active:cursor-grabbing" data-oid="3d5621eda4" data-oid-text-editable="false" data-oid-text-source="expression:e9b33a9fe72d|element:canvas|element:canvas|expression:1c3b20b35a93|expression:08e878f19959|element:div|element:div|element:div|element:button|element:div"
      >
        {tiles.map((t, index) => (
          <img
            key={t.key}
            data-index={index}
            src={`https://tile.openstreetmap.org/${z}/${((t.x % n) + n) % n}/${t.y}.png`}
            alt=""
            draggable={false}
            className="pointer-events-none absolute saturate-[0.85]"
            style={{ left: size.w / 2 + (t.x - center.x) * TILE, top: size.h / 2 + (t.y - center.y) * TILE, width: TILE + 0.5, height: TILE + 0.5 }}
            onError={(event) => { event.currentTarget.hidden = true }} data-oid="227aa71a72" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="left,top,width,height"
          />
        ))}
        <canvas ref={heatRef} className="pointer-events-none absolute inset-0 size-full blur-[8px]" data-oid="541172fa92" />
        <canvas ref={windRef} className="pointer-events-none absolute inset-0 size-full" data-oid="cf0b9f7e6b" />

        {gridPx.map((g, index) => {
          if (g.x < 16 || g.y < 150 || g.x > size.w - 16 || g.y > size.h - 150) return null
          const val = layer === "aqi" ? g.aqi : Math.round(g.pm25)
          const col = colorAt(layer, layer === "aqi" ? g.aqi : g.pm25)
          return (
            <button
              key={`${g.lat}-${g.lon}`}
              type="button"
              data-index={index}
              aria-pressed={selected === index}
              onClick={() => setSelected(selected === index ? null : index)}
              className="absolute flex h-7 min-w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white px-1.5 text-[11px] font-bold text-white shadow-[0_1px_4px_rgba(0,0,0,0.35)] transition-transform active:scale-90 aria-pressed:z-10 aria-pressed:scale-125"
              style={{ left: g.x, top: g.y, backgroundColor: `rgb(${col.map(Math.round).join(",")})` }} data-oid="0315abe561" data-oid-shared="true" data-oid-style-dynamic="left,top,backgroundColor"
            >
              {val}
            </button>
          )
        })}

        {accuracyPx > 0 && (
          <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#4285F4]/40 bg-[#4285F4]/15" style={{ left: me.x, top: me.y, width: accuracyPx * 2, height: accuracyPx * 2 }} data-oid="e07ada36ac" data-oid-style-dynamic="left,top,width,height" />
        )}
        <div className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={{ left: me.x, top: me.y }} data-oid="1585767d3f" data-oid-style-dynamic="left,top">
          <span className="breathe absolute -inset-3 rounded-full bg-[#4285F4]/30" data-oid="e6d3bf1518" />
          <span className="relative block size-[18px] rounded-full border-[3px] border-white bg-[#4285F4] shadow-[0_1px_6px_rgba(0,0,0,0.4)]" data-oid="96524cf6b0" />
          <span className="absolute left-1/2 top-[-38px] -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-white px-2 py-0.5 text-xs font-bold text-white shadow-md" style={{ backgroundColor: meCat.color }} data-oid="3cf5876649" data-oid-text-editable="false" data-oid-text-source="text|expression:093b6c76cd49" data-oid-style-dynamic="backgroundColor">You · {data.aqi}</span>
        </div>

        <div onPointerDown={(e) => e.stopPropagation()} className="absolute inset-x-3 top-14 z-20 flex flex-col gap-2" data-oid="d34fc32675">
          <button type="button" onClick={onOpenLocation} className="flex h-12 w-full items-center gap-3 rounded-full bg-white px-4 text-left shadow-[0_2px_6px_rgba(0,0,0,0.25)] active:bg-[#F1F3F4]" data-oid="fc273f8869">
            <Search className="size-5 text-[#5F6368]" data-oid="3979610864" />
            <span className="flex-1 truncate text-[15px] text-[#5F6368]" data-oid="ef17e8b05e">Search air quality anywhere</span>
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground" data-oid="411c115ea5">
              <Wind className="size-4" data-oid="96fcfb7cad" />
            </span>
          </button>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" data-oid="bd5d715a08">
            <button type="button" aria-pressed={layerSel === "aqi"} onClick={() => setLayer(layerSel === "aqi" ? null : "aqi")} className="shrink-0 rounded-full border border-[#DADCE0] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#3C4043] shadow-sm aria-pressed:border-[#C2E7FF] aria-pressed:bg-[#C2E7FF] aria-pressed:text-[#001D35]" data-oid="8f6d294b1e">US AQI</button>
            <button type="button" aria-pressed={layerSel === "pm25"} onClick={() => setLayer(layerSel === "pm25" ? null : "pm25")} className="shrink-0 rounded-full border border-[#DADCE0] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#3C4043] shadow-sm aria-pressed:border-[#C2E7FF] aria-pressed:bg-[#C2E7FF] aria-pressed:text-[#001D35]" data-oid="5b7dfdeb39">PM2.5</button>
            <button type="button" aria-pressed={heatOn} onClick={() => setHeatOn(!heatOn)} className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#3C4043] shadow-sm aria-pressed:border-[#C2E7FF] aria-pressed:bg-[#C2E7FF] aria-pressed:text-[#001D35]" data-oid="171f5ee280">
              <Layers className="size-3.5" data-oid="2fe223c271" />
              Heatmap
            </button>
            <button type="button" aria-pressed={windOn} onClick={() => setWindOn(!windOn)} className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#3C4043] shadow-sm aria-pressed:border-[#C2E7FF] aria-pressed:bg-[#C2E7FF] aria-pressed:text-[#001D35]" data-oid="1cd11c1b00">
              <Wind className="size-3.5" data-oid="eb3714f821" />
              Wind
            </button>
          </div>
        </div>

        <div onPointerDown={(e) => e.stopPropagation()} className="absolute bottom-44 right-3 z-20 flex flex-col gap-3" data-oid="201ee2acd7">
          <div className="flex flex-col overflow-hidden rounded-lg bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]" data-oid="f00e5f4471">
            <button type="button" onClick={() => zoomBy(1)} aria-label="Zoom in" className="flex size-10 items-center justify-center text-[#5F6368] active:bg-[#F1F3F4]" data-oid="a6fae69936"><Plus className="size-5" data-oid="a793902c0f" /></button>
            <span className="mx-2 h-px bg-[#E8EAED]" data-oid="38474ee1a9" />
            <button type="button" onClick={() => zoomBy(-1)} aria-label="Zoom out" className="flex size-10 items-center justify-center text-[#5F6368] active:bg-[#F1F3F4]" data-oid="c85f39643c"><Minus className="size-5" data-oid="005bfd60ea" /></button>
          </div>
          <button type="button" onClick={recenter} data-locating={locating} aria-label="Show my location" className="data-[locating=true]:animate-pulse flex size-12 items-center justify-center rounded-full bg-white text-[#1A73E8] shadow-[0_2px_6px_rgba(0,0,0,0.3)] active:bg-[#F1F3F4]" data-oid="e3d3cb402a">
            <LocateFixed className="size-5" data-oid="c48ea90827" />
          </button>
        </div>

        <button type="button" onClick={() => setCreditOpen(!creditOpen)} aria-label="Map credits" aria-expanded={creditOpen} className="absolute bottom-[150px] left-2 flex h-5 items-center rounded-full bg-white/80 px-1.5 text-[9px] font-semibold text-[#5F6368] shadow-sm" data-oid="66264ef7be">
          {creditOpen ? "© OpenStreetMap contributors" : "ⓘ"}
        </button>

        <div onPointerDown={(e) => e.stopPropagation()} className="absolute inset-x-0 bottom-0 z-20 rounded-t-[24px] bg-white px-4 pb-4 pt-2 shadow-[0_-2px_10px_rgba(0,0,0,0.15)]" data-oid="47bfb60e2f" data-oid-text-editable="false" data-oid-text-source="element:span|expression:69e4989c2e7a">
          <span className="mx-auto block h-1 w-9 rounded-full bg-[#DADCE0]" data-oid="064a26501e" />
          {active ? (
            <div className="mt-3 flex items-center gap-3" data-oid="50902aca96">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-white" style={{ backgroundColor: getCategory(active.aqi).color }} data-oid="8651280bc5" data-oid-style-dynamic="backgroundColor">{active.aqi}</span>
              <div className="min-w-0 flex-1" data-oid="c4e7af15a1">
                <h2 className="text-base font-semibold text-[#202124]" data-oid="31781e4630">{getCategory(active.aqi).label}</h2>
                <p className="text-[13px] text-[#5F6368]" data-oid="481ed6975d" data-oid-text-editable="false" data-oid-text-source="text|expression:73cfdb0273dc|text|expression:b6e5f5fbd76d|text|expression:716d311550ed">PM2.5 {active.pm25.toFixed(1)} µg/m³ · Wind {Math.round(active.wind)} km/h {compass(active.dir)}</p>
                <p className="text-[12px] text-[#5F6368]" data-oid="872b94c726" data-oid-text-editable="false" data-oid-text-source="expression:0c2be6394bb1|text">{distanceKm(data, active).toFixed(1)} km from you</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="flex size-9 items-center justify-center rounded-full bg-[#F1F3F4] text-[#5F6368]" data-oid="9276ed3ea9"><X className="size-4" data-oid="5f4fd83a95" /></button>
            </div>
          ) : (
            <div className="mt-3" data-oid="4750c75bd5">
              <div className="flex items-center justify-between" data-oid="d6376c7261">
                <h2 className="text-base font-semibold text-[#202124]" data-oid="0de3897e6b">{data.name}</h2>
                <span className="flex items-center gap-1.5 text-[12px] text-[#5F6368]" data-oid="d9705a926d" data-oid-text-editable="false" data-oid-text-source="expression:3f034f4216ef|expression:957b98f30855">
                  {loading ? <Loader2 className="size-3 animate-spin" data-oid="62e7b1c728" /> : <span className="live-dot size-1.5 rounded-full bg-[#E0453F]" data-oid="44b822e88a" />}
                  {loading ? "Updating…" : `${grid.length} live points · ${lo}–${hi}`}
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-[linear-gradient(90deg,#2FA36B,#D9A21B,#EC7A33,#E0453F,#8B4BC4,#7C1D35)]" data-oid="5cae63ded4" />
              <div className="mt-1 flex justify-between text-[10px] text-[#5F6368]" data-oid="e5e7a1354a">
                <span data-oid="0f4967c359">Good</span>
                <span data-oid="4bd1f243fa">Moderate</span>
                <span data-oid="4571ccf43e">Unhealthy</span>
                <span data-oid="3f5871ef95">Hazardous</span>
              </div>
              <p className="mt-2 text-[11px] text-[#80868B]" data-oid="902b01b22f">Drag, pinch or double-tap to explore · tap a dot for details</p>
            </div>
          )}
        </div>
      </div>

      <section className="mx-5 mt-5 overflow-hidden rounded-[28px] bg-card ring-1 ring-border" data-oid="d744ef944a">
        <h2 className="px-5 pb-2 pt-4 font-display text-lg font-bold" data-oid="5fb4f75091">Nearby places</h2>
        <ul data-oid="75249298b5">
          {ranked.map((zn, index) => (
            <li key={`${zn.name}-${index}`} data-index={index} className="flex items-center gap-3 border-t border-border px-5 py-3" data-oid="ce0c7532b9" data-oid-shared="true" data-oid-instance-targetable="true">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold text-white" style={{ backgroundColor: getCategory(zn.aqi).color }} data-oid="45d62e0e73" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="backgroundColor">{zn.aqi}</span>
              <span className="min-w-0 flex-1" data-oid="922959927e" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="block truncate text-sm font-semibold" data-oid="604218b335" data-oid-shared="true" data-oid-instance-targetable="true">{zn.name}</span>
                <span className="block truncate text-xs text-muted-foreground" data-oid="aa39ce762f" data-oid-shared="true" data-oid-instance-targetable="true">{zn.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
