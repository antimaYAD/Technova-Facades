/** Grounded corporate data — single source of truth for every section. */
export const COMPANY = {
  name: "Technova Facades LLP",
  short: "TECHNOVA FACADES",
  llpin: "ADC-2747",
  partners: ["Dimple Deven Mody", "Ansh Deven Mody"],
  addressLines: ["611 Suryahouse, CTS No. 464A", "Rajawadi Rd, Vidyavihar East", "Mumbai, Maharashtra 400077"],
  mission:
    "Wholesale supply of architectural glass, structural glazing systems and facade cladding — backed by precision engineering optimisation from our Mumbai desk.",
} as const;

export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "611 Suryahouse, Rajawadi Rd, Vidyavihar East, Mumbai 400077",
)}`;

/** A bare domain like "vitrostack.netlify.app/login" would be read as a path on this site, so add https://. */
function absolutise(url: string) {
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(url) ? `https://${url}` : url;
}
export const PORTAL_URL = absolutise((import.meta.env.VITE_PORTAL_URL || "/login").trim());
export const API_BASE = (import.meta.env.VITE_API_BASE || "/api/v1").replace(/\/$/, "");
export const SPEC_SOURCE = import.meta.env.VITE_SPEC_SOURCE === "remote" ? "remote" : "local";

const WA_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
export const WHATSAPP_GREETING =
  "Hello Technova Facades LLP, I would like to inquire about wholesale glazing/facade supply.";

/** True once VITE_WHATSAPP_NUMBER holds a full international number (country code + number, 11–15 digits). */
export const WHATSAPP_CONFIGURED = /^\d{11,15}$/.test(WA_NUMBER);
if (!WHATSAPP_CONFIGURED && import.meta.env.DEV) {
  console.warn("VITE_WHATSAPP_NUMBER is not set (e.g. 919876543210). WhatsApp buttons open a share sheet instead of the Mumbai desk chat.");
}

/**
 * Chat link to the Mumbai desk with the message filled in. Without a configured number it falls back to
 * WhatsApp's share sheet (the visitor picks a contact), which works on phone and desktop alike.
 */
export function whatsappLink(text: string = WHATSAPP_GREETING) {
  const t = encodeURIComponent(text);
  return WHATSAPP_CONFIGURED ? `https://wa.me/${WA_NUMBER}?text=${t}` : `https://api.whatsapp.com/send?text=${t}`;
}

/** Put the real PDFs in /public/spec-sheets/ and set their paths here. null = not published yet. */
export const SPEC_SHEETS: Record<string, string | null> = {
  "structural-glazing": null,
  "safety-glass": null,
  "fenestration-cladding": null,
  "silicones-hardware": null,
};

/** Legal pages. null = not published yet (the link offers the document on request). */
export const LEGAL_LINKS: { privacy: string | null; terms: string | null } = { privacy: null, terms: null };

/** The VitroStack CAD Elevation Designer lives next to /login in the portal app. */
export const DESIGNER_URL = PORTAL_URL.replace(/\/login\/?$/, "") + "/designer";
