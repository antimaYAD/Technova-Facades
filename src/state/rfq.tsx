import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { LeadFields, LeadSpec } from "../lib/leads";
import { scrollToId } from "../lib/utils";

/**
 * RFQ form state lives here (not inside the form) so other sections — the hero CTA and the
 * Quick Specifier — can hand data into it without re-typing ("zero re-typing" handoff).
 */
interface RfqState {
  fields: LeadFields;
  setField: (name: keyof LeadFields, value: string) => void;
  files: File[];
  setFiles: (files: File[]) => void;
  /** Structured values from the specifier; sent with the lead while its block is still in the notes. */
  spec: LeadSpec | null;
  /** Fields that were just filled by a handoff; the form flashes them. */
  highlighted: ReadonlySet<keyof LeadFields>;
  transfer: (patch: Partial<LeadFields>, spec?: LeadSpec) => void;
  reset: () => void;
}

const EMPTY: LeadFields = { fullName: "", firm: "", role: "", phone: "", city: "", notes: "" };
const Ctx = createContext<RfqState | null>(null);

export const SPEC_MARKER = "[Quick Spec]";

export function RfqProvider({ children }: { children: ReactNode }) {
  const [fields, setFields] = useState<LeadFields>(EMPTY);
  const [files, setFiles] = useState<File[]>([]);
  const [spec, setSpec] = useState<LeadSpec | null>(null);
  const [highlighted, setHighlighted] = useState<ReadonlySet<keyof LeadFields>>(new Set());
  const timer = useRef<number>();

  const setField = useCallback((name: keyof LeadFields, value: string) => setFields((f) => ({ ...f, [name]: value })), []);

  const transfer = useCallback((patch: Partial<LeadFields>, nextSpec?: LeadSpec) => {
    setFields((f) => {
      const next = { ...f, ...patch };
      // Spec blocks replace an earlier transferred block instead of stacking up.
      if (patch.notes !== undefined) {
        const own = stripSpecBlock(f.notes);
        next.notes = own ? `${patch.notes}\n\n${own}` : patch.notes;
      }
      return next;
    });
    if (nextSpec) setSpec(nextSpec);
    setHighlighted(new Set(Object.keys(patch) as (keyof LeadFields)[]));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHighlighted(new Set()), 1800);
    scrollToId("rfq");
  }, []);

  const reset = useCallback(() => { setFields(EMPTY); setFiles([]); setSpec(null); }, []);

  const value = useMemo(() => ({ fields, setField, files, setFiles, spec, highlighted, transfer, reset }),
    [fields, setField, files, spec, highlighted, transfer, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** A transferred spec block always sits at the top, starts with SPEC_MARKER and ends at the first blank line. */
function stripSpecBlock(notes: string) {
  if (!notes.startsWith(SPEC_MARKER)) return notes.trim();
  const end = notes.indexOf("\n\n");
  return end === -1 ? "" : notes.slice(end + 2).trim();
}

export function useRfq() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRfq must be used inside <RfqProvider>");
  return v;
}
