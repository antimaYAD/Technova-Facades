import { useMemo, useState } from "react";
import { Crosshair } from "lucide-react";
import { LAMINATED, designPressure, recommend, type Zone } from "../lib/wind";
import { cn } from "../lib/utils";

/**
 * Hero "Live CAD Preview": a stylised curtain-wall elevation (Mumbai, floors 18–21).
 * Every pane's telemetry is computed with the same IS 875 engine as the specifier.
 */
const FLOORS = [21, 20, 19, 18];
const BAYS = [1200, 1500, 1500, 1200]; // mm, edge bays are corner zone
const PANE_H = 2400;
const VB_MUMBAI = 44;

interface Pane { tag: string; floor: number; bay: number; w: number; h: number; zone: Zone; pressure: number; spec: string; util: number; pass: boolean }

function buildPanes(): Pane[] {
  return FLOORS.flatMap((floor) => BAYS.map((w, bay) => {
    const zone: Zone = bay === 0 || bay === BAYS.length - 1 ? "corner" : "typical";
    const { pressureKpa } = designPressure(VB_MUMBAI, floor * 3.3, zone);
    const rec = recommend(LAMINATED, w, PANE_H, pressureKpa);
    return {
      tag: `W${floor}-${String(bay + 1).padStart(2, "0")}`, floor, bay, w, h: PANE_H, zone, pressure: pressureKpa,
      spec: rec?.spec.short ?? "Review", util: rec?.check.utilisation ?? 1.2, pass: !!rec,
    };
  }));
}

export default function CadPreview() {
  const panes = useMemo(buildPanes, []);
  const [selected, setSelected] = useState(panes[1].tag);
  const [hovered, setHovered] = useState<string | null>(null);
  const p = panes.find((x) => x.tag === (hovered ?? selected))!;

  return (
    <figure className="relative overflow-hidden rounded-lg border border-line bg-white" aria-label="Interactive curtain-wall elevation preview">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden /> Live CAD preview
        </span>
        <span className="font-mono text-[11px] text-slate-400">ELEV-N · FL 18–21</span>
      </div>

      <div className="blueprint relative px-6 pb-4 pt-7 sm:px-8">
        {/* Dimension line */}
        <div className="pointer-events-none absolute inset-x-6 top-2.5 flex items-center gap-2 font-mono text-[10px] text-glaze sm:inset-x-8" aria-hidden>
          <span className="h-px flex-1 bg-glaze/50" /> {BAYS.reduce((a, b) => a + b, 0).toLocaleString("en-IN")} mm <span className="h-px flex-1 bg-glaze/50" />
        </div>

        <div role="group" aria-label="Glass panes — select one to inspect" className="grid gap-[5px] rounded-[2px] bg-slate-600 p-[5px]" style={{ gridTemplateColumns: BAYS.map((b) => `${b}fr`).join(" ") }}>
          {panes.map((x) => {
            const isSel = x.tag === selected;
            return (
              <button key={x.tag} type="button" aria-pressed={isSel} aria-label={`Pane ${x.tag}, ${x.w} by ${x.h} millimetres, ${x.zone} zone, ${x.pressure.toFixed(2)} kilopascal, ${x.pass ? "pass" : "review"}`}
                onClick={() => setSelected(x.tag)} onMouseEnter={() => setHovered(x.tag)} onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(x.tag)} onBlur={() => setHovered(null)}
                className={cn("group relative h-14 overflow-hidden text-left outline-none transition-colors duration-150 sm:h-16",
                  "bg-gradient-to-br from-sky-100 via-sky-50 to-sky-200/80",
                  isSel ? "ring-2 ring-inset ring-glaze" : "hover:from-sky-200 hover:to-sky-300/80 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-glaze")}>
                <span className="absolute left-0 top-0 h-full w-1/3 -skew-x-12 bg-white/40" aria-hidden />
                <span className={cn("absolute bottom-1 left-1.5 font-mono text-[9px] font-medium", isSel ? "text-glaze-dark" : "text-slate-500")}>{x.tag}</span>
                <span className={cn("absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full", x.pass ? "bg-emerald-500" : "bg-red-500")} aria-hidden />
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-slate-400" aria-hidden>
          <span>CORNER ZONE</span><span>TYPICAL ZONE</span><span>CORNER ZONE</span>
        </div>
      </div>

      {/* Telemetry readout */}
      <figcaption className="border-t border-line bg-ink p-4 text-white" aria-live="polite">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-mono text-[13px] font-semibold"><Crosshair className="h-4 w-4 text-sky-400" aria-hidden />{p.tag}</span>
          <span className={cn("rounded-sm px-2 py-0.5 font-mono text-[10.5px] font-semibold", p.pass ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300")}>
            WIND LOAD: {p.pass ? "PASS" : "REVIEW"}
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12px] sm:grid-cols-4">
          <Metric label="Pressure" value={`${p.pressure.toFixed(2)} kPa`} />
          <Metric label="Size" value={`${p.w}×${p.h}`} />
          <Metric label="Spec" value={p.spec} />
          <Metric label="Sheet yield" value="97.4%" />
        </dl>
        <div className="mt-3">
          <div className="flex justify-between font-mono text-[10px] text-slate-400"><span>UTILISATION</span><span>{Math.round(p.util * 100)}%</span></div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
            <div className={cn("h-full transition-[width] duration-200 ease-out", p.util > 0.9 ? "bg-amber-400" : "bg-sky-400")} style={{ width: `${Math.min(100, p.util * 100)}%` }} />
          </div>
        </div>
      </figcaption>
    </figure>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-0.5 font-mono text-[13px] font-medium text-white">{value}</dd>
    </div>
  );
}
