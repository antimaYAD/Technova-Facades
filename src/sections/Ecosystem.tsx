import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight, Check, Compass, FileDown, FileSpreadsheet, HardHat, MessageCircle, Building } from "lucide-react";
import { DESIGNER_URL, whatsappLink } from "../config/company";
import { TOUGHENED, LAMINATED, DGU } from "../lib/wind";
import { cn, inr, scrollToId } from "../lib/utils";

type TabId = "architects" | "builders" | "site";

const TABS: { id: TabId; label: string; icon: typeof Compass; bottleneck: string; title: string; points: string[] }[] = [
  {
    id: "architects", label: "Architects", icon: Compass,
    bottleneck: "Validating every pane against IS 875 slows design iterations.",
    title: "Technova CAD Elevation Designer",
    points: ["1 mm snap grid for mullions & transoms", "Mullion / silicone butt-joint toggles", "Live IS 875 red/green pane validation", "1-click .DXF export into your CAD set"],
  },
  {
    id: "builders", label: "Builders & Developers", icon: Building,
    bottleneck: "Window schedules turn into week-long back-and-forth pricing.",
    title: "Schedule in, itemised BoQ out",
    points: ["Upload raw Excel / CSV window schedules", "Itemised ₹/m² rates + GST per line", "Transparent Bill of Materials (BoQ)", "Revision-tracked project drafts"],
  },
  {
    id: "site", label: "Site Engineers", icon: HardHat,
    bottleneck: "A broken pane on site stalls handover while calls go unanswered.",
    title: "WhatsApp Site Ops",
    points: ["Report breakage with a pane tag: BROKEN W1-03", "Priority re-cut queued from the original spec", "Dispatch tracking on the same thread", "No app install. Works on any phone."],
  },
];

export default function Ecosystem() {
  const [tab, setTab] = useState<TabId>("architects");
  const refs = useRef<Record<TabId, HTMLButtonElement | null>>({ architects: null, builders: null, site: null });
  const t = TABS.find((x) => x.id === tab)!;

  const onKey = (e: KeyboardEvent) => {
    const i = TABS.findIndex((x) => x.id === tab);
    const next = e.key === "ArrowRight" ? (i + 1) % TABS.length : e.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next].id);
    refs.current[TABS[next].id]?.focus();
  };

  return (
    <section id="ecosystem" className="scroll-mt-16 border-b border-line bg-canvas py-16 sm:py-20" aria-labelledby="eco-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow">03 — Powered by VitroStack</p>
          <h2 id="eco-title" className="section-title mt-2">Built for the entire facade ecosystem.</h2>
          <p className="mt-3 text-[16px] text-slate-600">One engineering platform behind every order, whichever side of the drawing you're on.</p>
        </div>

        <div role="tablist" aria-label="Choose your role" onKeyDown={onKey} className="mt-8 grid grid-cols-3 gap-1 rounded-md border border-line bg-white p-1 sm:inline-grid sm:min-w-[560px]">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} ref={(el) => { refs.current[id] = el; }} role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              className={cn("flex min-h-[44px] flex-col items-center justify-center gap-1 rounded px-2 py-2 text-[12.5px] font-semibold transition-colors duration-150 sm:flex-row sm:gap-2 sm:text-[14px]",
                tab === id ? "bg-ink text-white" : "text-slate-600 hover:bg-canvas hover:text-ink")}>
              <Icon className="h-4 w-4" aria-hidden />{label}
            </button>
          ))}
        </div>

        <div key={tab} role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0}
          className="mt-6 grid animate-rise overflow-hidden rounded-lg border border-line bg-white lg:grid-cols-[1fr_1.15fr]">
          <div className="p-6 sm:p-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-slate-500">The bottleneck</p>
            <p className="mt-1.5 text-[15px] text-slate-600">{t.bottleneck}</p>
            <h3 className="mt-6 text-[22px] font-extrabold text-ink">{t.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {t.points.map((p) => (
                <li key={p} className="flex gap-2.5 text-[15px] text-slate-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-glaze" aria-hidden />{p}</li>
              ))}
            </ul>
            <div className="mt-7">
              {tab === "architects" && <a href={DESIGNER_URL} className="btn-navy">Open the Elevation Designer <ArrowRight className="h-4 w-4" aria-hidden /></a>}
              {tab === "builders" && <button type="button" className="btn-amber" onClick={() => scrollToId("rfq", "rfq-dropzone")}><FileSpreadsheet className="h-4 w-4" aria-hidden /> Upload Window Schedule</button>}
              {tab === "site" && (
                <a href={whatsappLink("BROKEN ")} target="_blank" rel="noopener noreferrer" className="btn bg-[#128C4B] text-white hover:bg-[#0e6e3b]">
                  <MessageCircle className="h-4 w-4" aria-hidden /> Report on WhatsApp Site Ops
                </a>
              )}
            </div>
          </div>
          <div className="blueprint border-t border-line p-5 sm:p-8 lg:border-l lg:border-t-0">
            {tab === "architects" && <ArchitectPreview />}
            {tab === "builders" && <BuilderPreview />}
            {tab === "site" && <SitePreview />}
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-md border border-line bg-white" aria-label={`${title} (illustrative preview)`}>
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <span className="font-mono text-[11px] font-medium text-slate-600">{title}</span>
        <span className="font-mono text-[10px] text-slate-400">PREVIEW</span>
      </div>
      {children}
    </div>
  );
}

