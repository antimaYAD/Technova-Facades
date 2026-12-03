import { Building2, ShieldCheck, Scissors, Truck } from "lucide-react";
import { COMPANY } from "../config/company";

const ITEMS = [
  { icon: ShieldCheck, metric: "IS 875 (Part 3)", title: "Verified wind loads", body: "Structural wind-load & deflection checks calibrated for Mumbai & 60+ Indian cities." },
  { icon: Scissors, metric: "< 3% scrap", title: "Optimised cutting", body: "Multi-heuristic 2D guillotine nesting for jumbo glass sheets." },
  { icon: Truck, metric: "Rapid B2B dispatch", title: "Wholesale & site support", body: "Wholesale supply with WhatsApp-connected site replacement support." },
  { icon: Building2, metric: `LLPIN: ${COMPANY.llpin}`, title: "Registered Mumbai LLP", body: "Active corporate entity based in Vidyavihar East, Mumbai." },
];

export default function TrustStrip() {
  return (
    <section aria-label="Technical credentials" className="border-b border-line bg-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-line px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x">
        {ITEMS.map(({ icon: Icon, metric, title, body }, i) => (
          <li key={title} className={`flex gap-3.5 py-6 sm:px-5 lg:first:pl-0 lg:last:pr-0 ${i < 2 ? "sm:border-b sm:border-line lg:border-b-0" : ""}`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line bg-canvas text-glaze"><Icon className="h-5 w-5" aria-hidden /></span>
            <div>
              <p className="font-mono text-[13.5px] font-semibold text-ink">{metric}</p>
              <p className="mt-0.5 text-[13px] font-semibold text-slate-700">{title}</p>
              <p className="mt-1 text-[13px] leading-snug text-slate-500">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
