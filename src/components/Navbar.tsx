import { useEffect, useRef, useState } from "react";
import { LogIn, Menu, X } from "lucide-react";
import { PORTAL_URL, whatsappLink } from "../config/company";
import { cn, scrollToId } from "../lib/utils";
import { Logo } from "./Logo";

const LINKS = [
  { id: "systems", label: "Systems" },
  { id: "specifier", label: "Glass Specifier" },
  { id: "ecosystem", label: "Ecosystem" },
  { id: "hq", label: "Mumbai HQ" },
];

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(LINKS.map((l) => l.id));
  const drawerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Drawer: lock page scroll, close on Escape, move focus in and back out.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); toggleRef.current?.focus(); };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); scrollToId(id); };

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-md">
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" onClick={go("top")} aria-label="Technova Facades LLP — back to top"><Logo /></a>

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} onClick={go(l.id)} aria-current={active === l.id ? "true" : undefined}
                className={cn("relative rounded-md px-3 py-2 text-[14px] font-medium transition-colors duration-150",
                  active === l.id ? "text-ink" : "text-slate-500 hover:text-ink")}>
                {l.label}
                <span className={cn("absolute inset-x-3 -bottom-[13px] h-[2px] bg-glaze transition-opacity duration-150", active === l.id ? "opacity-100" : "opacity-0")} />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a href={PORTAL_URL} className="btn-outline hidden h-10 min-h-0 text-[14px] md:inline-flex">
            <LogIn className="h-4 w-4" aria-hidden /> Partner / Architect Login
          </a>
          <a href="#rfq" onClick={go("rfq")} className="btn-amber hidden h-10 min-h-0 text-[14px] sm:inline-flex">Request Quote</a>
          <button ref={toggleRef} type="button" className="btn -mr-2 w-11 px-0 text-ink lg:hidden" aria-label="Open menu" aria-expanded={open} aria-controls="mobile-drawer" onClick={() => setOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </header>

      {/* Mobile slide-over drawer. Kept outside <header>: its backdrop-filter would make `fixed` relative to the header. */}
      <div className={cn("fixed inset-0 z-50 overflow-hidden lg:hidden", open ? "visible" : "invisible transition-[visibility] delay-200")} aria-hidden={!open}>
        <div className={cn("absolute inset-0 bg-ink/40 transition-opacity duration-200 ease-out", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <div id="mobile-drawer" ref={drawerRef} role="dialog" aria-modal="true" aria-label="Menu"
          className={cn("absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col border-l border-line bg-white transition-transform duration-200 ease-out",
            open ? "translate-x-0" : "translate-x-full")}>
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <Logo />
            <button type="button" className="btn w-11 px-0" aria-label="Close menu" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}><X className="h-6 w-6" /></button>
          </div>
          <ul className="flex-1 divide-y divide-line px-4">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} onClick={go(l.id)} tabIndex={open ? 0 : -1} className="flex min-h-[56px] items-center text-[17px] font-semibold text-ink">{l.label}</a>
              </li>
            ))}
          </ul>
          <div className="space-y-3 border-t border-line p-4">
            <a href="#rfq" onClick={go("rfq")} tabIndex={open ? 0 : -1} className="btn-amber w-full">Request Quote (RFQ)</a>
            <a href={PORTAL_URL} tabIndex={open ? 0 : -1} className="btn-outline w-full"><LogIn className="h-4 w-4" aria-hidden /> Partner / Architect Login</a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="btn w-full bg-[#128C4B] text-white hover:bg-[#0e6e3b]">Chat with Mumbai Desk</a>
          </div>
        </div>
      </div>
    </>
  );
}
