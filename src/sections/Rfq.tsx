import { useId, useRef, useState, type DragEvent, type FocusEvent } from "react";
import { AlertTriangle, CheckCircle2, Clock, FileSpreadsheet, FileText, Loader2, MessageCircle, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { whatsappLink } from "../config/company";
import { ACCEPTED_EXT, MAX_FILES, REQUIRED, ROLES, LeadRejected, fileProblem, submitLead, validateField, type LeadFields, type LeadReceipt } from "../lib/leads";
import { SPEC_MARKER, useRfq } from "../state/rfq";
import { cn, formatBytes } from "../lib/utils";

type Errors = Partial<Record<keyof LeadFields, string>>;

export default function Rfq() {
  const { fields, setField, files, setFiles, spec, highlighted, reset } = useRfq();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<LeadReceipt | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const blur = (name: keyof LeadFields) => (e: FocusEvent<HTMLInputElement | HTMLSelectElement>) =>
    setErrors((er) => ({ ...er, [name]: validateField(name, e.target.value) ?? undefined }));
  const change = (name: keyof LeadFields, value: string) => {
    setField(name, value);
    if (errors[name]) setErrors((er) => ({ ...er, [name]: validateField(name, value) ?? undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: Errors = {};
    REQUIRED.forEach((n) => { const m = validateField(n, fields[n]); if (m) found[n] = m; });
    setErrors(found);
    const first = REQUIRED.find((n) => found[n]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setBusy(true);
    let r: LeadReceipt;
    try {
      // The spec travels only while its block is still in the notes (the visitor may have deleted it).
      r = await submitLead(fields, files, fields.notes.startsWith(SPEC_MARKER) ? spec : null);
    } catch (err) {
      setBusy(false);
      if (err instanceof LeadRejected) {
        setErrors(err.fields);
        toast.error(err.message);
        const firstBad = REQUIRED.find((n) => err.fields[n]);
        if (firstBad) formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      }
      return;
    }
    setBusy(false);
    setReceipt(r);
    if (r.delivered) toast.success("RFQ received", { description: `Reference ${r.reference}` });
    document.getElementById("rfq")?.scrollIntoView({ block: "start" });
  };

  const startOver = () => { reset(); setErrors({}); setReceipt(null); };

  return (
    <section id="rfq" className="scroll-mt-16 border-b border-line bg-white py-16 sm:py-20" aria-labelledby="rfq-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow">04 — Request for quote</p>
          <h2 id="rfq-title" className="section-title mt-2">Send your schedule. Get a BoQ-backed quote.</h2>
          <p className="mt-3 text-[16px] text-slate-600">Five fields and your window schedule. Our estimators reply on WhatsApp with an itemised ₹/m² + GST quotation.</p>
        </div>

        {receipt ? (
          <Confirmation receipt={receipt} name={fields.fullName} onReset={startOver} />
        ) : (
          <form ref={formRef} onSubmit={submit} noValidate className="mt-10 grid overflow-hidden rounded-lg border border-line lg:grid-cols-2" aria-label="Request for quote">
            <fieldset className="space-y-5 p-5 sm:p-8">
              <legend className="sr-only">Project & contact details</legend>
              <Field name="fullName" label="Full name" autoComplete="name" value={fields.fullName} error={errors.fullName} onChange={change} onBlur={blur} flash={highlighted.has("fullName")} />
              <Field name="firm" label="Company / firm name" autoComplete="organization" value={fields.firm} error={errors.firm} onChange={change} onBlur={blur} flash={highlighted.has("firm")} />
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectRole value={fields.role} error={errors.role} onChange={change} onBlur={blur} />
                <Field name="city" label="Project city" autoComplete="address-level2" value={fields.city} error={errors.city} onChange={change} onBlur={blur} flash={highlighted.has("city")} />
              </div>
              <PhoneField value={fields.phone} error={errors.phone} onChange={change} onBlur={blur} />
              <div>
                <label htmlFor="rfq-notes" className="field-label">Project notes <span className="font-normal text-slate-400">(optional)</span></label>
                <textarea id="rfq-notes" name="notes" rows={5} value={fields.notes} onChange={(e) => change("notes", e.target.value)}
                  placeholder="Tower height, glass preferences, delivery timeline…"
                  className={cn("field py-2.5 font-mono text-[13px] leading-relaxed", highlighted.has("notes") && "animate-flash-field border-glaze")} />
              </div>
            </fieldset>

            <div className="flex flex-col border-t border-line bg-canvas p-5 sm:p-8 lg:border-l lg:border-t-0">
              <Dropzone files={files} setFiles={setFiles} />
              <div className="mt-auto pt-6">
                <button type="submit" disabled={busy} className="btn-amber h-12 w-full text-[15px]">
                  {busy ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Submitting…</> : "Submit RFQ & Generate Project Draft"}
                </button>
                <p className="mt-3 text-center text-[12px] text-slate-500">We use your details only to prepare this quotation.</p>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- fields

interface FieldProps {
  name: keyof LeadFields; label: string; value: string; error?: string; autoComplete?: string;
  onChange: (n: keyof LeadFields, v: string) => void;
  onBlur: (n: keyof LeadFields) => (e: FocusEvent<HTMLInputElement>) => void;
  flash?: boolean;
}

function Field({ name, label, value, error, autoComplete, onChange, onBlur, flash }: FieldProps) {
  const id = `rfq-${name}`;
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} name={name} value={value} autoComplete={autoComplete}
        onChange={(e) => onChange(name, e.target.value)} onBlur={onBlur(name)}
        aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
        className={cn("field", error && "field-error", flash && "animate-flash-field border-glaze")} />
      {error && <p id={`${id}-err`} className="mt-1 text-[12.5px] text-red-600">{error}</p>}
    </div>
  );
}

function PhoneField({ value, error, onChange, onBlur }: Pick<FieldProps, "value" | "error" | "onChange" | "onBlur">) {
  return (
    <div>
      <label htmlFor="rfq-phone" className="field-label">WhatsApp number</label>
      <div className="flex rounded-md">
        <span className="flex select-none items-center rounded-l-md border border-r-0 border-line bg-canvas px-3 font-mono text-[15px] text-slate-600">+91</span>
        <input id="rfq-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98XXXXXXXX" maxLength={11}
          value={value} onChange={(e) => onChange("phone", e.target.value.replace(/[^\d ]/g, ""))} onBlur={onBlur("phone")}
          aria-invalid={!!error} aria-describedby={error ? "rfq-phone-err" : "rfq-phone-hint"}
          className={cn("field rounded-l-none font-mono", error && "field-error")} />
      </div>
      {error ? <p id="rfq-phone-err" className="mt-1 text-[12.5px] text-red-600">{error}</p>
        : <p id="rfq-phone-hint" className="mt-1 text-[12px] text-slate-500">Your quote and dispatch updates arrive here.</p>}
    </div>
  );
}

function SelectRole({ value, error, onChange, onBlur }: { value: string; error?: string; onChange: FieldProps["onChange"]; onBlur: (n: keyof LeadFields) => (e: FocusEvent<HTMLSelectElement>) => void }) {
  return (
    <div>
      <label htmlFor="rfq-role" className="field-label">Your role</label>
      <select id="rfq-role" name="role" value={value} onChange={(e) => onChange("role", e.target.value)} onBlur={onBlur("role")}
        aria-invalid={!!error} aria-describedby={error ? "rfq-role-err" : undefined} className={cn("field", !value && "text-slate-400", error && "field-error")}>
        <option value="" disabled>Select…</option>
        {ROLES.map((r) => <option key={r.value} value={r.value} className="text-ink">{r.label}</option>)}
      </select>
      {error && <p id="rfq-role-err" className="mt-1 text-[12.5px] text-red-600">{error}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- dropzone

function Dropzone({ files, setFiles }: { files: File[]; setFiles: (f: File[]) => void }) {
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();

  const add = (list: FileList | null) => {
    if (!list?.length) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      const problem = fileProblem(f);
      if (problem) { toast.error("File not added", { description: problem }); continue; }
      if (next.some((x) => x.name === f.name && x.size === f.size)) continue;
      if (next.length >= MAX_FILES) { toast.error(`Up to ${MAX_FILES} files per RFQ`); break; }
      next.push(f);
    }
    if (next.length > files.length) toast.success(next.length - files.length === 1 ? "Schedule attached" : `${next.length - files.length} files attached`);
    setFiles(next);
  };

  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); };

  return (
    <div>
      <p className="field-label">Window schedule / BoQ</p>
      <div id="rfq-dropzone" role="button" tabIndex={0} aria-describedby={hintId} aria-label="Upload window schedule. Accepts xlsx, xls, csv or pdf."
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragEnter={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)} onDrop={onDrop}
        className={cn("blueprint flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors duration-150 focus-visible:ring-4 focus-visible:ring-glaze/25",
          over ? "border-glaze bg-glaze-soft" : "border-slate-300 hover:border-glaze")}>
        <span className={cn("flex h-12 w-12 items-center justify-center rounded-md border bg-white transition-colors duration-150", over ? "border-glaze text-glaze" : "border-line text-ink")}>
          <Upload className="h-5 w-5" aria-hidden />
        </span>
        <p className="mt-4 text-[15px] font-semibold text-ink">{over ? "Drop to attach" : "Drag your schedule here, or tap to browse"}</p>
        <p id={hintId} className="mt-1 font-mono text-[12px] text-slate-500">{ACCEPTED_EXT.join(" · ")} · max 20 MB · up to {MAX_FILES} files</p>
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-sm border border-glaze/30 bg-white/85 px-2 py-1 text-[11.5px] font-medium text-glaze-dark backdrop-blur-md">
          Files are automatically parsed by VitroCore Engine for rapid estimation.
        </p>
        <input ref={inputRef} type="file" multiple accept={ACCEPTED_EXT.join(",")} className="sr-only" tabIndex={-1} aria-hidden
          onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </div>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2" aria-label="Attached files">
          {files.map((f, i) => {
            const isPdf = f.name.toLowerCase().endsWith(".pdf");
            const Icon = isPdf ? FileText : FileSpreadsheet;
            return (
              <li key={`${f.name}-${f.size}`} className="flex animate-rise items-center gap-3 rounded-md border border-line bg-white py-2 pl-3 pr-1">
                <Icon className={cn("h-5 w-5 shrink-0", isPdf ? "text-red-600" : "text-emerald-600")} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-ink">{f.name}</p>
                  <p className="flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-slate-500">
                    {formatBytes(f.size)}
                    <span className="inline-flex items-center gap-1 text-emerald-700"><CheckCircle2 className="h-3 w-3" aria-hidden />Ready for VitroCore Schedule Parser</span>
                  </p>
                </div>
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-canvas hover:text-ink">
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- confirmation

function Confirmation({ receipt, name, onReset }: { receipt: LeadReceipt; name: string; onReset: () => void }) {
  const msg = `Hello Technova Facades LLP, I just submitted RFQ ${receipt.reference} (${name.trim()}). Sharing a copy here for priority handling.`;
  return (
    <div className="mt-10 grid animate-rise overflow-hidden rounded-lg border border-line lg:grid-cols-[1.3fr_1fr]" role="status" aria-live="polite">
      <div className="p-6 sm:p-8">
        {receipt.delivered ? <CheckCircle2 className="h-9 w-9 text-emerald-600" aria-hidden /> : <AlertTriangle className="h-9 w-9 text-safety" aria-hidden />}
        <h3 className="mt-4 text-[24px] font-extrabold text-ink">
          {receipt.delivered ? "RFQ received. Your project draft is being prepared." : "Almost there. Send us a copy on WhatsApp."}
        </h3>
        <p className="mt-2 text-[15px] text-slate-600">
          {receipt.delivered
            ? "Our estimators are reviewing your schedule. You'll get an itemised BoQ quotation on WhatsApp."
            : "Our online intake couldn't be reached just now, so this request hasn't reached our team yet. Tap below to send it on WhatsApp and quote your reference."}
        </p>
        <dl className="mt-6 grid grid-cols-2 divide-x divide-line rounded-md border border-line">
          <div className="p-4"><dt className="text-[12px] text-slate-500">Reference ID</dt><dd className="mt-1 font-mono text-[17px] font-semibold text-ink">{receipt.reference}</dd></div>
          <div className="p-4"><dt className="flex items-center gap-1 text-[12px] text-slate-500"><Clock className="h-3.5 w-3.5" aria-hidden />Expected turnaround</dt><dd className="mt-1 text-[15px] font-semibold text-ink">{receipt.turnaround}</dd></div>
        </dl>
      </div>
      <div className="flex flex-col justify-center gap-3 border-t border-line bg-canvas p-6 sm:p-8 lg:border-l lg:border-t-0">
        <a href={whatsappLink(msg)} target="_blank" rel="noopener noreferrer" className={cn("btn h-12 text-white", receipt.delivered ? "bg-[#128C4B] hover:bg-[#0e6e3b]" : "bg-safety hover:bg-safety-dark")}>
          <MessageCircle className="h-5 w-5" aria-hidden /> Send Urgent Copy via WhatsApp
        </a>
        <button type="button" onClick={onReset} className="btn-outline">Submit another RFQ</button>
      </div>
    </div>
  );
}
