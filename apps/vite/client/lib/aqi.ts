export type Pollutants = {
  pm25: number
  pm10: number
  o3: number
  no2: number
  so2: number
  co: number
}

export type Zone = { name: string; aqi: number; x: number; y: number; note: string }

export type City = {
  id: string
  name: string
  country: string
  aqi: number
  main: string
  pollutants: Pollutants
  temp: number
  humidity: number
  wind: number
  uv: number
  hourly: number[]
  weekly: number[]
  zones: Zone[]
}

export type Category = {
  key: string
  label: string
  short: string
  min: number
  max: number
  color: string
  advice: string
}

export const CATEGORIES: Category[] = [
  { key: "good", label: "Good", short: "Good", min: 0, max: 50, color: "#2FA36B", advice: "Air quality is satisfying. A great day to be active outside." },
  { key: "moderate", label: "Moderate", short: "Moderate", min: 51, max: 100, color: "#D9A21B", advice: "Acceptable for most. Unusually sensitive people should ease off long outdoor efforts." },
  { key: "usg", label: "Unhealthy for Sensitive Groups", short: "Sensitive", min: 101, max: 150, color: "#EC7A33", advice: "People with asthma, heart disease, children and older adults should limit outdoor exertion." },
  { key: "unhealthy", label: "Unhealthy", short: "Unhealthy", min: 151, max: 200, color: "#E0453F", advice: "Everyone may begin to feel effects. Keep outdoor time short and wear a mask." },
  { key: "very", label: "Very Unhealthy", short: "Very Unhealthy", min: 201, max: 300, color: "#8B4BC4", advice: "Health alert: the risk is increased for everyone. Stay indoors with purified air." },
  { key: "hazardous", label: "Hazardous", short: "Hazardous", min: 301, max: 500, color: "#7C1D35", advice: "Emergency conditions. Avoid all outdoor activity." },
]

export function getCategory(aqi: number): Category {
  return CATEGORIES.find((c) => aqi <= c.max) ?? CATEGORIES[CATEGORIES.length - 1]
}

export const POLLUTANT_META: { key: keyof Pollutants; label: string; name: string; unit: string; limit: number }[] = [
  { key: "pm25", label: "PM2.5", name: "Fine particles", unit: "µg/m³", limit: 15 },
  { key: "pm10", label: "PM10", name: "Coarse dust", unit: "µg/m³", limit: 45 },
  { key: "o3", label: "O₃", name: "Ozone", unit: "µg/m³", limit: 100 },
  { key: "no2", label: "NO₂", name: "Traffic gas", unit: "µg/m³", limit: 25 },
  { key: "so2", label: "SO₂", name: "Sulphur dioxide", unit: "µg/m³", limit: 40 },
  { key: "co", label: "CO", name: "Carbon monoxide", unit: "mg/m³", limit: 4 },
]

