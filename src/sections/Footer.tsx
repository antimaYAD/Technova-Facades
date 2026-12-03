import { ExternalLink, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "../components/Logo";
import { COMPANY, LEGAL_LINKS, MAPS_URL, PORTAL_URL, whatsappLink } from "../config/company";
import { scrollToId } from "../lib/utils";

function LegalLink({ label, href }: { label: string; href: string | null }) {
  if (href) return <a href={href} className="hover:text-white">{label}</a>;
  return (
    <button type="button" className="text-left hover:text-white" onClick={() => toast(label, {
      description: "Shared on request with every quotation.",
      action: { label: "Request", onClick: () => window.open(whatsappLink(`Hello Technova Facades LLP, please share your ${label}.`), "_blank", "noopener") },
    })}>{label}</button>
  );
}

export default function Footer() {
  const anchor = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToId(id); };
  return (
    <footer id="hq" className="scroll-mt-16 bg-ink text-slate-300" aria-labelledby="hq-title">
      <h2 id="hq-title" className="sr-only">Technova Facades LLP: Mumbai headquarters & company details</h2>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_0.8fr]">
        <div>
          <Logo inverted />
          <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-slate-400">{COMPANY.mission}</p>
          <dl className="mt-6 space-y-3 text-[13px]">
            <div><dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-500">Legal entity</dt><dd className="mt-0.5 font-semibold text-white">{COMPANY.name}</dd></div>
            <div><dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-500">LLPIN</dt><dd className="mt-0.5 font-mono text-[15px] font-semibold text-sky-300">{COMPANY.llpin}</dd></div>
            <div><dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-500">Designated partners</dt><dd className="mt-0.5 text-white">{COMPANY.partners.join(" & ")}</dd></div>
          </dl>
        </div>

        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-500">Registered office</p>
          <address className="mt-3 flex gap-3 not-italic">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden />
            <span className="text-[15px] leading-relaxed text-white">{COMPANY.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</span>
          </address>
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn mt-5 border border-white/20 text-white hover:border-white/50">
            Open in Google Maps <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </div>

        <nav aria-label="Footer">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-500">Quick links</p>
          <ul className="mt-3 space-y-1 text-[14px]">
            <li><a href="#systems" onClick={anchor("systems")} className="inline-flex min-h-[36px] items-center hover:text-white">Products</a></li>
            <li><a href="#specifier" onClick={anchor("specifier")} className="inline-flex min-h-[36px] items-center hover:text-white">Wind Calculator</a></li>
            <li><a href={PORTAL_URL} className="inline-flex min-h-[36px] items-center hover:text-white">Architect Portal Login</a></li>
            <li className="flex min-h-[36px] items-center"><LegalLink label="Privacy Policy" href={LEGAL_LINKS.privacy} /></li>
            <li className="flex min-h-[36px] items-center"><LegalLink label="Terms of Trade" href={LEGAL_LINKS.terms} /></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 font-mono text-[11px] text-slate-500 sm:px-6">
          © {new Date().getFullYear()} {COMPANY.name} · LLPIN {COMPANY.llpin} · Engineering platform: VitroStack
        </p>
      </div>
    </footer>
  );
}
