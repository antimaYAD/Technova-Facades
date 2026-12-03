import { useId, useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { CITIES, FLOOR_TO_FLOOR_M, type Zone } from "../lib/wind";
import { FLOOR_LIMITS, PANEL_LIMITS, computeQuickSpec, panelError, specToNotes, type QuickSpecInput } from "../lib/quickSpec";
import { useRfq } from "../state/rfq";
import { cn } from "../lib/utils";

const DEFAULTS: QuickSpecInput = { cityId: "mumbai", floor: 12, widthMm: 1500, heightMm: 2400, zone: "typical" };

export default function Specifier() {
  const [input, setInput] = useState(DEFAULTS);
  // Raw strings so users can clear and retype dimensions without the field fighting back.
  const [dims, setDims] = useState({ w: String(DEFAULTS.widthMm), h: String(DEFAULTS.heightMm) });
  const { transfer } = useRfq();
  const ids = { city: useId(), w: useId(), h: useId(), err: useId() };

  const wErr = panelError(Number(dims.w), "Width");
  const hErr = panelError(Number(dims.h), "Height");
  const dimError = wErr ?? hErr;
  // Keep showing the last valid result while a dimension is mid-edit.
  const result = useMemo(() => computeQuickSpec(input), [input]);

  const setDim = (key: "w" | "h", v: string) => {
    const clean = v.replace(/[^\d]/g, "").slice(0, 4);
    setDims((d) => ({ ...d, [key]: clean }));
    const n = Number(clean);
    if (!panelError(n, "")) setInput((i) => ({ ...i, [key === "w" ? "widthMm" : "heightMm"]: n }));
  };

  const applySpec = () => {
    if (dimError) return;
    transfer({ city: result.cityLabel, notes: specToNotes(result) }, { heightM: Number(result.heightM.toFixed(2)), zone: input.zone, glassSpec: result.primary?.spec.key });
  };

  const pass = result.compliant;
  const heightM = input.floor * FLOOR_TO_FLOOR_M;

  return (
    <section id="specifier" className="scroll-mt-16 border-b border-line bg-white py-16 sm:py-20" aria-labelledby="spec-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow">02 — Free engineering tool</p>
          <h2 id="spec-title" className="section-title mt-2">Quick Wind &amp; Glass Specifier</h2>
          <p className="mt-3 text-[16px] text-slate-600">
            Design wind pressure to <span className="num text-ink">IS 875 (Part 3): 2015</span> and the minimum safe glass for your panel, live as you adjust.
          </p>
        </div>

        <div className="mt-10 grid overflow-hidden rounded-lg border border-line lg:grid-cols-[1.1fr_1fr]">
          {/* ---------------- Control panel */}
          <form className="space-y-7 bg-canvas p-5 sm:p-8" onSubmit={(e) => { e.preventDefault(); applySpec(); }} aria-label="Specifier inputs">
            <div>
              <label htmlFor={ids.city} className="field-label">Project city</label>
              <select id={ids.city} className="field" value={input.cityId} onChange={(e) => setInput((i) => ({ ...i, cityId: e.target.value }))}>
                {CITIES.map((c) => <option key={c.id} value={c.id}>{c.label} — {c.vb} m/s</option>)}
              </select>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor="spec-floor" className="field-label mb-0">Floor level</label>
                <output htmlFor="spec-floor" className="font-mono text-[13px] text-slate-600">
                  Floor <span className="font-semibold text-ink">{input.floor}</span> → <span className="font-semibold text-ink">{heightM.toFixed(1)} m</span>
                </output>
              </div>
              <input id="spec-floor" type="range" min={FLOOR_LIMITS.min} max={FLOOR_LIMITS.max} step={1} value={input.floor}
                aria-valuetext={`Floor ${input.floor}, ${heightM.toFixed(1)} metres`}
                onChange={(e) => setInput((i) => ({ ...i, floor: Number(e.target.value) }))}
                className="mt-3 h-11 w-full cursor-pointer accent-glaze" />
              <div className="flex justify-between font-mono text-[10.5px] text-slate-400" aria-hidden><span>1</span><span>10</span><span>20</span><span>30</span><span>40</span><span>50</span></div>
              <p className="mt-1 text-[12px] text-slate-500">Floor-to-floor height {FLOOR_TO_FLOOR_M} m.</p>
            </div>

            <fieldset>
              <legend className="field-label">Panel dimensions (mm)</legend>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label htmlFor={ids.w} className="sr-only">Panel width in millimetres</label>
                  <div className="relative">
                    <input id={ids.w} inputMode="numeric" className={cn("field pr-10 font-mono", wErr && "field-error")} value={dims.w}
                      onChange={(e) => setDim("w", e.target.value)} aria-invalid={!!wErr} aria-describedby={ids.err} />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[12px] text-slate-400">W</span>
                  </div>
                </div>
                <span className="font-mono text-slate-400" aria-hidden>×</span>
                <div className="flex-1">
                  <label htmlFor={ids.h} className="sr-only">Panel height in millimetres</label>
                  <div className="relative">
                    <input id={ids.h} inputMode="numeric" className={cn("field pr-10 font-mono", hErr && "field-error")} value={dims.h}
                      onChange={(e) => setDim("h", e.target.value)} aria-invalid={!!hErr} aria-describedby={ids.err} />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[12px] text-slate-400">H</span>
                  </div>
                </div>
              </div>
              <p id={ids.err} className={cn("mt-1.5 text-[12px]", dimError ? "text-red-600" : "text-slate-500")} role={dimError ? "alert" : undefined}>
                {dimError ?? `Each side ${PANEL_LIMITS.min}–${PANEL_LIMITS.max} mm, four-edge supported.`}
              </p>
            </fieldset>

            <fieldset>
              <legend className="field-label">Facade zone</legend>
              <div className="grid grid-cols-2 gap-1 rounded-md border border-line bg-white p-1">
                {(["typical", "corner"] as Zone[]).map((z) => (
                  <label key={z} className={cn("flex min-h-[44px] cursor-pointer items-center justify-center rounded text-[14px] font-semibold transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-glaze",
                    input.zone === z ? "bg-ink text-white" : "text-slate-600 hover:bg-canvas")}>
                    <input type="radio" name="zone" value={z} checked={input.zone === z} onChange={() => setInput((i) => ({ ...i, zone: z }))} className="sr-only" />
                    {z === "typical" ? "Typical Zone" : <><span className="sm:hidden">Corner Zone</span><span className="hidden sm:inline">Building Corner Zone</span></>}
                  </label>
                ))}
              </div>
            </fieldset>
          </form>

          {/* ---------------- Live readout */}
          <div className="blueprint-dark relative flex flex-col bg-ink p-5 text-white sm:p-8" aria-live="polite" aria-atomic="true">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">Live readout</span>
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold",
                pass ? "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30" : "bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30")}>
                {pass ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <AlertTriangle className="h-3.5 w-3.5" aria-hidden />}
                {pass ? "IS 875 COMPLIANT" : "ENGINEERING REVIEW"}
              </span>
            </div>

            <p className="mt-6 text-[13px] text-slate-400">Design wind pressure</p>
            <p className="font-mono text-[44px] font-semibold leading-none tracking-tight sm:text-[52px]">
              {result.pressureKpa.toFixed(2)}<span className="ml-2 text-[20px] text-slate-400">kPa</span>
            </p>
            <p className="mt-2 font-mono text-[12px] text-slate-400">
              {result.cityLabel} · Vb {result.vb} m/s · h {result.heightM.toFixed(1)} m · {input.zone === "corner" ? "Cp,net 1.7" : "Cp,net 1.2"}
            </p>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-[13px] text-slate-400">Recommended minimum safe glass</p>
              <p className="mt-1 font-mono text-[24px] font-semibold text-sky-300">{result.primary ? result.primary.spec.label : "Beyond single-pane range"}</p>
              {result.primary ? (
                <p className="mt-1 font-mono text-[12px] text-slate-400">
                  σ {result.primary.check.stressMpa.toFixed(1)}/{result.primary.check.allowStressMpa} MPa · δ {result.primary.check.deflectionMm.toFixed(1)}/{result.primary.check.allowDeflectionMm.toFixed(1)} mm
                </p>
              ) : (
                <p className="mt-1 text-[13px] text-slate-300">This panel needs an intermediate mullion/transom or an engineered DGU. Send it to our engineering desk.</p>
              )}
              <dl className="mt-4 grid grid-cols-2 gap-3">
                <Alt label="Curtain-wall DGU" value={result.dgu?.spec.short} />
                <Alt label="Laminated safety" value={result.laminated?.spec.short} />
              </dl>
            </div>

            <div className="mt-auto pt-7">
              <button type="button" onClick={applySpec} disabled={!!dimError} className="btn-amber h-12 w-full text-[15px]">
                Use This Spec in Quote Request <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
              <p className="mt-3 text-[11.5px] leading-snug text-slate-400">
                Screening check (terrain category 3, k1 = k3 = k4 = 1.0, four-edge support). Final design is signed off by a facade engineer.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Alt({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2.5">
      <dt className="text-[11.5px] text-slate-400">{label}</dt>
      <dd className="mt-0.5 font-mono text-[14px] font-medium text-white">{value ?? "Review"}</dd>
    </div>
  );
}
