import { Loader2, LocateFixed, MapPinOff, Navigation, Search, Settings } from "lucide-react"

export type LocState = "locating" | "gps" | "denied" | "off" | "approx" | "search" | "unsupported"

type Props = {
  state: LocState
  accuracy?: number
  onEnable: () => void
  frameBlocked?: boolean
  onSearch: () => void
}

/** Location status card shown on the dashboard. */
export function LocationGate({ state, accuracy, onEnable, onSearch, frameBlocked }: Props) {
  if (state === "gps") {
    return (
      <div className="flex items-center gap-2 rounded-full bg-secondary px-3 py-2 text-xs font-semibold text-primary" data-oid="fe642f1ffc" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <Navigation className="size-3.5 fill-current" data-oid="d7d3c21ebc" />
        <span className="flex-1" data-oid="71010ae1cd" data-oid-text-editable="false" data-oid-text-source="text|expression:ef03317c64f6">Live at your precise location{accuracy ? ` · ±${Math.round(accuracy)} m` : ""}</span>
        <button type="button" onClick={onEnable} className="rounded-full bg-card px-2.5 py-1 text-[11px] ring-1 ring-border active:scale-95" data-oid="614ed37d7f">Re-locate</button>
      </div>
    )
  }

  if (state === "locating") {
    return (
      <div className="flex items-center gap-3 rounded-[24px] bg-card p-4 ring-1 ring-border" data-oid="ae40a607ed" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <span className="relative flex size-11 shrink-0 items-center justify-center" data-oid="1f42cb329d">
          <span className="breathe absolute inset-0 rounded-full bg-primary/25" data-oid="b055030ba8" />
          <Loader2 className="relative size-5 animate-spin text-primary" data-oid="8c570bc477" />
        </span>
        <div data-oid="f9a153baba">
          <h2 className="font-display text-base font-bold" data-oid="22058fbf79">Finding your location…</h2>
          <p className="text-xs leading-5 text-muted-foreground" data-oid="2e2abadbd9">Tap “Allow” when your device asks, so we can read the air exactly where you are.</p>
        </div>
      </div>
    )
  }

  // Embedded previews (like the editor) can block the device prompt entirely — open the app on its own.
  if (frameBlocked && state !== "gps" && state !== "locating") {
    return (
      <div className="relative overflow-hidden rounded-[24px] bg-foreground p-4 text-background" data-oid="e41c8bf913" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <div className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-accent/30 blur-2xl" data-oid="e3bb6ac7b9" />
        <div className="relative flex items-start gap-3" data-oid="5d8120ee4f">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground" data-oid="abd98108b2">
            <LocateFixed className="size-5" data-oid="5d10526a7f" />
          </span>
          <div className="min-w-0" data-oid="8f3714367d">
            <h2 className="font-display text-base font-bold" data-oid="96f2e8a7bf">Allow your location</h2>
            <p className="mt-0.5 text-xs leading-5 text-background/70" data-oid="b48c580d05">This preview window can't ask your device for location. Open AeroHealth in its own tab and tap Allow when your phone asks.</p>
          </div>
        </div>
        <div className="relative mt-3 flex gap-2" data-oid="bddab050c8">
          <a href={window.location.href} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent py-2.5 text-sm font-bold text-accent-foreground active:scale-95" data-oid="c49b5b65d6">
            <Navigation className="size-4 fill-current" data-oid="7c9ab8841b" />
            Open & allow location
          </a>
          <button type="button" onClick={onSearch} className="flex items-center justify-center gap-1.5 rounded-full bg-background/15 px-4 py-2.5 text-sm font-semibold active:scale-95" data-oid="5719b1d103">
            <Search className="size-4" data-oid="135eee5730" />
            Search
          </button>
        </div>
      </div>
    )
  }

  const title =
    state === "denied" ? "Location access is blocked"
      : state === "off" ? "Your device location is off"
        : state === "unsupported" ? "Location isn't supported here"
          : state === "search" ? "Showing a searched place"
            : "Showing your approximate area"
  const body =
    state === "denied" ? "Allow location for this site in your browser settings (tap the lock or “aA” icon in the address bar), then tap Turn on location."
      : state === "off" ? "Switch on Location Services in your phone settings, then tap Turn on location to get live readings for your spot."
        : state === "unsupported" ? "This browser can't share your position. Search for your area instead."
          : state === "search" ? "Readings are for the place you searched. Switch back to your own location anytime."
            : "We estimated your area from your network. Turn on location for street-level accuracy."

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-foreground p-4 text-background" data-oid="d9c7e9fe19" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-accent/30 blur-2xl" data-oid="838b7ad033" />
      <div className="relative flex items-start gap-3" data-oid="8d1f4a8973">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground" data-oid="54c77ba453">
          {state === "denied" ? <Settings className="size-5" data-oid="7df387b49c" /> : state === "off" || state === "unsupported" ? <MapPinOff className="size-5" data-oid="42e87b61e5" /> : <LocateFixed className="size-5" data-oid="5684848d80" />}
        </span>
        <div className="min-w-0" data-oid="2b4f307896">
          <h2 className="font-display text-base font-bold" data-oid="9a36ccc1bd">{title}</h2>
          <p className="mt-0.5 text-xs leading-5 text-background/70" data-oid="94a32015ab">{body}</p>
        </div>
      </div>
      <div className="relative mt-3 flex gap-2" data-oid="47f0aa257e" data-oid-text-editable="false" data-oid-text-source="expression:055e057b4fb0|element:button">
        {state !== "unsupported" && (
          <button type="button" onClick={onEnable} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent py-2.5 text-sm font-bold text-accent-foreground active:scale-95" data-oid="4a9a4e1106">
            <Navigation className="size-4 fill-current" data-oid="a1f517b329" />
            Turn on location
          </button>
        )}
        <button type="button" onClick={onSearch} className="flex items-center justify-center gap-1.5 rounded-full bg-background/15 px-4 py-2.5 text-sm font-semibold active:scale-95" data-oid="eeb154fa49">
          <Search className="size-4" data-oid="af84460a04" />
          Search
        </button>
      </div>
    </div>
  )
}
