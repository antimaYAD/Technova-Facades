/**
 * IS 875 (Part 3): 2015 design wind pressure + four-edge-supported glass plate check.
 * A TypeScript port of VitroStack's backend engines (backend/app/engines/wind.py, glass.py)
 * so the public specifier gives the same answer the estimating team will get.
 *
 * Screening-level only — final design needs facade engineer sign-off (IS 16231 / IS 875).
 */

export interface City { id: string; label: string; vb: number }

/** Basic wind speed Vb (m/s), IS 875-3 Annex A. */
export const CITIES: City[] = [
  { id: "mumbai", label: "Mumbai", vb: 44 },
  { id: "thane", label: "Thane / Navi Mumbai", vb: 44 },
  { id: "pune", label: "Pune", vb: 39 },
  { id: "bengaluru", label: "Bengaluru", vb: 33 },
  { id: "delhi", label: "Delhi NCR", vb: 47 },
  { id: "ahmedabad", label: "Ahmedabad", vb: 39 },
  { id: "hyderabad", label: "Hyderabad", vb: 44 },
  { id: "chennai", label: "Chennai", vb: 50 },
  { id: "kolkata", label: "Kolkata", vb: 50 },
  { id: "surat", label: "Surat", vb: 44 },
];

export type Zone = "typical" | "corner";
export const ZONES: Record<Zone, { cpNet: number; label: string }> = {
  typical: { cpNet: 1.2, label: "Typical zone (Cpe −1.0, Cpi ±0.2)" },
  corner: { cpNet: 1.7, label: "Corner / edge zone (local Cpe −1.5, Cpi ±0.2)" },
};

