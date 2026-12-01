import { HeartPulse, Volume2, VolumeX, Wind } from "lucide-react"
import { useEffect, useRef, useState } from "react"

type Props = { onDone: () => void }

const VIDEO_ID = "0q0PhpuFH4Y"
const DURATION = 20
const BRAND_SECONDS = 5

const buildSrc = (mute: boolean, start: number) =>
  `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&mute=${mute ? 1 : 0}&start=${start}&playsinline=1&controls=0&disablekb=1&fs=0&rel=0&modestbranding=1&iv_load_policy=3&cc_load_policy=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`

export function NewsIntro({ onDone }: Props) {
  const [phase, setPhase] = useState<"playing" | "brand">("playing")
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(true)
  const [shield, setShield] = useState(false)
  const [src, setSrc] = useState(() => buildSrc(false, 0))
  const [brandLeft, setBrandLeft] = useState(BRAND_SECONDS)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const timer = useRef<number | null>(null)
  const startAt = useRef(0)
  const playing = useRef(false)
  const soundBlocked = useRef(false)
  const reloadedWithSound = useRef(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  const mutedRef = useRef(true)
  mutedRef.current = muted

  const send = (func: string) => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*")
  }
  const listen = () => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*")
  }
  const stopTimer = () => { if (timer.current) window.clearInterval(timer.current); timer.current = null }
  useEffect(() => () => stopTimer(), [])

  const beginCountdown = () => {
    if (timer.current) return
    setStarted(true)
    startAt.current = performance.now()
    timer.current = window.setInterval(() => {
      const sec = (performance.now() - startAt.current) / 1000
      setElapsed(sec)
      if (sec >= DURATION) { stopTimer(); send("pauseVideo"); setPhase("brand") }
    }, 100)
  }

  /** Turn sound on: unmute, and reload the player with sound from the same moment (works after a tap). */
  const turnSoundOn = () => {
    setShield(true)
    const wasSilent = soundBlocked.current || mutedRef.current
    soundBlocked.current = false
    send("unMute")
    send("playVideo")
    setMuted(false)
    if (wasSilent && !reloadedWithSound.current) {
      reloadedWithSound.current = true
      const pos = Math.floor((performance.now() - (startAt.current || performance.now())) / 1000)
      playing.current = false
      setSrc(buildSrc(false, Math.max(0, pos)))
    }
  }

  useEffect(() => {
    if (phase !== "playing") return
    const onMsg = (e: MessageEvent) => {
      if (typeof e.data !== "string" || !e.origin.includes("youtube")) return
      try {
        const d = JSON.parse(e.data)
        const info = d?.info
        if (info?.playerState === 1 || (d?.event === "onStateChange" && info === 1)) { playing.current = true; beginCountdown() }
        if (typeof info?.muted === "boolean") setMuted(info.muted)
      } catch { /* ignore */ }
    }
    window.addEventListener("message", onMsg)
    const fallback = window.setTimeout(beginCountdown, 4000)
    // Try with sound first; if the browser refuses, keep it playing muted until the first tap.
    const soundCheck = window.setTimeout(() => {
      if (!playing.current) { soundBlocked.current = true; send("mute"); send("playVideo") }
    }, 1500)
    const kick = window.setInterval(() => {
      if (playing.current) return
      listen()
      if (soundBlocked.current) send("mute")
      send("playVideo")
    }, 700)
    const unlock = () => turnSoundOn()
    // A tap that lands inside the YouTube player gives *it* permission to play sound.
    // The page loses focus at that moment, so unmute right then and block further player taps.
    const onBlur = () => {
      window.setTimeout(() => {
        if (document.activeElement !== frameRef.current) return
        soundBlocked.current = false
        send("unMute")
        frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "setVolume", args: [100] }), "*")
        send("playVideo")
        setMuted(false)
        setShield(true)
        window.setTimeout(() => send("playVideo"), 300)
      }, 0)
    }
    window.addEventListener("blur", onBlur)
    window.addEventListener("pointerdown", unlock, { once: true })
    window.addEventListener("keydown", unlock, { once: true })
    return () => {
      window.removeEventListener("message", onMsg)
      window.removeEventListener("blur", onBlur)
      window.removeEventListener("pointerdown", unlock)
      window.removeEventListener("keydown", unlock)
      window.clearTimeout(fallback)
      window.clearTimeout(soundCheck)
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

  const onFrameLoad = () => {
    listen()
    send("playVideo")
    if (!soundBlocked.current) send("unMute")
  }

  if (phase === "brand") {
    return (
      <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-background" data-oid="0b379811a6" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <div className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-accent/40 blur-3xl" data-oid="8c912f949e" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 size-[380px] rounded-full bg-primary/25 blur-3xl" data-oid="0d74b66875" />
        <div className="grain pointer-events-none absolute inset-0" data-oid="fb6deadc2d" />
        <div className="relative flex w-full max-w-[430px] animate-fade-in flex-col px-6 pb-14 pt-20" data-oid="f127e6681a">
          <div className="flex items-center gap-2" data-oid="1b7e318fda">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg" data-oid="33887c3475">
              <Wind className="size-6" data-oid="12257a1fbc" />
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tight" data-oid="abfafb366b">AeroHealth</span>
          </div>
          <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.2em] text-primary" data-oid="0d604160f7">You just heard the news</p>
          <h1 className="mt-3 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight" data-oid="dc07a694ab">In times like these, every breath matters.</h1>
          <p className="mt-4 text-base leading-7 text-foreground/75" data-oid="7b0e82aa25">AeroHealth reads the air around you live and tells you exactly how to protect yourself and the people you care about.</p>
          <ul className="mt-6 flex flex-col gap-2" data-oid="22deb7f3aa">
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="493c4fa0b2">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="d39ec338f0"><Wind className="size-4" data-oid="bbc79a8877" /></span>
              Live AQI for your exact location
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="33dd5e82a0">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="14818d5065"><HeartPulse className="size-4" data-oid="d2bc46abff" /></span>
              Health advice for asthma, kids and seniors
            </li>
          </ul>
          <div className="mt-10" data-oid="a619f4e749">
            <div className="h-1.5 overflow-hidden rounded-full bg-muted" data-oid="6fa4332701">
              <div className="h-full rounded-full bg-primary" style={{ width: `${((BRAND_SECONDS - brandLeft) / BRAND_SECONDS) * 100}%` }} data-oid="83226d1b63" data-oid-style-dynamic="width" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-black text-white" data-oid="6fa12360c6" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="relative h-full w-full max-w-[430px] overflow-hidden" data-oid="85691f0b4b">
        {/* Full-screen video, cropped so YouTube's title bar, logo and controls sit off-screen. */}
        <iframe
          ref={frameRef}
          key={src}
          onLoad={onFrameLoad}
          src={src}
          title="Air pollution — BBC News"
          data-shield={shield}
          allow="autoplay; encrypted-media"
          tabIndex={-1}
          className="absolute left-1/2 top-1/2 h-[112vh] w-[199vh] -translate-x-1/2 -translate-y-1/2 border-0 data-[shield=true]:pointer-events-none" data-oid="c43ecb649f"
        />
        <button type="button" aria-label="Turn sound on" data-shield={shield} onClick={turnSoundOn} className="absolute inset-0 cursor-default bg-transparent data-[shield=false]:hidden" data-oid="45cbc20068" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent" data-oid="6ac016b951" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-black/90 via-black/50 to-transparent" data-oid="bcd4f7d25b" />

        <div className="pointer-events-none absolute inset-x-4 top-14 flex items-center gap-2" data-oid="8fe2b0b801">
          <span className="flex items-center gap-1.5 rounded-md bg-[#B80000] px-2 py-1" data-oid="7b8556cbaa">
            <span className="live-dot size-2 rounded-full bg-white" data-oid="82da12147a" />
            <span className="font-mono text-[11px] font-bold tracking-[0.15em]" data-oid="443dac9126">LIVE</span>
          </span>
          <span className="font-mono text-[11px] font-bold tracking-[0.15em] text-white/85" data-oid="8d44b0b8c6">BBC NEWS</span>
        </div>

        <div className="absolute inset-x-4 bottom-10" data-oid="7c56d8f0fd">
          <button type="button" onClick={turnSoundOn} className="mb-4 flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-2 text-sm font-bold backdrop-blur-md active:scale-95" data-oid="b8fd21c582" data-oid-text-editable="false" data-oid-text-source="expression:38b695c3d346|expression:de361fe80cdb|expression:02f49f974ecb">
            {muted ? <VolumeX className="size-4" data-oid="bb4224bc3a" /> : <Volume2 className="size-4" data-oid="285796853d" />}
            {!started ? "Starting…" : muted ? "Playing · tap the video for sound" : "Playing"}
            {!muted && started && (
              <span className="flex h-3 items-end gap-[2px]" data-oid="31d8156501">
                <span className="live-dot h-3 w-[3px] rounded-full bg-white" data-oid="21877685fe" />
                <span className="live-dot h-2 w-[3px] rounded-full bg-white" style={{ animationDelay: "0.3s" }} data-oid="ac0f3dc28f" />
                <span className="live-dot h-3 w-[3px] rounded-full bg-white" style={{ animationDelay: "0.6s" }} data-oid="e952b0d13f" />
              </span>
            )}
          </button>
          <div className="pointer-events-none flex items-stretch overflow-hidden rounded-lg" data-oid="c2c1de5b52">
            <span className="flex items-center bg-[#B80000] px-2.5 font-mono text-[10px] font-bold tracking-[0.12em]" data-oid="fc493181ec">BREAKING</span>
            <div className="min-w-0 flex-1 bg-white px-3 py-2 text-foreground" data-oid="b3cdc9d86c">
              <h1 className="font-display text-[17px] font-extrabold leading-tight" data-oid="f12290f5fc">Air pollution</h1>
              <p className="text-[11px] text-muted-foreground" data-oid="6b5f85058c">BBC News</p>
            </div>
          </div>
          <div className="pointer-events-none mt-3 h-1 overflow-hidden rounded-full bg-white/20" data-oid="9cceb41cee">
            <div className="h-full bg-white" style={{ width: `${Math.min(elapsed / DURATION, 1) * 100}%` }} data-oid="621b473fe5" data-oid-style-dynamic="width" />
          </div>
        </div>
      </div>
    </div>
  )
}
