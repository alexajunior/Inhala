import { HeartPulse, Volume2, VolumeX, Wind } from "lucide-react"
import { useEffect, useRef, useState } from "react"

type Props = { onDone: () => void }

const VIDEO_ID = "0q0PhpuFH4Y"
const DURATION = 20
const BRAND_SECONDS = 5

export function NewsIntro({ onDone }: Props) {
  const [phase, setPhase] = useState<"playing" | "brand">("playing")
  const [elapsed, setElapsed] = useState(0)
  const elapsedRef = useRef(0)
  elapsedRef.current = elapsed
  const [muted, setMuted] = useState(true)
  const [paused, setPaused] = useState(false)
  const [soundStart] = useState<number | null>(null)
  const mutedRef = useRef(true)
  const confirmedSound = useRef(false)
  mutedRef.current = muted
  const [brandLeft, setBrandLeft] = useState(BRAND_SECONDS)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const timer = useRef<number | null>(null)
  const startAt = useRef(0)
  const playing = useRef(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const post = (msg: object) => frameRef.current?.contentWindow?.postMessage(JSON.stringify(msg), "*")
  const send = (func: string, args: unknown[] = []) => post({ event: "command", func, args })
  const stopTimer = () => { if (timer.current) window.clearInterval(timer.current); timer.current = null }
  useEffect(() => () => stopTimer(), [])

  const beginCountdown = () => {
    if (timer.current) return
    startAt.current = performance.now()
    timer.current = window.setInterval(() => {
      const sec = (performance.now() - startAt.current) / 1000
      setElapsed(sec)
      if (sec >= DURATION) { stopTimer(); send("pauseVideo"); setPhase("brand") }
    }, 100)
  }

  useEffect(() => {
    if (phase !== "playing") return
    const onMsg = (e: MessageEvent) => {
      if (typeof e.data !== "string" || !e.origin.includes("youtube")) return
      try {
        const d = JSON.parse(e.data)
        const info = d?.info
        if (info?.playerState === 1 || (d?.event === "onStateChange" && info === 1)) { playing.current = true; setPaused(false); beginCountdown() }
        const st = typeof info === "number" ? info : info?.playerState
        // Never let YouTube's pause / end screen ("More videos", next video) stay up — cover it and resume.
        if (playing.current && (st === 2 || st === 0)) {
          setPaused(true)
          window.setTimeout(() => send("playVideo"), 60)
        }
        if (typeof info?.muted === "boolean") { setMuted(info.muted); confirmedSound.current = !info.muted }
      } catch { /* ignore */ }
    }
    window.addEventListener("message", onMsg)
    // 1) Try to start with sound. 2) If the browser blocks that, start muted so it still plays automatically.
    const soundCheck = window.setTimeout(() => { if (!playing.current) { send("mute"); send("playVideo") } }, 1500)
    const kick = window.setInterval(() => {
      if (playing.current) return
      post({ event: "listening", id: 1, channel: "widget" })
      send("playVideo")
    }, 800)
    const fallback = window.setTimeout(beginCountdown, 5000)
    // With controls hidden, a tap on the video gives the player permission for sound: unmute and keep playing.
    const onBlur = () => window.setTimeout(() => {
      if (document.activeElement !== frameRef.current) return
      send("unMute")
      send("setVolume", [100])
      send("playVideo")
      setMuted(false)
      window.setTimeout(() => send("playVideo"), 300)
      window.setTimeout(() => send("playVideo"), 900)
    }, 0)
    window.addEventListener("blur", onBlur)
    return () => {
      window.removeEventListener("message", onMsg)
      window.removeEventListener("blur", onBlur)
      window.clearTimeout(soundCheck)
      window.clearTimeout(fallback)
      window.clearInterval(kick)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  useEffect(() => {
    if (phase !== "brand") return
    const t0 = performance.now()
    const t = window.setInterval(() => {
      const left = BRAND_SECONDS - (performance.now() - t0) / 1000
      setBrandLeft(Math.max(0, left))
      if (left <= 0) { window.clearInterval(t); doneRef.current() }
    }, 100)
    return () => window.clearInterval(t)
  }, [phase])

  const toggleSound = () => {
    // Only reachable while sound is ON (when muted, taps pass straight through to YouTube's player).
    send("mute")
    setMuted(true)
    confirmedSound.current = false
  }

  const onFrameLoad = () => {
    post({ event: "listening", id: 1, channel: "widget" })
    send("playVideo")
  }

  if (phase === "brand") {
    return (
      <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-background" data-oid="8ef21594c2" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <div className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-accent/40 blur-3xl" data-oid="f318a48602" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 size-[380px] rounded-full bg-primary/25 blur-3xl" data-oid="63bee198c8" />
        <div className="grain pointer-events-none absolute inset-0" data-oid="6b74547f88" />
        <div className="relative flex w-full max-w-[430px] animate-fade-in flex-col px-6 pb-14 pt-20" data-oid="3dffc781ac">
          <div className="flex items-center gap-2" data-oid="eb9041e1a8">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg" data-oid="b7dc7e413a">
              <Wind className="size-6" data-oid="ce525b97e7" />
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tight" data-oid="5201d49c36">AeroHealth</span>
          </div>
          <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.2em] text-primary" data-oid="1470b8e5c5">You just heard the news</p>
          <h1 className="mt-3 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight" data-oid="a1bdb0a325">In times like these, every breath matters.</h1>
          <p className="mt-4 text-base leading-7 text-foreground/75" data-oid="db3a2d0978">AeroHealth reads the air around you live and tells you exactly how to protect yourself and the people you care about.</p>
          <ul className="mt-6 flex flex-col gap-2" data-oid="05541b6f19">
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="4f6ffe3694">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="68f43eec49"><Wind className="size-4" data-oid="0b765556aa" /></span>
              Live AQI for your exact location
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="1b6f08d42e">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="e455e387ff"><HeartPulse className="size-4" data-oid="93fd17c152" /></span>
              Health advice for asthma, kids and seniors
            </li>
          </ul>
          <div className="mt-10 h-1.5 overflow-hidden rounded-full bg-muted" data-oid="75a8cdebd5">
            <div className="h-full rounded-full bg-primary" style={{ width: `${((BRAND_SECONDS - brandLeft) / BRAND_SECONDS) * 100}%` }} data-oid="b2f886efbf" data-oid-style-dynamic="width" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center bg-black text-white" data-oid="f3613dd52e" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex h-full w-full max-w-[430px] flex-col justify-center px-0" data-oid="4c4ee040a5">
        <div className="relative aspect-video w-full overflow-hidden bg-black" data-oid="2a2db1d71f" data-oid-text-editable="false" data-oid-text-source="element:iframe|expression:d92a7b6d9c17|element:div|element:button">
          <iframe
            key={soundStart ?? "auto"}
            ref={frameRef}
            onLoad={onFrameLoad}
            src={`https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1${soundStart != null ? `&mute=0&start=${soundStart}` : ""}&playsinline=1&rel=0&controls=0&disablekb=1&fs=0&modestbranding=1&iv_load_policy=3&cc_load_policy=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
            title="Air pollution — BBC News"
            allow="autoplay; encrypted-media"
            tabIndex={-1}
            data-muted={muted}
            className="absolute inset-0 size-full scale-[1.14] border-0 data-[muted=false]:pointer-events-none" data-oid="74ba689d5a"
          />
          {paused && (
            <div className="pointer-events-none absolute inset-0 bg-black" data-oid="c55333bac1">
              <img src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`} alt="" className="size-full object-cover opacity-80" onError={(event) => { event.currentTarget.hidden = true }} data-oid="c2114bf9d2" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-14 items-center gap-2 bg-black px-3" data-oid="534f1f0b0b">
            <span className="flex items-center gap-1.5 rounded bg-[#B80000] px-1.5 py-0.5" data-oid="62c7ef641b">
              <span className="live-dot size-1.5 rounded-full bg-white" data-oid="4cc113d986" />
              <span className="font-mono text-[10px] font-bold tracking-[0.15em]" data-oid="96e97f0aa9">LIVE</span>
            </span>
            <span className="text-sm font-bold" data-oid="fc372baa9d">Air pollution</span>
            <span className="text-xs text-white/60" data-oid="ea7d268b45">· BBC News</span>
          </div>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? "Turn sound on" : "Mute"}
            aria-pressed={!muted}
            className="absolute bottom-3 right-3 flex size-12 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/30 backdrop-blur-md active:scale-90 aria-pressed:bg-white aria-pressed:text-black aria-[pressed=false]:pointer-events-none" data-oid="40f8717db9"
          >
            {muted ? <VolumeX className="size-6" data-oid="a54bb61c61" /> : <Volume2 className="size-6" data-oid="c88e6e7453" />}
          </button>
        </div>
        <div className="px-4 pt-4" data-oid="7e1c47e108">
          <h1 className="font-display text-lg font-extrabold leading-tight" data-oid="0b73418f94">Air pollution</h1>
          <p className="text-xs text-white/60" data-oid="75c7ef81ba">BBC News</p>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/20" data-oid="dc07a694ab">
            <div className="h-full bg-white" style={{ width: `${Math.min(elapsed / DURATION, 1) * 100}%` }} data-oid="7da3814597" data-oid-style-dynamic="width" />
          </div>
        </div>
      </div>
    </div>
  )
}
