import { Download, Droplets, Layers, PanelsTopLeft, Shield } from "lucide-react";
import { toast } from "sonner";
import { SPEC_SHEETS, whatsappLink } from "../config/company";

const PRODUCTS = [
  {
    id: "structural-glazing", icon: PanelsTopLeft, title: "Structural Glazing & Curtain Walls", range: "24 – 36 mm DGU",
    specs: ["Unitised & stick curtain-wall systems", "24 mm DGU (6T + 12A + 6T) & argon-filled", "Spider glazing, point fixings & glass fins"],
  },
  {
    id: "safety-glass", icon: Shield, title: "Architectural & Safety Glass", range: "10 – 13.52 mm",
    specs: ["10 mm & 12 mm toughened", "13.52 mm SGP / PVB laminated", "Acoustic & solar-control coatings"],
  },
  {
    id: "fenestration-cladding", icon: Layers, title: "Fenestration & Cladding Systems", range: "2/3-track · ACP · HPL",
    specs: ["2-track & 3-track heavy-duty sliders", "Casement & tilt-and-turn windows", "ACP sheets, HPL & architectural louvers"],
  },
  {
    id: "silicones-hardware", icon: Droplets, title: "Structural Silicones & Hardware", range: "DOWSIL 995 / 993 / 795",
    specs: ["Structural & weatherproof sealants", "EPDM gaskets & setting blocks", "Patch fittings & glass hardware"],
  },
];

function downloadSheet(id: string, title: string) {
  const url = SPEC_SHEETS[id];
  if (url) {
    const a = Object.assign(document.createElement("a"), { href: url, download: "" });
    a.click();
    toast.success("Datasheet downloading", { description: title });
    return;
  }
  toast(`${title} datasheet`, {
    description: "The latest revision is shared on request. Our Mumbai desk replies on WhatsApp within working hours.",
    action: { label: "Request on WhatsApp", onClick: () => window.open(whatsappLink(`Hello Technova Facades LLP, please share the technical spec sheet for: ${title}.`), "_blank", "noopener") },
  });
}

export default function Products() {
  return (
    <section id="systems" className="scroll-mt-16 border-b border-line bg-canvas py-16 sm:py-20" aria-labelledby="systems-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow">01 — Core systems</p>
          <h2 id="systems-title" className="section-title mt-2">Facade systems, supplied wholesale.</h2>
          <p className="mt-3 text-[16px] text-slate-600">Glass, framing, sealants and hardware from one Mumbai desk, each line backed by a technical datasheet.</p>
        </div>

        <ul className="mt-10 grid grid-cols-1 border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map(({ id, icon: Icon, title, range, specs }) => (
            <li key={id} className="group relative flex flex-col border-b border-r border-line bg-white p-6 transition-colors duration-150 hover:bg-white focus-within:bg-white">
              <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-glaze transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-within:scale-x-100" aria-hidden />
              <Icon className="h-7 w-7 text-ink" strokeWidth={1.6} aria-hidden />
              <h3 className="mt-5 text-[17px] font-bold leading-snug text-ink">{title}</h3>
              <p className="mt-1.5 font-mono text-[12px] font-medium text-glaze">{range}</p>
              <ul className="mt-4 flex-1 space-y-2">
                {specs.map((s) => (
                  <li key={s} className="flex gap-2 text-[14px] leading-snug text-slate-600">
                    <span className="mt-[7px] h-1 w-2.5 shrink-0 bg-slate-300" aria-hidden />{s}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => downloadSheet(id, title)}
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 self-start text-[14px] font-semibold text-glaze transition-opacity duration-150 hover:text-glaze-dark lg:opacity-60 lg:group-hover:opacity-100 lg:focus-visible:opacity-100">
                <Download className="h-4 w-4" aria-hidden /> Download Spec Datasheet (PDF)
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