export const FLOOR_TO_FLOOR_M = 3.3;
/** Terrain category 3 (suburban / dense low-rise urban), the backend default. */
const K2_HEIGHTS = [10, 15, 20, 30, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
const K2_CAT3 = [0.91, 0.97, 1.01, 1.06, 1.12, 1.2, 1.24, 1.27, 1.29, 1.31, 1.32, 1.34, 1.35, 1.37];

function interp(x: number, xs: number[], ys: number[]) {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (x <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
  }
  return ys[ys.length - 1];
}

export function k2Factor(heightM: number) {
  return interp(Math.max(heightM, 10), K2_HEIGHTS, K2_CAT3);
}

export interface WindResult { vb: number; k2: number; vz: number; pz: number; pd: number; cpNet: number; pressureKpa: number }

export function designPressure(vb: number, heightM: number, zone: Zone): WindResult {
  const k2 = k2Factor(heightM);
  const vz = vb * k2; // k1 = k3 = k4 = 1.0
  const pz = (0.6 * vz * vz) / 1000; // kPa
  const pd = Math.max(0.9 * pz, 0.7 * pz); // Kd 0.9, Ka = Kc = 1.0
  const cpNet = ZONES[zone].cpNet;
  return { vb, k2, vz, pz, pd, cpNet, pressureKpa: pd * cpNet };
}

// ---------------------------------------------------------------- glass

const E_GLASS = 70_000; // MPa
const MIN_T: Record<number, number> = { 4: 3.78, 5: 4.57, 6: 5.56, 8: 7.42, 10: 9.02, 12: 11.91, 15: 14.29, 19: 18.26 };
const ALLOW_STRESS = { annealed: 17, heat_strengthened: 35, toughened: 50 } as const;
const RATIOS = [1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 3.0, 4.0, 5.0, 1e9];
const BETA = [0.2874, 0.3762, 0.453, 0.5172, 0.5688, 0.6102, 0.7134, 0.741, 0.7476, 0.75];
const ALPHA = [0.0444, 0.0616, 0.077, 0.0906, 0.1017, 0.111, 0.1335, 0.14, 0.1417, 0.1421];

export interface GlassSpec {
  key: string;
  label: string;
  short: string;
  family: "toughened" | "laminated" | "dgu";
  treatment: keyof typeof ALLOW_STRESS;
  plies: number[];
  /** Share of the wind load the governing pane carries (DGU load sharing). */
  loadShare: number;
  /** Indicative processed-glass supply rate, INR per m² (ex-GST). */
  ratePerSqm: number;
}

const tMin = (p: number) => MIN_T[p] ?? p * 0.95;

function tStress(s: GlassSpec) {
  const ts = s.plies.map(tMin);
  if (s.family !== "laminated" || ts.length === 1) return ts[0];
  const tMax = Math.max(...ts);
  return Math.sqrt(ts.reduce((a, t) => a + t ** 3, 0) / tMax);
}
function tDeflection(s: GlassSpec) {
  const ts = s.plies.map(tMin);
  if (s.family !== "laminated") return ts[0];
  return Math.cbrt(ts.reduce((a, t) => a + t ** 3, 0));
}

export interface PlateCheck {
  stressMpa: number; allowStressMpa: number;
  deflectionMm: number; allowDeflectionMm: number;
  utilisation: number; governing: "stress" | "deflection"; pass: boolean;
}

export function checkPlate(spec: GlassSpec, widthMm: number, heightMm: number, pressureKpa: number): PlateCheck {
  const a = Math.max(widthMm, heightMm), b = Math.min(widthMm, heightMm);
  const ratio = a / b;
  const q = (pressureKpa * spec.loadShare) / 1000; // N/mm²
  const stress = (interp(ratio, RATIOS, BETA) * q * b ** 2) / tStress(spec) ** 2;
  const defl = (interp(ratio, RATIOS, ALPHA) * q * b ** 4) / (E_GLASS * tDeflection(spec) ** 3);
  const allowStress = ALLOW_STRESS[spec.treatment];
  const allowDefl = Math.min(b / 60, 25);
  const su = stress / allowStress, du = defl / allowDefl;
  return {
    stressMpa: stress, allowStressMpa: allowStress, deflectionMm: defl, allowDeflectionMm: allowDefl,
    utilisation: Math.max(su, du), governing: su >= du ? "stress" : "deflection", pass: su <= 1 && du <= 1,
  };
}

const T = (t: number, rate: number): GlassSpec => ({
  key: `${t}mm_toughened`, label: `${t} mm Toughened`, short: `${t}mm Toughened`,
  family: "toughened", treatment: "toughened", plies: [t], loadShare: 1, ratePerSqm: rate,
});
const L = (p: number, rate: number): GlassSpec => {
  const n = (p * 2 + 1.52).toFixed(2);
  return {
    key: `${n}mm_laminated`, label: `${n} mm Laminated (${p}+${p} HS, 1.52 PVB/SGP)`, short: `${n}mm Laminated`,
    family: "laminated", treatment: "heat_strengthened", plies: [p, p], loadShare: 1, ratePerSqm: rate,
  };
};
/** Symmetric DGU (pane + 12 mm air/argon + pane): equal panes share the load ~50/50 by stiffness. */
const D = (p: number, rate: number): GlassSpec => ({
  key: `${p * 2 + 12}mm_dgu`, label: `${p * 2 + 12} mm DGU (${p}T + 12A + ${p}T)`, short: `${p * 2 + 12}mm DGU`,
  family: "dgu", treatment: "toughened", plies: [p], loadShare: 0.5, ratePerSqm: rate,
});

export const TOUGHENED = [T(6, 1100), T(8, 1400), T(10, 1800), T(12, 2300), T(15, 3400), T(19, 4600)];
export const LAMINATED = [L(5, 2600), L(6, 3200), L(8, 4200), L(10, 5400)];
export const DGU = [D(6, 3400), D(8, 4100), D(10, 5000), D(12, 6100)];

export interface Recommendation { spec: GlassSpec; check: PlateCheck }

/** Cheapest spec in the pool (ascending cost order) that passes stress and deflection. */
export function recommend(pool: GlassSpec[], widthMm: number, heightMm: number, pressureKpa: number): Recommendation | null {
  for (const spec of pool) {
    const check = checkPlate(spec, widthMm, heightMm, pressureKpa);
    if (check.pass) return { spec, check };
  }
  return null;
}
