# Technova Facades LLP — landing page (phase 1)

Public B2B landing page and VitroStack portal gateway. React 18 + Vite + TypeScript + Tailwind + Lucide.

```
npm install
npm run dev      # http://localhost:5174 (proxies /api to the VitroStack backend on :8000)
npm run build
```

## Configuration (`.env`, see `.env.example`)
| Variable | Purpose |
|---|---|
| `VITE_PORTAL_URL` | "Partner / Architect Login" target (VitroStack `/login`). `/designer` is derived from it. |
| `VITE_API_BASE` | VitroStack API base, default `/api/v1`. |
| `VITE_WHATSAPP_NUMBER` | WhatsApp Business number, digits only (e.g. `9198XXXXXXXX`). |
| `VITE_SPEC_SOURCE` | `local` (default) or `remote` to confirm pressure via `POST /public/quick-spec`. |

## Where things live
- `src/config/company.ts` — legal name, LLPIN, partners, address, spec-sheet PDFs, legal links.
- `src/lib/wind.ts` — IS 875 (Part 3) wind pressure + glass plate check, ported from `vitrostack/backend/app/engines/{wind,glass}.py`.
- `src/lib/quickSpec.ts` — specifier inputs/results and the `/public/quick-spec` client.
- `src/lib/leads.ts` — RFQ validation and the multipart `POST /public/leads` client.
- `src/state/rfq.tsx` — RFQ form state shared so the hero and specifier can hand data into it.

## Backend endpoints (VitroStack, `backend/app/api/public.py`)
- `POST /api/v1/public/leads` (multipart, no sign-in): `full_name, company, role, phone, city, notes, source,
  spec_height_m?, spec_zone?, spec_glass?, website (honeypot), files[]` (max 5 files of 10 MB) →
  `201 { reference, turnaround, project_draft }`. Validation errors come back as `422 { detail: { message, fields } }`;
  more than 5 requests in 10 min from one IP gets `429`. When a CSV/XLSX schedule parses, a draft project
  `RFQ <reference> · <company>` is created in the leads company (`PUBLIC_LEADS_ORG`, default the demo company).
  If the API can't be reached at all, the page still shows a reference and asks the visitor to send it on WhatsApp.
- `POST /api/v1/public/quick-spec` (JSON, no sign-in): `{ city, floor, width_mm, height_mm, zone }` → wind pressure and
  minimum safe toughened/laminated glass. Used when `VITE_SPEC_SOURCE=remote`.
- Staff (signed in): `GET /api/v1/leads?status=`, `PATCH /api/v1/leads/{id}` `{ status: new|contacted|quoted|won|lost }`.

When the landing page is hosted on a different domain from the API, add that domain to the backend's `CORS_ORIGINS`.
