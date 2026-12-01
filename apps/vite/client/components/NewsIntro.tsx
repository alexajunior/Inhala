import { HeartPulse, Volume2, VolumeX, Wind } from "lucide-react"
import { useEffect, useRef, useState } from "react"

type Props = { onDone: () => void }

const VIDEO_ID = "0q0PhpuFH4Y"
const DURATION = 20
const BRAND_SECONDS = 5

export function NewsIntro({ onDone }: Props) {
  const [phase, setPhase] = useState<"playing" | "brand">("playing")
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(true)
  const [brandLeft, setBrandLeft] = useState(BRAND_SECONDS)
  const [meta] = useState<{ title: string; author: string }>({ title: "Air pollution", author: "BBC News" })
  const frameRef = useRef<HTMLIFrameElement>(null)
  const timer = useRef<number | null>(null)
  const startAt = useRef(0)
  const playing = useRef(false)
  const soundBlocked = useRef(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const stopTimer = () => { if (timer.current) window.clearInterval(timer.current); timer.current = null }
  useEffect(() => () => stopTimer(), [])

  const send = (func: string) => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*")
  }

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

  // Listen to the YouTube player: start the 20 s clock when it plays, track mute state.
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
    // Try to play WITH sound first; if the browser blocks it, fall back to muted so it still plays.
    const soundCheck = window.setTimeout(() => {
      if (!playing.current) { soundBlocked.current = true; send("mute"); send("playVideo") }
    }, 1500)
    const kick = window.setInterval(() => {
      if (playing.current) return
      frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*")
      if (soundBlocked.current) send("mute")
      send("playVideo")
    }, 700)
    // Any first touch on the page turns the sound on.
    const unlock = () => { soundBlocked.current = false; send("unMute"); send("playVideo") }
    window.addEventListener("pointerdown", unlock, { once: true })
    return () => {
      window.removeEventListener("message", onMsg)
      window.removeEventListener("pointerdown", unlock)
      window.clearTimeout(fallback)
      window.clearTimeout(soundCheck)
      window.clearInterval(kick)
    }
  }, [phase])

  // Brand screen: 5 s, then straight to the dashboard.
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
    const w = frameRef.current?.contentWindow
    if (!w) return
    w.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*")
    send("playVideo")
    send("unMute")
  }


  if (phase === "brand") {
    return (
      <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-background" data-oid="90d6430f2a" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <div className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-accent/40 blur-3xl" data-oid="2dc397267d" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 size-[380px] rounded-full bg-primary/25 blur-3xl" data-oid="d2abd23429" />
        <div className="grain pointer-events-none absolute inset-0" data-oid="a0d8e14a88" />
        <div className="relative flex w-full max-w-[430px] animate-fade-in flex-col px-6 pb-14 pt-20" data-oid="72f14c213c">
          <div className="flex items-center gap-2" data-oid="735499f055">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg" data-oid="b4834445a8">
              <Wind className="size-6" data-oid="9339ce01f9" />
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tight" data-oid="8cf0f65c70">AeroHealth</span>
          </div>
          <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.2em] text-primary" data-oid="5db5227840">You just heard the news</p>
          <h1 className="mt-3 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight" data-oid="75a8cdebd5">In times like these, every breath matters.</h1>
          <p className="mt-4 text-base leading-7 text-foreground/75" data-oid="caf4d97fee">AeroHealth reads the air around you live and tells you exactly how to protect yourself and the people you care about.</p>
          <ul className="mt-6 flex flex-col gap-2" data-oid="11030e718c">
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="c389b42fdd">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="c0ae1679e7"><Wind className="size-4" data-oid="86b960faa8" /></span>
              Live AQI for your exact location
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="6e220948fd">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="9ea5678a2c"><HeartPulse className="size-4" data-oid="27e797a71d" /></span>
              Health advice for asthma, kids and seniors
            </li>
          </ul>
          <div className="mt-10" data-oid="74ba689d5a">
            <div className="h-1.5 overflow-hidden rounded-full bg-muted" data-oid="2f3afa7d25">
              <div className="h-full rounded-full bg-primary" style={{ width: `${((BRAND_SECONDS - brandLeft) / BRAND_SECONDS) * 100}%` }} data-oid="36124ac26b" data-oid-style-dynamic="width" />
            </div>
            <p className="mt-2 text-center font-mono text-[11px] text-muted-foreground" data-oid="dd285bb7e8" data-oid-text-editable="false" data-oid-text-source="text|expression:eb4b1eb60c5c|text">Opening your dashboard in {Math.ceil(brandLeft)}s…</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-black text-white" data-oid="9d94d786af" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <img
        src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`}
        alt=""
        className="pointer-events-none absolute inset-0 size-full scale-125 object-cover opacity-40 blur-2xl"
        onError={(event) => { event.currentTarget.hidden = true }} data-oid="b3a2389e02"
      />
      <div className="relative flex h-full w-full max-w-[430px] flex-col px-4 pb-10 pt-16" data-oid="d392b8b4e9">
        <div className="flex items-center justify-between" data-oid="3945cd4cd7">
          <div className="flex items-center gap-2" data-oid="148d1c9b47">
            <span className="flex items-center gap-1.5 rounded-md bg-[#B80000] px-2 py-1" data-oid="e114cac37f">
              <span className="live-dot size-2 rounded-full bg-white" data-oid="c2a35783f2" />
              <span className="font-mono text-[11px] font-bold tracking-[0.15em]" data-oid="2d130143c7">NEWS</span>
            </span>
            <span className="font-mono text-[11px] font-bold tracking-[0.15em] text-white/80" data-oid="0dc43cea76">{meta.author.toUpperCase()}</span>
          </div>
        </div>

        <div className="my-auto" data-oid="4d36b29ec3" data-oid-text-editable="false" data-oid-text-source="element:div|expression:377bb009c1cd|element:div">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15" data-oid="938626f366">
            <iframe
              ref={frameRef}
              onLoad={onFrameLoad}
              src={`https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&mute=0&playsinline=1&rel=0&modestbranding=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&cc_load_policy=0&showinfo=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
              title={meta.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              tabIndex={-1}
              className="pointer-events-none absolute left-1/2 top-1/2 h-[128%] w-[128%] -translate-x-1/2 -translate-y-1/2" data-oid="eee8c9603f"
            />
            <button type="button" aria-label="Turn sound on" onClick={() => { send("unMute"); send("playVideo"); setMuted(false) }} className="absolute inset-0 cursor-default bg-transparent" data-oid="c5bba019db" />
          </div>

          {muted && (
            <button type="button" onClick={() => { send("unMute"); send("playVideo"); setMuted(false) }} className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-black shadow-lg active:scale-95" data-oid="797a530b80">
              <VolumeX className="size-4" data-oid="95ba446087" />
              Tap to hear the anchor
            </button>
          )}

          <div className="mt-4 flex items-stretch overflow-hidden rounded-lg" data-oid="3edc5171fe">
            <span className="flex items-center bg-[#B80000] px-2.5 font-mono text-[10px] font-bold tracking-[0.12em]" data-oid="5d33bbd778">NOW SPEAKING</span>
            <div className="min-w-0 flex-1 bg-white px-3 py-2 text-foreground" data-oid="266a1eadd2">
              <h1 className="line-clamp-2 font-display text-[15px] font-extrabold leading-tight" data-oid="1667c6119d">{meta.title}</h1>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground" data-oid="24984f16ae" data-oid-text-editable="false" data-oid-text-source="element:span|expression:ab61749aca1d">
                <span className="flex h-3 items-end gap-[2px]" data-oid="805754864f">
                  <span className="live-dot h-3 w-[3px] rounded-full bg-[#B80000]" data-oid="0995e873c4" />
                  <span className="live-dot h-2 w-[3px] rounded-full bg-[#B80000]" style={{ animationDelay: "0.3s" }} data-oid="1383830a75" />
                  <span className="live-dot h-3 w-[3px] rounded-full bg-[#B80000]" style={{ animationDelay: "0.6s" }} data-oid="143eb79ac4" />
                </span>
                {meta.author}
              </p>
            </div>
          </div>
        </div>

        <div data-oid="432d55ab09">
          <div className="flex justify-between font-mono text-[11px] text-white/60" data-oid="f69a42da76">
            <span className="flex items-center gap-1.5" data-oid="a2008ab1de" data-oid-text-editable="false" data-oid-text-source="expression:fefa1b1cd0b1|expression:eac7fdcbcb0c">
              {muted ? <VolumeX className="size-3.5" data-oid="c0c2f1b610" /> : <Volume2 className="size-3.5" data-oid="eb3d4d789e" />}
              {!started ? "Starting video…" : "Playing"}
            </span>
            <span data-oid="48d1252126" data-oid-text-editable="false" data-oid-text-source="expression:9dd12e7fac26|text">{Math.max(0, Math.ceil(DURATION - elapsed))}s</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/20" data-oid="c2c1de5b52">
            <div className="h-full bg-white" style={{ width: `${Math.min(elapsed / DURATION, 1) * 100}%` }} data-oid="fc493181ec" data-oid-style-dynamic="width" />
          </div>
        </div>
      </div>
    </div>
  )
}
