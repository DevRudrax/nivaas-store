# Brand Identity: Nivaas

This file overrides any generic "Online Home Appliances" naming in `PRD.md`. Read it together with the PRD and follow it for every user-facing brand string.

## Brand

| | |
|---|---|
| Name | **Nivaas** |
| Meaning | "Dwelling" or "home" in Hindi and Sanskrit |
| Tagline | Appliances for better living. |
| Descriptor | Home Appliances (small text in the footer and meta only) |
| Assistant name | Nivaas Assistant |

## Implementation Rules

1. **Single source of truth.** Create `src/config/brand.js`:

   ```js
   export const brand = {
     name: "Nivaas",
     tagline: "Appliances for better living.",
     descriptor: "Home Appliances",
     supportEmail: "support@nivaas.example",
     phone: "+91 00000 00000",
   };
   ```

   Every place that shows the brand name, tagline or contact details must read from this file: navbar, footer, announcement bar, page titles, meta tags, auth pages, order confirmation copy, AI assistant greeting and README. No hardcoded brand strings elsewhere, so renaming later is a one-file change.

2. **Wordmark.** Build a text-only logo component at `components/common/Logo.jsx`.
   - "Nivaas" in Playfair Display, semibold, slight letter-spacing.
   - Color `var(--color-primary)` on light backgrounds and `var(--color-bone)` on the Midnight Blue footer and announcement bar.
   - A small Tobacco (`var(--color-accent)`) dot or short underline after the word is the only decorative element.
   - Two sizes: compact for the navbar, large for the footer and auth pages.

3. **Favicon.** A simple "N" monogram in Playfair Display, Bone letter on a Midnight Blue rounded square. Save as SVG in `public/logo/` and wire it in `index.html`.

4. **Titles and meta.**
   - Default `<title>`: `Nivaas | Appliances for better living`, with a matching meta description.
   - Page titles follow the pattern `{Page} | Nivaas`.

5. **Footer copyright.** `© {current year} Nivaas. All rights reserved.`

6. **AI assistant.** Named "Nivaas Assistant". Greeting:
   > Hi, I'm the Nivaas Assistant. Ask me about any appliance, compare models or find the right fit for your home.

7. **Repository naming.** The repository is `nivaas-store` (https://github.com/DevRudrax/nivaas-store). Use `nivaas-store` as the package name too. Only user-facing text uses the display name "Nivaas".

8. **No other changes.** Do not alter the design tokens, typography or any other part of the PRD.

9. **Record it.** Note this decision in `PROGRESS.md` under Decisions, then continue.

## Alternative Names (not selected)

| Name | Feel |
|---|---|
| Aurelle Home | Elegant, international, luxury-brand tone |
| Hearthwell | Warm and trustworthy, suits kitchen and family products |
| Kasa & Co. | Modern, compact, boutique-retailer tone |

To switch names, replace "Nivaas" and the "N" monogram throughout this file and in `src/config/brand.js`.

## Before Launch

Check that the domain, social handles and trademark for the chosen name are available.
