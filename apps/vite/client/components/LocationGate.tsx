import { Loader2, Navigation, Search } from "lucide-react"

type Props = {
  status: "locating" | "loading" | "denied" | "error"
  message: string
  onAllow: () => void
  onSearch: () => void
}

export function LocationGate({ status, message, onAllow, onSearch }: Props) {
  const busy = status === "locating" || status === "loading"
  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-col items-center justify-center px-8 text-center" data-oid="ef849c20d6" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="element:div|element:h1|element:p|expression:a93d45ff8156|element:p">
      <div className="relative flex size-28 items-center justify-center" data-oid="c107a12ec7">
        <span className="breathe absolute inset-0 rounded-full bg-primary/30" data-oid="5974c021c3" />
        <span className="absolute inset-4 rounded-full bg-primary/30 blur-md" data-oid="fb8e3d1d8d" />
        <span className="relative flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_40px_rgba(10,132,255,0.6)]" data-oid="d7d3c21ebc">
          {busy ? <Loader2 className="size-7 animate-spin" data-oid="210aed79a7" /> : <Navigation className="size-7 fill-current" data-oid="443fe84cd6" />}
        </span>
      </div>
      <h1 className="mt-8 text-[28px] font-bold leading-tight tracking-tight" data-oid="05b36c0ad4">
        {status === "locating" ? "Finding you…" : status === "loading" ? "Reading the air…" : "Air quality, right where you are"}
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-foreground/60" data-oid="bfeca09461">{message}</p>
      {!busy && (
        <div className="mt-8 flex w-full flex-col gap-3" data-oid="459a9a4777">
          <button type="button" onClick={onAllow} className="w-full rounded-[14px] bg-primary py-3.5 text-[17px] font-semibold text-primary-foreground active:opacity-80" data-oid="dcc1af3be0">Allow Location Access</button>
          <button type="button" onClick={onSearch} className="flex w-full items-center justify-center gap-2 rounded-[14px] bg-white/10 py-3.5 text-[17px] font-semibold text-primary active:opacity-80" data-oid="b055030ba8">
            <Search className="size-4" data-oid="3104171a0b" />
            Search a Place Instead
          </button>
        </div>
      )}
      <p className="mt-10 text-[11px] text-foreground/35" data-oid="9a9b28f759">Your location stays on this device and is only used to request live readings.</p>
    </div>
  )
}
