import { HeartPulse, Play, RotateCcw, Volume2, Wind } from "lucide-react"
import { useEffect, useRef, useState } from "react"

type Props = { onDone: () => void }

const VIDEO_ID = "0q0PhpuFH4Y"
const DURATION = 20

export function NewsIntro({ onDone }: Props) {
  const [phase, setPhase] = useState<"ready" | "playing" | "brand">("ready")
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState(false)
  const [meta, setMeta] = useState<{ title: string; author: string }>({ title: "Air pollution and your health", author: "BBC News" })
  const frameRef = useRef<HTMLIFrameElement>(null)
  const timer = useRef<number | null>(null)
  const startAt = useRef(0)

  // Real video title + channel for the "who is speaking" strip.
  useEffect(() => {
    fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${VIDEO_ID}`)
      .then((r) => r.json())
      .then((j) => { if (j?.title) setMeta({ title: j.title, author: j.author_name || "BBC News" }) })
      .catch(() => {})
  }, [])

  const stopTimer = () => { if (timer.current) window.clearInterval(timer.current); timer.current = null }
  useEffect(() => () => stopTimer(), [])

  const beginCountdown = () => {
    if (timer.current) return
    setStarted(true)
    startAt.current = performance.now()
    timer.current = window.setInterval(() => {
      const sec = (performance.now() - startAt.current) / 1000
      setElapsed(sec)
      if (sec >= DURATION) { stopTimer(); setPhase("brand") }
    }, 100)
  }

  // Start the 20 s countdown once YouTube reports the video is actually playing.
  useEffect(() => {
    if (phase !== "playing") return
    const onMsg = (e: MessageEvent) => {
      if (typeof e.data !== "string" || !e.origin.includes("youtube")) return
      try {
        const d = JSON.parse(e.data)
        if (d?.info?.playerState === 1 || (d?.event === "onStateChange" && d?.info === 1)) beginCountdown()
      } catch { /* ignore */ }
    }
    window.addEventListener("message", onMsg)
    const fallback = window.setTimeout(beginCountdown, 4000)
    return () => { window.removeEventListener("message", onMsg); window.clearTimeout(fallback) }
  }, [phase])

  const onFrameLoad = () => {
    const w = frameRef.current?.contentWindow
    if (!w) return
    w.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*")
    w.postMessage(JSON.stringify({ event: "command", func: "unMute", args: [] }), "*")
    w.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "*")
  }

  const play = () => {
    stopTimer()
    setElapsed(0)
    setStarted(false)
    setPhase("playing")
  }
  const skip = () => { stopTimer(); setPhase("brand") }

  if (phase === "brand") {
    return (
      <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-background" data-oid="a24a822320" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <div className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-accent/40 blur-3xl" data-oid="c0c1b37e9d" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 size-[380px] rounded-full bg-primary/25 blur-3xl" data-oid="c204039124" />
        <div className="grain pointer-events-none absolute inset-0" data-oid="f2db477b6a" />
        <div className="relative flex w-full max-w-[430px] animate-fade-in flex-col px-6 pb-12 pt-20" data-oid="1a03f86652">
          <div className="flex items-center gap-2" data-oid="ada0f6f6c4">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg" data-oid="7e4f16356b">
              <Wind className="size-6" data-oid="524cc4412a" />
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tight" data-oid="003c530c4d">AeroHealth</span>
          </div>
          <p className="mt-auto font-mono text-[11px] uppercase tracking-[0.2em] text-primary" data-oid="dd08422b86">You just heard the news</p>
          <h1 className="mt-3 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight" data-oid="1f84c1c401">In times like these, every breath matters.</h1>
          <p className="mt-4 text-base leading-7 text-foreground/75" data-oid="e286116bc8">AeroHealth reads the air around you live and tells you exactly how to protect yourself and the people you care about.</p>
          <ul className="mt-6 flex flex-col gap-2" data-oid="30144eccfa">
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="0988ca64fe">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="fe5ce3872c"><Wind className="size-4" data-oid="48b2e3aa6d" /></span>
              Live AQI for your exact location
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-card/80 p-3 text-sm font-semibold ring-1 ring-border" data-oid="11004b0846">
              <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground" data-oid="a4cd9ca851"><HeartPulse className="size-4" data-oid="5039a16584" /></span>
              Health advice for asthma, kids and seniors
            </li>
          </ul>
          <button type="button" onClick={onDone} className="mt-8 w-full rounded-2xl bg-primary py-4 font-display text-lg font-bold text-primary-foreground shadow-[0_20px_40px_-16px_rgba(10,90,70,0.7)] active:scale-[0.98]" data-oid="db3a2d0978">
            Check the air around me
          </button>
          <button type="button" onClick={play} className="mx-auto mt-4 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground" data-oid="cbb597c219">
            <RotateCcw className="size-4" data-oid="69a315596c" />
            Replay the news
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-black text-white" data-oid="37f786c0c4" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <img
        src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`}
        alt=""
        className="pointer-events-none absolute inset-0 size-full scale-125 object-cover opacity-40 blur-2xl"
        onError={(event) => { event.currentTarget.hidden = true }} data-oid="ffc5726c6c"
      />
      <div className="relative flex h-full w-full max-w-[430px] flex-col px-4 pb-10 pt-16" data-oid="0e8bcd4a73" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|expression:3590b43ebb2e">
        <div className="flex items-center justify-between" data-oid="68baed88df">
          <div className="flex items-center gap-2" data-oid="9970e24732">
            <span className="flex items-center gap-1.5 rounded-md bg-[#B80000] px-2 py-1" data-oid="148ed5d3b0">
              <span className="live-dot size-2 rounded-full bg-white" data-oid="61ec8e6d4b" />
              <span className="font-mono text-[11px] font-bold tracking-[0.15em]" data-oid="36124ac26b">NEWS</span>
            </span>
            <span className="font-mono text-[11px] font-bold tracking-[0.15em] text-white/80" data-oid="dd285bb7e8">{meta.author.toUpperCase()}</span>
          </div>
          <button type="button" onClick={skip} className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur" data-oid="3a4882ea42">Skip</button>
        </div>

        <div className="my-auto" data-oid="040c545dfe">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15" data-oid="c70b9040d5">
            {phase === "playing" ? (
              <iframe
                ref={frameRef}
                onLoad={onFrameLoad}
                src={`https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&playsinline=1&rel=0&modestbranding=1&controls=1&enablejsapi=1&cc_load_policy=1&origin=${encodeURIComponent(window.location.origin)}`}
                title={meta.title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 size-full" data-oid="2f06711c4e"
              />
            ) : (
              <button type="button" onClick={play} aria-label="Play BBC news report" className="absolute inset-0 flex items-center justify-center" data-oid="14818d5065">
                <img
                  src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`}
                  alt={meta.title}
                  className="absolute inset-0 size-full object-cover"
                  onError={(event) => { event.currentTarget.hidden = true }} data-oid="2e4a8b7af5"
                />
                <span className="relative flex size-20 items-center justify-center rounded-full bg-[#B80000] shadow-xl active:scale-95" data-oid="921e58aa1f">
                  <Play className="ml-1 size-9 fill-white" data-oid="3ec0a241a5" />
                </span>
              </button>
            )}
          </div>

          <div className="mt-4 flex items-stretch overflow-hidden rounded-lg" data-oid="1fa74ccf86">
            <span className="flex items-center bg-[#B80000] px-2.5 font-mono text-[10px] font-bold tracking-[0.12em]" data-oid="a896420a63">{phase === "playing" ? "NOW SPEAKING" : "WATCH"}</span>
            <div className="min-w-0 flex-1 bg-white px-3 py-2 text-foreground" data-oid="20d9f0a137">
              <h1 className="line-clamp-2 font-display text-[15px] font-extrabold leading-tight" data-oid="6b48f4adab">{meta.title}</h1>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground" data-oid="45c1b69035" data-oid-text-editable="false" data-oid-text-source="expression:b8d32e09b415|expression:ab61749aca1d|text">
                {phase === "playing" && (
                  <span className="flex h-3 items-end gap-[2px]" data-oid="39a09eb153">
                    <span className="live-dot h-3 w-[3px] rounded-full bg-[#B80000]" data-oid="931c38b91b" />
                    <span className="live-dot h-2 w-[3px] rounded-full bg-[#B80000]" style={{ animationDelay: "0.3s" }} data-oid="8fc537742a" />
                    <span className="live-dot h-3 w-[3px] rounded-full bg-[#B80000]" style={{ animationDelay: "0.6s" }} data-oid="3339825554" />
                  </span>
                )}
                {meta.author} on YouTube
              </p>
            </div>
          </div>
        </div>

        {phase === "ready" ? (
          <div className="text-center" data-oid="7aa78c4269">
            <p className="flex items-center justify-center gap-1.5 text-sm text-white/80" data-oid="e9d5e34c90">
              <Volume2 className="size-4" data-oid="46d6eed10a" />
              Tap play to watch with sound · 20 sec
            </p>
            <button type="button" onClick={skip} className="mt-4 text-sm font-semibold text-white/55 underline underline-offset-4" data-oid="b923ea29a1">Skip intro</button>
          </div>
        ) : (
          <div data-oid="f69d7da7fa">
            <div className="flex justify-between font-mono text-[11px] text-white/60" data-oid="f00e6fd55b">
              <span data-oid="ab63d68793">{started ? "Playing with sound" : "Starting video…"}</span>
              <span data-oid="6504af2c62" data-oid-text-editable="false" data-oid-text-source="expression:9dd12e7fac26|text">{Math.max(0, Math.ceil(DURATION - elapsed))}s</span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/20" data-oid="3beb42ebea">
              <div className="h-full bg-white" style={{ width: `${Math.min(elapsed / DURATION, 1) * 100}%` }} data-oid="e7dd97762d" data-oid-style-dynamic="width" />
            </div>
            <p className="mt-3 text-center text-[11px] text-white/45" data-oid="44c36a538c">No sound? Tap the video once to unmute.</p>
          </div>
        )}
      </div>
    </div>
  )
}