function ArchitectPreview() {
  // 4 × 3 elevation; one pane fails validation to show the red/green feedback.
  const fail = new Set([3]);
  return (
    <PreviewFrame title="/designer · ELEV-E · snap 1 mm">
      <div className="p-4">
        <div className="grid grid-cols-4 gap-[4px] bg-slate-600 p-[4px]">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className={cn("relative h-12 sm:h-14", fail.has(i) ? "bg-red-100 ring-2 ring-inset ring-red-500" : "bg-emerald-50 ring-1 ring-inset ring-emerald-500/50")}>
              <span className={cn("absolute bottom-0.5 left-1 font-mono text-[9px]", fail.has(i) ? "text-red-700" : "text-emerald-700")}>W1-{String(i + 1).padStart(2, "0")}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 font-mono text-[11px] text-red-700">W1-04 · 2100×2700 · 10mm T · δ 31.2 &gt; 25.0 mm, FAIL</p>
        <p className="font-mono text-[11px] text-emerald-700">11/12 panes PASS · IS 875-3</p>
        <div className="mt-3 flex items-center justify-between rounded border border-line bg-canvas px-3 py-2">
          <span className="flex items-center gap-2 font-mono text-[12px] text-ink"><FileDown className="h-4 w-4 text-glaze" aria-hidden />ELEV-E_rev3.dxf</span>
          <span className="font-mono text-[11px] text-slate-500">R2018 · 148 KB</span>
        </div>
      </div>
    </PreviewFrame>
  );
}

function BuilderPreview() {
  const rows = [
    { tag: "W1", qty: 48, area: 3.6, spec: DGU[0] },
    { tag: "W2", qty: 32, area: 2.88, spec: LAMINATED[1] },
    { tag: "SL1", qty: 16, area: 5.04, spec: TOUGHENED[3] },
  ];
  const subtotal = rows.reduce((a, r) => a + r.qty * r.area * r.spec.ratePerSqm, 0);
  return (
    <PreviewFrame title="schedule_tower-b.csv → BoQ draft">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-[12px]">
          <thead className="border-b border-line bg-canvas font-mono text-[10.5px] uppercase text-slate-500">
            <tr><th className="px-3 py-2 font-medium">Tag</th><th className="px-3 py-2 font-medium">Spec</th><th className="px-3 py-2 text-right font-medium">m²</th><th className="px-3 py-2 text-right font-medium">₹/m²</th><th className="px-3 py-2 text-right font-medium">Amount</th></tr>
          </thead>
          <tbody className="font-mono">
            {rows.map((r) => (
              <tr key={r.tag} className="border-b border-line">
                <td className="px-3 py-2 font-semibold text-ink">{r.tag}</td>
                <td className="px-3 py-2 text-slate-600">{r.spec.short}</td>
                <td className="px-3 py-2 text-right">{(r.qty * r.area).toFixed(1)}</td>
                <td className="px-3 py-2 text-right">{r.spec.ratePerSqm.toLocaleString("en-IN")}</td>
                <td className="px-3 py-2 text-right text-ink">{inr(r.qty * r.area * r.spec.ratePerSqm)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="font-mono">
            <tr><td colSpan={4} className="px-3 pt-2.5 text-right text-slate-500">Subtotal</td><td className="px-3 pt-2.5 text-right">{inr(subtotal)}</td></tr>
            <tr><td colSpan={4} className="px-3 py-1 text-right text-slate-500">GST 18%</td><td className="px-3 py-1 text-right">{inr(subtotal * 0.18)}</td></tr>
            <tr><td colSpan={4} className="px-3 pb-3 text-right font-semibold text-ink">Total</td><td className="px-3 pb-3 text-right font-semibold text-ink">{inr(subtotal * 1.18)}</td></tr>
          </tfoot>
        </table>
      </div>
      <p className="border-t border-line px-3 py-2 text-[11px] text-slate-500">Indicative rates for illustration; your quote uses current pricing.</p>
    </PreviewFrame>
  );
}

function SitePreview() {
  return (
    <PreviewFrame title="WhatsApp · Technova Site Ops">
      <div className="space-y-2.5 bg-[#efeae2] p-4 text-[13px]">
        <div className="ml-auto max-w-[80%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 shadow-sm">
          <p className="font-mono font-semibold text-ink">BROKEN W1-03</p>
          <p className="text-slate-600">Tower B, floor 14. Cracked during hoisting.</p>
          <p className="mt-0.5 text-right font-mono text-[10px] text-slate-500">10:42</p>
        </div>
        <div className="max-w-[85%] rounded-lg rounded-tl-none bg-white px-3 py-2 shadow-sm">
          <p className="font-semibold text-red-700">Priority re-cut queued</p>
          <p className="font-mono text-[12px] text-slate-700">W1-03 · 1500×2400 · 13.52mm Lam</p>
          <p className="text-slate-600">Matched to original spec. Dispatch ETA shared once cut.</p>
          <p className="mt-0.5 text-right font-mono text-[10px] text-slate-500">10:43</p>
        </div>
        <div className="max-w-[70%] rounded-lg rounded-tl-none bg-white px-3 py-2 shadow-sm">
          <p className="text-slate-700"><span className="font-semibold">Dispatched</span>, vehicle MH-03 en route</p>
          <p className="mt-0.5 text-right font-mono text-[10px] text-slate-500">16:05</p>
        </div>
      </div>
    </PreviewFrame>
  );
}