export const CITIES: City[] = [
  {
    id: "accra", name: "Accra", country: "Ghana", aqi: 96, main: "PM2.5",
    pollutants: { pm25: 33.8, pm10: 61, o3: 54, no2: 22, so2: 9, co: 0.8 },
    temp: 29, humidity: 78, wind: 14, uv: 8,
    hourly: [96, 101, 108, 112, 104, 92, 84, 77, 72, 70, 74, 81],
    weekly: [88, 104, 117, 96, 79, 71, 85],
    zones: [
      { name: "Agbogbloshie", aqi: 168, x: 30, y: 62, note: "E-waste burning sites" },
      { name: "Kaneshie", aqi: 121, x: 22, y: 40, note: "Market & bus traffic" },
      { name: "Osu", aqi: 74, x: 58, y: 70, note: "Sea breeze clears air" },
      { name: "East Legon", aqi: 63, x: 66, y: 28, note: "Residential, green cover" },
      { name: "Madina", aqi: 98, x: 74, y: 12, note: "Road dust" },
      { name: "Tema", aqi: 132, x: 88, y: 52, note: "Industrial port" },
    ],
  },
  {
    id: "lagos", name: "Lagos", country: "Nigeria", aqi: 142, main: "PM2.5",
    pollutants: { pm25: 52.4, pm10: 96, o3: 61, no2: 41, so2: 18, co: 1.4 },
    temp: 31, humidity: 82, wind: 9, uv: 9,
    hourly: [142, 151, 158, 149, 137, 126, 118, 110, 112, 119, 128, 135],
    weekly: [131, 148, 156, 142, 120, 114, 127],
    zones: [
      { name: "Oshodi", aqi: 184, x: 34, y: 30, note: "Heavy traffic interchange" },
      { name: "Apapa", aqi: 171, x: 26, y: 68, note: "Port trucks idling" },
      { name: "Ikeja", aqi: 139, x: 40, y: 12, note: "Generators & roads" },
      { name: "Yaba", aqi: 128, x: 50, y: 46, note: "Dense urban core" },
      { name: "Victoria Island", aqi: 97, x: 62, y: 72, note: "Coastal winds" },
      { name: "Lekki", aqi: 88, x: 84, y: 64, note: "Lagoon breeze" },
    ],
  },
  {
    id: "nairobi", name: "Nairobi", country: "Kenya", aqi: 58, main: "PM10",
    pollutants: { pm25: 14.2, pm10: 48, o3: 47, no2: 18, so2: 6, co: 0.5 },
    temp: 22, humidity: 61, wind: 17, uv: 10,
    hourly: [58, 62, 66, 61, 54, 48, 44, 41, 42, 47, 53, 57],
    weekly: [61, 55, 49, 58, 67, 52, 46],
    zones: [
      { name: "Embakasi", aqi: 94, x: 80, y: 62, note: "Industrial area" },
      { name: "Kibera", aqi: 86, x: 30, y: 66, note: "Cooking fuel smoke" },
      { name: "CBD", aqi: 72, x: 50, y: 46, note: "Matatu traffic" },
      { name: "Westlands", aqi: 51, x: 36, y: 24, note: "Mixed use" },
      { name: "Gigiri", aqi: 34, x: 56, y: 10, note: "Forest edge" },
      { name: "Karen", aqi: 29, x: 14, y: 84, note: "Low density, trees" },
    ],
  },
  {
    id: "london", name: "London", country: "United Kingdom", aqi: 34, main: "NO₂",
    pollutants: { pm25: 7.9, pm10: 16, o3: 42, no2: 29, so2: 3, co: 0.3 },
    temp: 9, humidity: 72, wind: 21, uv: 1,
    hourly: [34, 38, 42, 45, 40, 33, 29, 26, 25, 27, 31, 35],
    weekly: [29, 37, 44, 34, 26, 22, 31],
    zones: [
      { name: "Westminster", aqi: 52, x: 46, y: 52, note: "Bus corridors" },
      { name: "Heathrow", aqi: 49, x: 8, y: 58, note: "Aviation emissions" },
      { name: "Camden", aqi: 38, x: 44, y: 24, note: "Busy high street" },
      { name: "Hackney", aqi: 33, x: 66, y: 28, note: "ULEZ effect" },
      { name: "Brixton", aqi: 31, x: 48, y: 78, note: "Residential" },
      { name: "Greenwich", aqi: 24, x: 82, y: 66, note: "Park & river air" },
    ],
  },
  {
    id: "delhi", name: "New Delhi", country: "India", aqi: 218, main: "PM2.5",
    pollutants: { pm25: 148.6, pm10: 242, o3: 38, no2: 64, so2: 21, co: 2.6 },
    temp: 18, humidity: 66, wind: 4, uv: 4,
    hourly: [218, 232, 247, 239, 221, 204, 191, 183, 187, 196, 210, 224],
    weekly: [196, 224, 251, 218, 202, 188, 209],
    zones: [
      { name: "Anand Vihar", aqi: 312, x: 84, y: 40, note: "Bus terminal & construction" },
      { name: "Okhla", aqi: 256, x: 64, y: 78, note: "Waste-to-energy plant" },
      { name: "Rohini", aqi: 238, x: 24, y: 14, note: "Stubble smoke drift" },
      { name: "Connaught Pl.", aqi: 207, x: 50, y: 42, note: "Commercial hub" },
      { name: "Dwarka", aqi: 189, x: 12, y: 66, note: "Open land dust" },
      { name: "Saket", aqi: 176, x: 46, y: 70, note: "Ridge forest nearby" },
    ],
  },
  {
    id: "la", name: "Los Angeles", country: "United States", aqi: 78, main: "O₃",
    pollutants: { pm25: 18.1, pm10: 34, o3: 132, no2: 31, so2: 4, co: 0.6 },
    temp: 24, humidity: 38, wind: 11, uv: 6,
    hourly: [78, 86, 97, 104, 99, 88, 71, 58, 52, 50, 56, 66],
    weekly: [72, 81, 94, 78, 63, 59, 70],
    zones: [
      { name: "Inglewood", aqi: 109, x: 38, y: 70, note: "Airport corridor" },
      { name: "Pasadena", aqi: 103, x: 72, y: 18, note: "Ozone pools by hills" },
      { name: "Downtown", aqi: 91, x: 56, y: 46, note: "Freeway junctions" },
      { name: "Long Beach", aqi: 84, x: 60, y: 88, note: "Port emissions" },
      { name: "Hollywood", aqi: 66, x: 40, y: 30, note: "Hillside breezes" },
      { name: "Santa Monica", aqi: 42, x: 12, y: 50, note: "Ocean air" },
    ],
  },
]

