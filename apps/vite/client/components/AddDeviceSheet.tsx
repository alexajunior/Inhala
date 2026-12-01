import { Bluetooth, Car, Check, Cpu, Fan, Loader2, Thermometer, Watch, X } from "lucide-react"
import { useState } from "react"

export type DeviceKind = "sensor" | "purifier" | "wearable" | "thermostat" | "car"
export type AddedDevice = { id: string; kind: DeviceKind; name: string; on: boolean }

export const DEVICE_ICON = { sensor: Cpu, purifier: Fan, wearable: Watch, thermostat: Thermometer, car: Car }
export const DEVICE_STATUS: Record<DeviceKind, string> = {
  sensor: "Indoor AQI streaming",
  purifier: "Auto mode · follows outdoor AQI",
  wearable: "Syncing breathing rate",
  thermostat: "Fresh-air intake paused on bad days",
  car: "Cabin recirculation on alerts",
}

type Props = { open: boolean; onClose: () => void; onAdd: (d: AddedDevice) => void }

type BtNavigator = Navigator & { bluetooth?: { requestDevice: (o: { acceptAllDevices: boolean }) => Promise<{ id: string; name?: string }> } }

export function AddDeviceSheet({ open, onClose, onAdd }: Props) {
  const [kind, setKind] = useState<DeviceKind>("sensor")
  const [name, setName] = useState("")
  const [status, setStatus] = useState<"idle" | "scanning" | "done">("idle")

  if (!open) return null

  const defaults: Record<DeviceKind, string> = { sensor: "Air quality sensor", purifier: "Air purifier", wearable: "Smartwatch", thermostat: "Smart thermostat", car: "Car air filter" }

  const finish = (deviceName: string, id: string) => {
    setStatus("done")
    setTimeout(() => {
      onAdd({ id, kind, name: deviceName, on: true })
      setStatus("idle")
      setName("")
      onClose()
    }, 700)
  }

  const pair = async () => {
    setStatus("scanning")
    const bt = (navigator as BtNavigator).bluetooth
    if (bt) {
      try {
        const dev = await bt.requestDevice({ acceptAllDevices: true })
        finish(name.trim() || dev.name || defaults[kind], dev.id)
        return
      } catch {
        /* user cancelled or unsupported — fall back to manual add */
      }
    }
    setTimeout(() => finish(name.trim() || defaults[kind], `${kind}-${Date.now()}`), 1600)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" data-oid="c3afd2b70b" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" data-oid="542e0a2ba2" />
      <div className="relative w-full max-w-[430px] animate-fade-in rounded-t-[32px] bg-card px-5 pb-10 pt-3 shadow-2xl" data-oid="5996d3c8bf">
        <span className="mx-auto block h-1.5 w-10 rounded-full bg-muted" data-oid="dd700d0f3a" />
        <div className="mt-4 flex items-center justify-between" data-oid="525c41caa8">
          <h2 className="font-display text-2xl font-bold" data-oid="67a4e93da8">Add a device</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-10 items-center justify-center rounded-full bg-muted" data-oid="df877fbf7c">
            <X className="size-4" data-oid="d9f9a27516" />
          </button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground" data-oid="ee1316e93a">Connect gear that reacts to the air for you.</p>

        <div className="mt-4 grid grid-cols-3 gap-2" data-oid="1ac918f33b">
          <button type="button" aria-pressed={kind === "sensor"} onClick={() => setKind("sensor")} className="flex flex-col items-center gap-1.5 rounded-2xl bg-muted/70 p-3 text-[11px] font-semibold ring-1 ring-transparent aria-pressed:bg-secondary aria-pressed:text-primary aria-pressed:ring-primary" data-oid="f23fe613fb">
            <Cpu className="size-5" data-oid="330109aaf5" />
            Sensor
          </button>
          <button type="button" aria-pressed={kind === "purifier"} onClick={() => setKind("purifier")} className="flex flex-col items-center gap-1.5 rounded-2xl bg-muted/70 p-3 text-[11px] font-semibold ring-1 ring-transparent aria-pressed:bg-secondary aria-pressed:text-primary aria-pressed:ring-primary" data-oid="b03d8c3d7f">
            <Fan className="size-5" data-oid="a6d5d9377e" />
            Purifier
          </button>
          <button type="button" aria-pressed={kind === "wearable"} onClick={() => setKind("wearable")} className="flex flex-col items-center gap-1.5 rounded-2xl bg-muted/70 p-3 text-[11px] font-semibold ring-1 ring-transparent aria-pressed:bg-secondary aria-pressed:text-primary aria-pressed:ring-primary" data-oid="9dea3729d9">
            <Watch className="size-5" data-oid="84850c19c7" />
            Wearable
          </button>
          <button type="button" aria-pressed={kind === "thermostat"} onClick={() => setKind("thermostat")} className="flex flex-col items-center gap-1.5 rounded-2xl bg-muted/70 p-3 text-[11px] font-semibold ring-1 ring-transparent aria-pressed:bg-secondary aria-pressed:text-primary aria-pressed:ring-primary" data-oid="307a274a4d">
            <Thermometer className="size-5" data-oid="da5f327a3a" />
            Thermostat
          </button>
          <button type="button" aria-pressed={kind === "car"} onClick={() => setKind("car")} className="flex flex-col items-center gap-1.5 rounded-2xl bg-muted/70 p-3 text-[11px] font-semibold ring-1 ring-transparent aria-pressed:bg-secondary aria-pressed:text-primary aria-pressed:ring-primary" data-oid="2e6aa5eba8">
            <Car className="size-5" data-oid="f48d751533" />
            Car filter
          </button>
        </div>

        <label className="mt-4 block text-xs font-semibold text-muted-foreground" htmlFor="device-name" data-oid="69f0497012">Device name</label>
        <input id="device-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={defaults[kind]} className="mt-1.5 w-full rounded-2xl bg-muted px-4 py-3 text-[16px] outline-none placeholder:text-muted-foreground" data-oid="9b0f598fef" data-oid-attr-dynamic="placeholder" />

        <button type="button" onClick={pair} disabled={status !== "idle"} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-display text-base font-bold text-primary-foreground active:scale-[0.98] disabled:opacity-90" data-oid="ebe5428567" data-oid-text-editable="false" data-oid-text-source="expression:45c2fe7acf20|expression:209c8fda4561|expression:a6bfbe07f6e3|expression:a38eda8c4f0c">
          {status === "idle" && <Bluetooth className="size-5" data-oid="6cbba7af62" />}
          {status === "scanning" && <Loader2 className="size-5 animate-spin" data-oid="1f2396d2e3" />}
          {status === "done" && <Check className="size-5" data-oid="5d914a169f" />}
          {status === "idle" ? "Search & pair" : status === "scanning" ? "Searching nearby…" : "Connected"}
        </button>
        <p className="mt-2 text-center text-[11px] text-muted-foreground" data-oid="8b9afc9194">Uses Bluetooth where your browser supports it.</p>
      </div>
    </div>
  )
}
