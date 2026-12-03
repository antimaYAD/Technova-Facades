import { API_BASE, SPEC_SOURCE } from "../config/company";
import { CITIES, DGU, FLOOR_TO_FLOOR_M, LAMINATED, TOUGHENED, ZONES, designPressure, recommend, type Recommendation, type Zone } from "./wind";

/** Inputs of the Quick Wind & Glass Specifier (body of POST /api/v1/public/quick-spec). */
export interface QuickSpecInput { cityId: string; floor: number; widthMm: number; heightMm: number; zone: Zone }

export interface QuickSpecResult {
  input: QuickSpecInput;
  cityLabel: string;
  vb: number;
  heightM: number;
  pressureKpa: number;
  zoneLabel: string;
  /** Minimum safe monolithic toughened glass: the headline answer. */
  primary: Recommendation | null;
  dgu: Recommendation | null;
  laminated: Recommendation | null;
  compliant: boolean;
}

export const PANEL_LIMITS = { min: 300, max: 4500 };
export const FLOOR_LIMITS = { min: 1, max: 50 };

export function panelError(v: number, name: string): string | null {
  if (!Number.isFinite(v) || v < PANEL_LIMITS.min || v > PANEL_LIMITS.max) return `${name}: ${PANEL_LIMITS.min}–${PANEL_LIMITS.max} mm`;
  return null;
}

/** Instant client-side calculation, mirroring the backend engine. */
export function computeQuickSpec(input: QuickSpecInput): QuickSpecResult {
  const city = CITIES.find((c) => c.id === input.cityId) ?? CITIES[0];
  const heightM = Math.max(1, input.floor) * FLOOR_TO_FLOOR_M;
  const { pressureKpa } = designPressure(city.vb, heightM, input.zone);
  const primary = recommend(TOUGHENED, input.widthMm, input.heightMm, pressureKpa);
  return {
    input, cityLabel: city.label, vb: city.vb, heightM, pressureKpa, zoneLabel: ZONES[input.zone].label,
    primary,
    dgu: recommend(DGU, input.widthMm, input.heightMm, pressureKpa),
    laminated: recommend(LAMINATED, input.widthMm, input.heightMm, pressureKpa),
    compliant: primary !== null,
  };
}

/**
 * Server-confirmed pressure when VITE_SPEC_SOURCE=remote. Falls back to the local engine
 * whenever the endpoint is missing or unreachable, so the widget never breaks.
 */
export async function fetchQuickSpec(input: QuickSpecInput, signal?: AbortSignal): Promise<QuickSpecResult> {
  const local = computeQuickSpec(input);
  if (SPEC_SOURCE !== "remote") return local;
  try {
    const res = await fetch(`${API_BASE}/public/quick-spec`, {
      method: "POST", signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city: input.cityId, floor: input.floor, width_mm: input.widthMm, height_mm: input.heightMm, zone: input.zone }),
    });
    if (!res.ok) return local;
    const data = await res.json();
    return typeof data?.design_pressure_kpa === "number" ? { ...local, pressureKpa: data.design_pressure_kpa } : local;
  } catch {
    return local;
  }
}

/** Text block carried into the RFQ notes when the user transfers a spec. */
export function specToNotes(r: QuickSpecResult) {
  const { input } = r;
  return [
    `[Quick Spec] ${r.cityLabel} (Vb ${r.vb} m/s) · Floor ${input.floor} ≈ ${r.heightM.toFixed(1)} m · ${input.zone === "corner" ? "Corner" : "Typical"} zone`,
    `Panel ${input.widthMm} × ${input.heightMm} mm · Design wind pressure ${r.pressureKpa.toFixed(2)} kPa`,
    r.primary ? `Min. safe glass: ${r.primary.spec.label}` : "Min. safe glass: exceeds single-pane range, needs engineering review",
    r.dgu ? `DGU option: ${r.dgu.spec.label}` : null,
  ].filter(Boolean).join("\n");
}