export function hourLabels(count: number): string[] {
  const now = new Date().getHours()
  return Array.from({ length: count }, (_, i) => {
    if (i === 0) return "Now"
    const h = (now + i) % 24
    const suffix = h < 12 ? "am" : "pm"
    const hh = h % 12 === 0 ? 12 : h % 12
    return `${hh}${suffix}`
  })
}

export function dayLabels(): string[] {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const today = new Date().getDay()
  return Array.from({ length: 7 }, (_, i) => (i === 6 ? "Today" : names[(today - 6 + i + 7) % 7]))
}

export type Recommendation = {
  id: string
  icon: "run" | "window" | "mask" | "purifier" | "heart" | "child"
  title: string
  detail: string
  level: "ok" | "caution" | "avoid"
}

export const PROFILE_OPTIONS = ["Asthma", "Heart condition", "Children at home", "Over 65", "Pregnant", "Runner / athlete"]

export function getRecommendations(aqi: number, profile: string[]): Recommendation[] {
  const sensitive = profile.some((p) => p !== "Runner / athlete")
  const athlete = profile.includes("Runner / athlete")
  const eff = sensitive ? aqi + 40 : aqi
  const lvl = (a: number, b: number): Recommendation["level"] => (eff <= a ? "ok" : eff <= b ? "caution" : "avoid")
  const recs: Recommendation[] = [
    {
      id: "run", icon: "run",
      title: athlete ? "Training window" : "Outdoor exercise",
      detail: eff <= 50 ? "Go for it — air is clean all day." : eff <= 120 ? "Shift workouts to early morning when levels dip." : "Move your workout indoors today.",
      level: lvl(50, 120),
    },
    {
      id: "window", icon: "window", title: "Ventilation",
      detail: eff <= 80 ? "Open windows to bring in fresh air." : "Keep windows closed during peak hours.",
      level: lvl(80, 150),
    },
    {
      id: "mask", icon: "mask", title: "Mask outdoors",
      detail: eff <= 100 ? "Not needed right now." : "Wear a fitted N95/KN95 when commuting.",
      level: lvl(100, 170),
    },
    {
      id: "purifier", icon: "purifier", title: "Air purifier",
      detail: eff <= 90 ? "Optional — indoor air should be fine." : "Run a HEPA purifier on high in bedrooms.",
      level: lvl(90, 160),
    },
  ]
  if (profile.includes("Asthma") || profile.includes("Heart condition")) {
    recs.push({
      id: "heart", icon: "heart", title: "Medication ready",
      detail: aqi <= 60 ? "Low risk today. Keep your inhaler handy anyway." : "Carry your reliever and watch for chest tightness.",
      level: aqi <= 60 ? "ok" : aqi <= 120 ? "caution" : "avoid",
    })
  }
  if (profile.includes("Children at home")) {
    recs.push({
      id: "child", icon: "child", title: "Kids' playtime",
      detail: aqi <= 70 ? "Outdoor play is safe." : "Prefer indoor play; limit recess near busy roads.",
      level: aqi <= 70 ? "ok" : aqi <= 130 ? "caution" : "avoid",
    })
  }
  return recs
}
