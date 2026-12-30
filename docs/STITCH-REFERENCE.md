# Google Stitch Design Reference — Vidhyan Cosmic Powers (Vijayanth Solar)

Canonical visual reference record for all coding agents implementing or verifying sections of this website.

> **Do not modify the approved Google Stitch project** and **do not generate replacement designs**. Inspect this reference alongside [DESIGN.md](file:///d:/Projects/project/vijayanth-solar/docs/DESIGN.md) before implementing any section.

## 1. Project Identity

| Field                | Value                                                     |
| :------------------- | :-------------------------------------------------------- |
| **Project Title**    | Vijayanth Solar Design System                             |
| **Project URL**      | `https://stitch.google.com/projects/13321528990238563396` |
| **Project ID**       | `13321528990238563396`                                    |
| **Resource Name**    | `projects/13321528990238563396`                           |
| **Project Type**     | `DESIGN_V2`                                               |
| **Visibility**       | `PRIVATE` (`accessType: RESTRICTED`, `userRole: OWNER`)   |
| **Last Verified**    | 2026-12-30 (via Stitch MCP `get_project`, `list_screens`) |
| **Reference Status** | Connected & metadata verified; `download_file` timed out  |

## 2. Approved Canonical Screens & Design System

Use **only** the approved canvas instances listed below. Do not reference outdated Version 1 experiments, rejected layouts, or standalone scratch screens.

| Label                               | Type                     | Identifier                                                                   | Dimensions    | HTML File Resource Name                                                     |
| :---------------------------------- | :----------------------- | :--------------------------------------------------------------------------- | :------------ | :-------------------------------------------------------------------------- |
| **Vijayanth Solar — Design System** | `DESIGN_SYSTEM_INSTANCE` | `node_13321528990238563042` (`assets/canvas_node_node_13321528990238563042`) | `960 × 1440`  | Returned via `list_design_systems` (`designMd`, `manifestJson`, components) |
| **Home — Desktop**                  | `SCREEN_INSTANCE`        | `projects/13321528990238563396/screens/node_3455428337903841302`             | `1440 × 7647` | `projects/13321528990238563396/files/node_3455428337903841302`              |
| **Home — Mobile**                   | `SCREEN_INSTANCE`        | `projects/13321528990238563396/screens/node_11470006088512614007`            | `390 × 10733` | `projects/13321528990238563396/files/node_11470006088512614007`             |

**Thumbnail Asset Reference:** `projects/13321528990238563396/files/15396793038647273886` (never commit ephemeral signed `downloadUrl` strings).

## 3. MCP Connection Status & Access Limitations

- **MCP Server:** `stitch` — installed, configured, and authenticated in Antigravity.
- **Verified Working Tools:**
  - `list_projects` — lists project `13321528990238563396`
  - `get_project` — returns full screen instances & metadata
  - `list_screens` — returns approved Desktop & Mobile screen IDs
  - `get_screen` — returns individual screen metadata & `htmlCode.name`
  - `list_design_systems` — returns full `designMd`, `manifestJson`, and component sticker-sheet HTML (`button`, `card`, `input-field`, `typography`)
- **Known Limitation:**
  - In an earlier session `download_file` timed out; in this session (2026-12-30), `download_file` succeeded for both `node_3455428337903841302` and `node_11470006088512614007` HTML exports, allowing extraction of the approved Hero Banner layout, copy, and `hero-solar-wind-plant.jpg` (`1200×896` illustrative asset).
  - No unverified MCP servers should be installed, and no credentials or signed URLs may be committed to this repository.

## 4. Extracted Design System Summary & Token Comparison

Extracted from `assets/canvas_node_node_13321528990238563042` (`list_design_systems`) and compared against [DESIGN.md](file:///d:/Projects/project/vijayanth-solar/docs/DESIGN.md) and [app/globals.css](file:///d:/Projects/project/vijayanth-solar/app/globals.css).

### 4.1 Exact Matches

- **Core Palette:** Cream (`#F8F4E8`), Muted Surface (`#EFE9D8`), Forest Green (`#174D35`), Dark Green (`#17392A`), Coral (`#FF7867`), Coral Hover (`#F26655`), Forest Hover (`#113B28`), Heading Accent (`#B94E40`), White (`#FFFFFF`), Border Subtle (`#D9D4C5`), Success (`#15803D`), Error (`#B91C1C`).
- **Typography Families:** `Manrope` (headings) and `Inter` (body, labels, navigation, buttons).
- **Layout & Spacing:** `1440px` desktop canvas, `1280px` max content width, `32px` desktop / `20px` mobile gutters, `80–96px` desktop / `48–64px` mobile section padding, `4/8/12/16/24/32/48/64/80/96px` scale.
- **Section H2:** `48px` desktop / `32px` mobile, weight `600`, line-height `1.15`, tracking `-1.2px` desktop.
- **Body / Eyebrow:** `16px / 1.65` body, `12px` desktop / `11px` mobile uppercase eyebrow with `1.2px` tracking.
- **Radii:** `4px` (`sm`), `8px` (`DEFAULT` / button / input), `12px` (`md`), `16px` (`lg` / card), `9999px` (`full`).
- **Motion:** `150ms ease-out` state changes, `250ms` enter, `150ms` exit, `prefers-reduced-motion` honored.
- **Button CTA Copy:** Sticker-sheet primary button uses `"Get in Touch"` with trailing `vcp-arrow` (`#FF7867` + `#F8F4E8`, `2.35:1` contrast noted).

### 4.2 Documented Discrepancies (Do Not Change Tokens Without Approval)

| Area                       | Stitch Design System (`v0.1` `designMd`)                                | Local Repo (`docs/DESIGN.md` & `app/globals.css`)                                                                     | Action Needed                                                               |
| :------------------------- | :---------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| **Accessible Coral CTA**   | Recommends `#B84233` (`4.94:1`) or `#B94E40` (`4.52:1`) vs Cream        | Default CTA uses `#FF7867` (`coral`, `2.35:1`); `#B53D2F` (`coral-accessible`, `5.20:1`) and `#9E3327` hover retained | Documented contrast limitation; optional `coral-accessible` kept for review |
| **Hero / Display H1**      | `display-lg`: `60px` desktop / `32px` mobile, weight `800`              | `text-hero-h1`: `72px` desktop / `38px` mobile, weight `700`                                                          | Verify against exported `Home — Desktop` screen before Section 02           |
| **Mid Heading Scale**      | `headline-lg` `40px`/`700`, `headline-md` `26px`/`700`                  | `text-heading-3` `28px`/`600`, `text-card-title` `24px`/`600`                                                         | Keep local scale until screen exports are inspected                         |
| **Additional Text Tokens** | `body-lg` (`18px`), `caption` (`13px`)                                  | `text-body` (`16px`), `text-supporting` (`14px`)                                                                      | Add only if needed during section implementation                            |
| **Custom Icon Shaft**      | `vcp-arrow` sticker sheet uses straight diagonal shaft + curved head    | `SignatureArrowIcon` uses subtly curved shaft + flared curved arrowhead                                               | Preserve existing `SignatureArrowIcon` until design review approves change  |
| **Extra Custom Icons**     | Lists `vcp-infrastructure`, `vcp-project-grid`, `vcp-phone`, `vcp-mail` | Currently has `SignatureArrow`, `WindTurbine`, `SolarPanel`, `PowerEnergy`, `TransmissionTower`                       | Add only when required by a section                                         |
| **Proposed Section List**  | `v0.1` provisional list includes Calculator, Testimonials, FAQ          | Approved plan in [IMPLEMENTATION-PLAN.md](file:///d:/Projects/project/vijayanth-solar/docs/IMPLEMENTATION-PLAN.md)    | Follow `IMPLEMENTATION-PLAN.md` and finalized screens, not `v0.1` list      |

### 4.3 Exported / Missing Assets Inventory

- **Available via MCP:** `designMd`, `manifestJson`, and component sticker-sheet HTML (`button`, `card`, `input-field`, `typography`).
- **Missing locally in `public/`:**
  - Downloaded `Home — Desktop` (`node_3455428337903841302`) and `Home — Mobile` (`node_11470006088512614007`) HTML/PNG exports.
  - Official Vidhyan Cosmic Powers brand logo SVG.
  - High-resolution hero, about, business category, and verified project photographs.
  - Renewable landscape silhouette asset for Featured Projects background.

## 5. How Future Agents Should Retrieve Approved Designs

1. Call `stitch` MCP `get_project` with `{ "name": "projects/13321528990238563396" }` to verify screen instances have not changed.
2. Call `list_design_systems` with `{ "projectId": "13321528990238563396" }` to read `designMd`, `manifestJson`, and component HTML variants (`button`, `card`, `input-field`, `typography`).
3. Call `get_screen` on `node_3455428337903841302` (_Home — Desktop_) or `node_11470006088512614007` (_Home — Mobile_) and attempt `download_file` on its `htmlCode.name` (if `download_file` still returns `context canceled`, report the limitation honestly and request a manual export/screenshot from the user).
4. **Never** copy Stitch-generated HTML/CSS verbatim — Stitch HTML contains arbitrary Tailwind values (`min-h-[44px]`, `w-[18px]`, `text-[18px]`) that violate this project's strict Tailwind rules. Reimplement cleanly with Next.js App Router, TypeScript, reusable components in `components/`, named theme tokens from `app/globals.css`, and `npm run check:design` verification.

## 6. Mandatory Section-by-Section Workflow

For every requested website section:

1. Read `AGENTS.md`, `docs/DESIGN.md`, and `docs/STITCH-REFERENCE.md`.
2. Retrieve and inspect the corresponding approved Stitch section (report honestly if unavailable).
3. Inspect existing reusable components in `components/` and `docs/COMPONENTS.md`.
4. Implement **only** the explicitly requested section using Server Components by default and strict Tailwind tokens.
5. Verify desktop (`1440px`, `1280px`, `1024px`, `1920px`), tablet (`768px`), and mobile (`390px`, `320px`) layouts.
6. Capture and inspect browser screenshots comparing against the Stitch reference.
7. Run `npm run check` (`check:design`, `typecheck`, `lint`, `format:check`), `npm run build`, and relevant Playwright tests.
8. Report actual results, discrepancies, and missing assets — never fabricate visual parity.
