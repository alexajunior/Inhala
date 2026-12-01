import { BarChart3, BellRing, BookOpen, Home, Map } from "lucide-react"

export type Tab = "home" | "map" | "trends" | "learn" | "alerts"

type Props = { tab: Tab; onChange: (t: Tab) => void }

export function BottomNav({ tab, onChange }: Props) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] px-4 pb-[30px] lg:bottom-auto lg:top-5 lg:max-w-[600px] lg:px-0 lg:pb-0" data-oid="0773904d15" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex items-center justify-between rounded-[28px] bg-foreground/95 p-1.5 shadow-[0_20px_40px_-16px_rgba(5,40,35,0.6)] backdrop-blur" data-oid="2fdf374b51">
        <button type="button" onClick={() => onChange("home")} aria-current={tab === "home" ? "page" : undefined} className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] text-background/60 aria-[current=page]:bg-accent aria-[current=page]:text-foreground" data-oid="9a01aa78bc">
          <Home className="size-5" data-oid="ccef416b26" />
          <span className="text-[10px] font-semibold" data-oid="6f42568f5f">Today</span>
        </button>
        <button type="button" onClick={() => onChange("map")} aria-current={tab === "map" ? "page" : undefined} className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] text-background/60 aria-[current=page]:bg-accent aria-[current=page]:text-foreground" data-oid="9cb0ec5d08">
          <Map className="size-5" data-oid="b913c7fe35" />
          <span className="text-[10px] font-semibold" data-oid="3705df8626">Map</span>
        </button>
        <button type="button" onClick={() => onChange("trends")} aria-current={tab === "trends" ? "page" : undefined} className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] text-background/60 aria-[current=page]:bg-accent aria-[current=page]:text-foreground" data-oid="71122b1293">
          <BarChart3 className="size-5" data-oid="ceec448f18" />
          <span className="text-[10px] font-semibold" data-oid="f4acdde2b3">Trends</span>
        </button>
        <button type="button" onClick={() => onChange("learn")} aria-current={tab === "learn" ? "page" : undefined} className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] text-background/60 aria-[current=page]:bg-accent aria-[current=page]:text-foreground" data-oid="a75840fe88">
          <BookOpen className="size-5" data-oid="a18a7173a7" />
          <span className="text-[10px] font-semibold" data-oid="044a7d6789">Learn</span>
        </button>
        <button type="button" onClick={() => onChange("alerts")} aria-current={tab === "alerts" ? "page" : undefined} className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] text-background/60 aria-[current=page]:bg-accent aria-[current=page]:text-foreground" data-oid="3b7c8ccb09">
          <BellRing className="size-5" data-oid="ade361fd4e" />
          <span className="text-[10px] font-semibold" data-oid="2a30e61dd5">Alerts</span>
        </button>
      </div>
    </nav>
  )
}
