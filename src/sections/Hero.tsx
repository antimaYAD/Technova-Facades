import { ArrowRight, FileSpreadsheet, Gauge } from "lucide-react";
import CadPreview from "../components/CadPreview";
import { COMPANY } from "../config/company";
import { scrollToId } from "../lib/utils";

export default function Hero() {
  return (
    <section id="top" className="blueprint scroll-mt-16 border-b border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-12 lg:py-20">
        <div className="animate-rise">
          <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-sm border border-line bg-white/85 px-2.5 py-1.5 font-mono text-[10.5px] font-medium tracking-[0.08em] text-slate-600 backdrop-blur-md sm:text-[11px]">
            <span>MUMBAI HEADQUARTERED</span><span className="text-glaze" aria-hidden>•</span>
            <span>IS 875 (PART 3) COMPLIANT</span><span className="text-glaze" aria-hidden>•</span>
            <span>B2B WHOLESALE</span>
          </p>

          <h1 className="mt-5 text-[34px] font-extrabold leading-[1.08] text-ink sm:text-[46px] lg:text-[54px]">
            Engineered Architectural Facades &amp; Structural Glazing for Modern Skylines.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-600">
            Wholesale facade materials, AI-assisted 2D glass cutting optimisation (<span className="num font-semibold text-ink">&lt;3%</span> scrap),
            and instant <span className="num text-ink">IS 875</span> wind-load validated quotations across India.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn-amber h-12 px-5 text-[15px]" onClick={() => scrollToId("rfq", "rfq-dropzone")}>
              <FileSpreadsheet className="h-5 w-5" aria-hidden /> Upload Window Schedule <span className="font-mono text-[12px] font-medium opacity-85">(.XLSX / .CSV)</span>
            </button>
            <button type="button" className="btn-outline h-12 px-5 text-[15px]" onClick={() => scrollToId("specifier", "spec-floor")}>
              <Gauge className="h-5 w-5 text-glaze" aria-hidden /> Launch Free Glass Specifier <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-line border-y border-line">
            {[["< 3%", "material scrap"], ["60+", "IS 875 cities"], ["24 mm", "DGU systems"]].map(([v, l]) => (
              <div key={l} className="px-3 py-3 first:pl-0">
                <dt className="sr-only">{l}</dt>
                <dd className="font-mono text-[20px] font-semibold text-ink">{v}</dd>
                <dd className="text-[12.5px] text-slate-500">{l}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 font-mono text-[11px] text-slate-500">{COMPANY.name.toUpperCase()} · LLPIN: {COMPANY.llpin}</p>
        </div>

        <div className="animate-rise [animation-delay:80ms]">
          <CadPreview />
          <p className="mt-2 text-center text-[12px] text-slate-500">Tap a pane to inspect its wind load and glass spec.</p>
        </div>
      </div>
    </section>
  );
}
