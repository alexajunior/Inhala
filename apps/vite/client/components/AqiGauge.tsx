type Props = { aqi: number; color: string }

export function AqiGauge({ aqi, color }: Props) {
  const pct = Math.min(aqi / 300, 1) * 100
  const angle = Math.PI * (1 - Math.min(aqi / 300, 1))
  const kx = 120 + 96 * Math.cos(angle)
  const ky = 120 - 96 * Math.sin(angle)
  return (
    <svg viewBox="0 0 240 132" className="h-auto w-full" aria-hidden="true" data-oid="ca3cb06eb8" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <defs>
        <linearGradient id="aqi-scale" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#2FA36B" />
          <stop offset="30%" stopColor="#D9A21B" />
          <stop offset="50%" stopColor="#EC7A33" />
          <stop offset="66%" stopColor="#E0453F" />
          <stop offset="100%" stopColor="#8B4BC4" />
        </linearGradient>
      </defs>
      <path d="M24 120 A96 96 0 0 1 216 120" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="16" strokeLinecap="round" />
      <path
        d="M24 120 A96 96 0 0 1 216 120"
        fill="none"
        stroke="url(#aqi-scale)"
        strokeWidth="16"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${pct} 100`}
        style={{ transition: "stroke-dasharray 900ms cubic-bezier(.16,1,.3,1)" }}
      />
      <circle cx={kx} cy={ky} r="13" fill={color} opacity="0.25" className="pulse-ring" />
      <circle cx={kx} cy={ky} r="9" fill="#fff" stroke={color} strokeWidth="4" />
    </svg>
  )
}
