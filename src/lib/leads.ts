import { API_BASE } from "../config/company";

export type Role = "architect" | "builder" | "contractor" | "buyer";
export const ROLES: { value: Role; label: string }[] = [
  { value: "architect", label: "Architect" },
  { value: "builder", label: "Builder / Developer" },
  { value: "contractor", label: "Facade Contractor" },
  { value: "buyer", label: "Direct Buyer" },
];

export interface LeadFields {
  fullName: string;
  firm: string;
  role: Role | "";
  phone: string; // 10-digit Indian mobile, without +91
  city: string;
  notes: string;
}

/** Values carried over from the Quick Specifier; the backend uses them for the draft project. */
export interface LeadSpec { heightM: number; zone: "typical" | "corner"; glassSpec?: string }

/** The server rejected the request (validation, rate limit, file too big): show it, don't fall back. */
export class LeadRejected extends Error {
  fields: Partial<Record<keyof LeadFields, string>>;
  constructor(message: string, fields: Partial<Record<keyof LeadFields, string>> = {}) {
    super(message);
    this.fields = fields;
  }
}

const SERVER_FIELD: Record<string, keyof LeadFields> = { full_name: "fullName", company: "firm", role: "role", phone: "phone", city: "city", notes: "notes" };

export interface LeadReceipt {
  reference: string;
  /** false = the VitroStack intake endpoint did not accept it; the UI pushes the WhatsApp fallback. */
  delivered: boolean;
  turnaround: string;
}

export const ACCEPTED_EXT = [".xlsx", ".xls", ".csv", ".pdf"];
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // matches the backend upload limit
export const MAX_FILES = 5;

export function fileProblem(f: File): string | null {
  const ext = f.name.slice(f.name.lastIndexOf(".")).toLowerCase();
  if (!ACCEPTED_EXT.includes(ext)) return `${f.name}: only .xlsx, .xls, .csv or .pdf`;
  if (f.size > MAX_FILE_BYTES) return `${f.name}: larger than 10 MB`;
  return null;
}

export function validateField(name: keyof LeadFields, v: string): string | null {
  const s = v.trim();
  switch (name) {
    case "fullName": return s.length < 2 ? "Enter your full name" : null;
    case "firm": return s.length < 2 ? "Enter your company or firm" : null;
    case "role": return s ? null : "Choose your role";
    case "phone": return /^[6-9]\d{9}$/.test(s.replace(/\D/g, "")) ? null : "Enter a 10-digit mobile number";
    case "city": return s.length < 2 ? "Enter the project city" : null;
    default: return null;
  }
}

export const REQUIRED: (keyof LeadFields)[] = ["fullName", "firm", "role", "phone", "city"];

function localReference() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TNF-${ymd}-${rand}`;
}

/**
 * POST /api/v1/public/leads (multipart): lead fields + window schedule files.
 * Response: { reference, turnaround, project_draft }.
 * Network failure or a missing endpoint gives an undelivered receipt (the UI pushes WhatsApp);
 * a 4xx rejection throws LeadRejected so the form can show what to fix.
 */
export async function submitLead(fields: LeadFields, files: File[], spec: LeadSpec | null): Promise<LeadReceipt> {
  const fd = new FormData();
  fd.append("full_name", fields.fullName.trim());
  fd.append("company", fields.firm.trim());
  fd.append("role", fields.role);
  fd.append("phone", `+91${fields.phone.replace(/\D/g, "")}`);
  fd.append("city", fields.city.trim());
  fd.append("notes", fields.notes.trim());
  fd.append("source", "technova-landing");
  if (spec) {
    fd.append("spec_height_m", String(spec.heightM));
    fd.append("spec_zone", spec.zone);
    if (spec.glassSpec) fd.append("spec_glass", spec.glassSpec);
  }
  fd.append("website", ""); // honeypot, always empty for real visitors
  files.forEach((f) => fd.append("files", f));

  const fallback: LeadReceipt = { reference: localReference(), delivered: false, turnaround: "within 1 business day" };
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/public/leads`, { method: "POST", body: fd });
  } catch {
    return fallback;
  }
  const isJson = (res.headers.get("content-type") ?? "").includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : null;
  if (res.ok && data && typeof data.reference === "string") {
    return { reference: data.reference, delivered: true, turnaround: typeof data.turnaround === "string" ? data.turnaround : "within 4 business hours" };
  }
  if (data && [413, 422, 429].includes(res.status)) {
    const d = data.detail;
    if (d && typeof d === "object" && !Array.isArray(d) && d.fields) {
      const mapped: Partial<Record<keyof LeadFields, string>> = {};
      for (const [k, v] of Object.entries(d.fields as Record<string, string>)) if (SERVER_FIELD[k]) mapped[SERVER_FIELD[k]] = v;
      throw new LeadRejected(d.message ?? "Please check the highlighted fields", mapped);
    }
    throw new LeadRejected(typeof d === "string" ? d : "Please check your details and try again.");
  }
  return fallback; // 404 (endpoint not deployed), 5xx, or a static host answering with HTML
}
