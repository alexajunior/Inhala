type Props = {
  size?: number
  wordmark?: boolean
  tone?: "dark" | "light"
  className?: string
}

/** AeroHealth mark: a pair of leaf-shaped lungs, cut by two wind lines, on a deep-teal squircle. */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="AeroHealth" data-oid="469d3e695f" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">
      <defs>
        <linearGradient id="ah-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1F8A73" />
          <stop offset="100%" stopColor="#0F4F43" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#ah-bg)" />
      {/* airway */}
      <path d="M24 9.5V22.5M24 21L21.2 24.2M24 21L26.8 24.2" stroke="#F4FBF7" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* left lobe — clean air */}
      <path d="M21.2 17.2C14.2 17.4 10 25.2 10 31.2C10 36.4 13.1 39.4 17.1 39.4C20 39.4 21.2 37.3 21.2 34.4Z" fill="#F4FBF7" />
      {/* right lobe — the accent leaf */}
      <path d="M26.8 17.2C33.8 17.4 38 25.2 38 31.2C38 36.4 34.9 39.4 30.9 39.4C28 39.4 26.8 37.3 26.8 34.4Z" fill="#B9E35A" />
      {/* wind lines cut through the lobes */}
      <path d="M7.5 29.4C12.5 27.4 16.4 31.2 22.4 29" stroke="#145F51" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M25.6 33.6C30.6 31.6 34.5 35.4 40.5 33.2" stroke="#145F51" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Logo({ size = 44, wordmark = true, tone = "dark", className }: Props) {
  return (
    <div className={className ? `flex items-center gap-2.5 ${className}` : "flex items-center gap-2.5"} data-oid="9684f35184" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-classname-dynamic="true">
      <LogoMark size={size} />
      {wordmark && (
        <span className="flex flex-col leading-none" data-oid="6582ad0cb7">
          <span className={tone === "dark" ? "font-display text-[22px] tracking-tight text-foreground" : "font-display text-[22px] tracking-tight text-white"} data-oid="8101262e97" data-oid-classname-dynamic="true">
            <span className="font-extrabold" data-oid="1dc350ab5b">Aero</span>
            <span className="font-light" data-oid="e2bb14056f">Health</span>
          </span>
          <span className={tone === "dark" ? "mt-1 font-mono text-[8.5px] uppercase tracking-[0.28em] text-muted-foreground" : "mt-1 font-mono text-[8.5px] uppercase tracking-[0.28em] text-white/60"} data-oid="e6dc85fee2" data-oid-classname-dynamic="true">Breathe informed</span>
        </span>
      )}
    </div>
  )
}
