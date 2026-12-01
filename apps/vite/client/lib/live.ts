import type { City, Zone } from "./aqi"

export type Source = "gps" | "ip" | "search"

export type LiveAir = City & {
  lat: number
  lon: number
  region: string
  past24: number[]
  daily: number[]
  dailyDates: string[]
  source: Source
  accuracy?: number
  fetchedAt: number
  isDay: boolean
}

export type Place = { name: string; region: string; country: string; lat: number; lon: number }

const AQ = "https://air-quality-api.open-meteo.com/v1/air-quality"
const WX = "https://api.open-meteo.com/v1/forecast"

export function getDevicePosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("unsupported"))
    navigator.geolocation.getCurrentPosition(resolve, (err) => {
      // Permission refused — nothing more to try.
      if (err.code === 1) return reject(err)
      // GPS off / slow: retry with network-based (Wi-Fi / cell) location.
      navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 })
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 })
  })
}

export async function ipLocate(): Promise<Place> {
  const r = await fetch("https://get.geojs.io/v1/ip/geo.json")
  if (!r.ok) throw new Error("ip")
  const j = await r.json()
  const lat = parseFloat(j.latitude)
  const lon = parseFloat(j.longitude)
  if (Number.isNaN(lat) || Number.isNaN(lon)) throw new Error("ip")
  return { name: j.city || j.region || "Your area", region: j.region || "", country: j.country || "", lat, lon }
}

export async function reverseGeocode(lat: number, lon: number): Promise<{ name: string; region: string; country: string }> {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`)
    const j = await r.json()
    return { name: j.city || j.locality || j.principalSubdivision || "My Location", region: j.principalSubdivision || "", country: j.countryName || "" }
  } catch {
    return { name: "My Location", region: "", country: "" }
  }
}

export async function searchPlaces(q: string): Promise<Place[]> {
  if (q.trim().length < 2) return []
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`)
  const j = await r.json()
  return (j.results ?? []).map((p: { name: string; admin1?: string; country?: string; latitude: number; longitude: number }) => ({
    name: p.name, region: p.admin1 ?? "", country: p.country ?? "", lat: p.latitude, lon: p.longitude,
  }))
}

const fill = (arr: (number | null)[]) => {
  let last = arr.find((v) => v != null) ?? 0
  return arr.map((v) => {
    if (v == null) return Math.round(last)
    last = v
    return Math.round(v)
  })
}

const DIRS = ["North", "North-east", "South-east", "South", "South-west", "North-west"]
const RING_KM = 14

