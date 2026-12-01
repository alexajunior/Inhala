type Props = { aqi: number; color: string }

// Category bands as % of the 0–300 ring.
const BANDS = [
  { from: 0, to: 16.7, color: "#2FA36B" },
  { from: 16.7, to: 33.3, color: "#D9A21B" },
  { from: 33.3, to: 50, color: "#EC7A33" },
  { from: 50, to: 66.7, color: "#E0453F" },
  { from: 66.7, to: 100, color: "#8B4BC4" },
]

/** Full circular exposure ring. */
export function AqiGauge({ aqi, color }: Props) {
  const pct = Math.min(aqi / 300, 1)
  const angle = -Math.PI / 2 + pct * Math.PI * 2
  const kx = 120 + 98 * Math.cos(angle)
  const ky = 120 + 98 * Math.sin(angle)
  return (
    <svg viewBox="0 0 240 240" className="h-auto w-full" aria-hidden="true" data-oid="25043140f9" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <g transform="rotate(-90 120 120)">
        {BANDS.map((b) => (
          <circle key={b.from} cx="120" cy="120" r="98" fill="none" stroke={b.color} strokeOpacity="0.18" strokeWidth="18" pathLength={100} strokeDasharray={`${b.to - b.from - 0.8} 100`} strokeDashoffset={-b.from} />
        ))}
        <circle
          cx="120" cy="120" r="98" fill="none" stroke={color} strokeWidth="18" strokeLinecap="round"
          pathLength={100} strokeDasharray={`${Math.max(1, pct * 100)} 100`}
          style={{ transition: "stroke-dasharray 900ms cubic-bezier(.16,1,.3,1), stroke 600ms" }}
        />
      </g>
      <circle cx="120" cy="120" r="76" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeDasharray="2 5" />
      <circle cx={kx} cy={ky} r="15" fill={color} opacity="0.25" className="pulse-ring" />
      <circle cx={kx} cy={ky} r="10" fill="#fff" stroke={color} strokeWidth="4" />
    </svg>
  )
}
