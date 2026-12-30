---
trigger: always_on
description: Standards for building reusable, typed, single-responsibility UI components.
---

# Component Development

- Reuse existing primitives in `components/layout/`, `components/ui/`, `components/icons/`, and `components/patterns/` before creating new ones.
- Keep components single-responsibility with typed TypeScript props (no `any`).
- Use `class-variance-authority` (`cva`) for multi-variant primitives.
- Prefer native HTML elements over heavy abstractions. Never nest `<button>` inside `<a>` or `<a>` inside `<button>`.
- For navigation links styled like buttons, use `<Button asChild><Link href="...">...</Link></Button>` with a meaningful, purpose-matched icon.
- **Permanent Button Icon Standard:** Every actionable button must include a purpose-matched icon (`18–20px`, `8–12px` gap, `currentColor`). Never repeat the same arrow icon on every button. Use approved custom renewable energy icons (`SignatureArrowIcon` only for directional actions; `SolarPanelIcon`, `WindTurbineIcon`, `PowerEnergyIcon`, `TransmissionTowerIcon` for energy actions; `WhatsAppIcon` for WhatsApp; `lucide-react` for utilities). No emojis or mixed styles. Loading states replace action icons with a spinner; icon-only buttons require `aria-label`. Standard nav text links and decorative elements are exempt.
- Do not create generic shadcn/ui clones or oversized catch-all components.
- Update `docs/COMPONENTS.md` whenever adding or modifying shared components.