export async function fetchLiveAir(lat: number, lon: number, place: { name: string; region: string; country: string }, source: Source, accuracy?: number): Promise<LiveAir> {
  const aqUrl = `${AQ}?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,uv_index,us_aqi_pm2_5,us_aqi_pm10,us_aqi_ozone,us_aqi_nitrogen_dioxide,us_aqi_sulphur_dioxide,us_aqi_carbon_monoxide&hourly=us_aqi&past_days=31&forecast_days=2&timezone=auto`
  const wxUrl = `${WX}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,is_day&timezone=auto`

  const ring = DIRS.map((d, i) => {
    const a = (i * 60 * Math.PI) / 180
    const dLat = (RING_KM * Math.cos(a)) / 111
    const dLon = (RING_KM * Math.sin(a)) / (111 * Math.cos((lat * Math.PI) / 180))
    return { dir: d, lat: +(lat + dLat).toFixed(4), lon: +(lon + dLon).toFixed(4) }
  })
  const ringUrl = `${AQ}?latitude=${ring.map((p) => p.lat).join(",")}&longitude=${ring.map((p) => p.lon).join(",")}&current=us_aqi,pm2_5&timezone=auto`

  const [aqRes, wxRes, ringRes] = await Promise.all([
    fetch(aqUrl).then((r) => r.json()),
    fetch(wxUrl).then((r) => r.json()).catch(() => null),
    fetch(ringUrl).then((r) => r.json()).catch(() => null),
  ])
  if (!aqRes?.current) throw new Error("air")

  const c = aqRes.current
  const times: string[] = aqRes.hourly.time
  const series = fill(aqRes.hourly.us_aqi)
  const hourKey = String(c.time).slice(0, 13)
  let idx = times.findIndex((t) => t.startsWith(hourKey))
  if (idx < 0) idx = Math.min(series.length - 1, 31 * 24 + new Date().getHours())

  const aqi = Math.max(1, Math.round(c.us_aqi ?? series[idx]))
  const hourly = [aqi, ...series.slice(idx + 1, idx + 12)]
  const past24 = [...series.slice(Math.max(0, idx - 23), idx), aqi]

  const days = new Map<string, number[]>()
  times.slice(0, idx + 1).forEach((t, i) => {
    const d = t.slice(0, 10)
    days.set(d, [...(days.get(d) ?? []), series[i]])
  })
  const dayEntries = [...days.entries()].slice(-30)
  const daily = dayEntries.map(([, v]) => Math.round(v.reduce((a, b) => a + b, 0) / v.length))
  const dailyDates = dayEntries.map(([d]) => d)
  const weekly = daily.slice(-7)

  const subs: [string, number][] = [
    ["PM2.5", c.us_aqi_pm2_5 ?? 0], ["PM10", c.us_aqi_pm10 ?? 0], ["O₃", c.us_aqi_ozone ?? 0],
    ["NO₂", c.us_aqi_nitrogen_dioxide ?? 0], ["SO₂", c.us_aqi_sulphur_dioxide ?? 0], ["CO", c.us_aqi_carbon_monoxide ?? 0],
  ]
  const main = subs.reduce((b, s) => (s[1] > b[1] ? s : b), subs[0])[0]

  const ringList = Array.isArray(ringRes) ? ringRes : ringRes ? [ringRes] : []
  const names = await Promise.all(ring.map((p) => reverseGeocode(p.lat, p.lon).catch(() => null)))
  const zones: Zone[] = ring.map((p, i) => {
    const v = ringList[i]?.current?.us_aqi
    const nm = names[i]?.name
    return {
      name: nm && nm !== "My Location" && nm !== place.name ? nm : `${p.dir}`,
      aqi: Math.max(1, Math.round(v ?? aqi)),
      x: p.lon, y: p.lat,
      note: `${p.dir} · ${RING_KM} km · PM2.5 ${ringList[i]?.current?.pm2_5 != null ? ringList[i].current.pm2_5.toFixed(1) : "–"} µg/m³`,
    }
  })

  const w = wxRes?.current
  return {
    id: `${lat.toFixed(3)},${lon.toFixed(3)}`,
    name: place.name, region: place.region, country: place.country,
    lat, lon, source, accuracy,
    aqi, main,
    pollutants: {
      pm25: +(c.pm2_5 ?? 0).toFixed(1), pm10: Math.round(c.pm10 ?? 0), o3: Math.round(c.ozone ?? 0),
      no2: Math.round(c.nitrogen_dioxide ?? 0), so2: Math.round(c.sulphur_dioxide ?? 0), co: +((c.carbon_monoxide ?? 0) / 1000).toFixed(2),
    },
    temp: Math.round(w?.temperature_2m ?? 0), humidity: Math.round(w?.relative_humidity_2m ?? 0),
    wind: Math.round(w?.wind_speed_10m ?? 0), uv: Math.round(c.uv_index ?? 0), isDay: (w?.is_day ?? 1) === 1,
    hourly, past24, weekly, daily, dailyDates, zones,
    fetchedAt: Date.now(),
  }
}

export type GridPoint = { lat: number; lon: number; aqi: number; pm25: number; wind: number; dir: number }

/** Live AQI + wind for a lat/lon grid (one batched request each). */
export async function fetchGrid(points: { lat: number; lon: number }[]): Promise<GridPoint[]> {
  const lats = points.map((p) => p.lat.toFixed(3)).join(",")
  const lons = points.map((p) => p.lon.toFixed(3)).join(",")
  const [aq, wx] = await Promise.all([
    fetch(`${AQ}?latitude=${lats}&longitude=${lons}&current=us_aqi,pm2_5&timezone=GMT`).then((r) => r.json()),
    fetch(`${WX}?latitude=${lats}&longitude=${lons}&current=wind_speed_10m,wind_direction_10m&timezone=GMT`).then((r) => r.json()).catch(() => null),
  ])
  const aqList = Array.isArray(aq) ? aq : [aq]
  const wxList = Array.isArray(wx) ? wx : wx ? [wx] : []
  return points
    .map((p, i) => ({
      lat: p.lat, lon: p.lon,
      aqi: aqList[i]?.current?.us_aqi,
      pm25: aqList[i]?.current?.pm2_5 ?? 0,
      wind: wxList[i]?.current?.wind_speed_10m ?? 0,
      dir: wxList[i]?.current?.wind_direction_10m ?? 0,
    }))
    .filter((p) => typeof p.aqi === "number")
    .map((p) => ({ ...p, aqi: Math.max(1, Math.round(p.aqi)) }))
}

export function fromTile(x: number, y: number, z: number) {
  const n = 2 ** z
  return { lon: (x / n) * 360 - 180, lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI }
}

/** Web-mercator helpers for the live map (zoom-level tile coordinates). */
export function toTile(lat: number, lon: number, z: number) {
  const n = 2 ** z
  const r = (lat * Math.PI) / 180
  return { x: ((lon + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n }
}
