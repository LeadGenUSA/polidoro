# Navien Care Membership page

## What visitors will see
A new page at /navien-care-membership, styled like the other specialty pages (navy "blue header" banner, orange accents).

1. Header banner: "Big City Navien Care Membership — Protect Your Investment. Save $50 When You Join!"
2. Pricing card: Regular annual $325 shown crossed out, $275 introductory first-year price, "Save $50" badge.
3. "Membership Includes" list with icons:
   - One annual professional Navien descaling, where applicable
   - Comprehensive Navien system diagnostic inspection
   - Preventive maintenance and applicable filter cleaning
   - Priority service scheduling
   - Exclusive member discounts on eligible repairs and additional services (pricing quoted with estimates; no fixed repair price list)
   - Annual maintenance reminders
4. Call to action: "Become a member today" with a tap-to-call (631) 361-9500 button and a "Request Info" button linking to the contact page.
5. Fine print: service varies by Navien model and condition; repairs and replacement parts are additional; introductory price applies to the first year; renewal terms disclosed at enrollment.
6. A Navien unit image (generated illustration, labeled as illustrative).

## Links to the new page
- Promo block on the Heating Services page.
- Footer link and sitemap entry.

## Wording rules kept
- Business name shown as "Big City Plumbing and Heating" (no "&"), per your saved branding rule.
- No "24/7" or "Emergency Service" wording.

## Technical details
- New `src/pages/NavienCareMembership.tsx`, route in `src/App.tsx`, SEOHead with title/description and Service + Offer structured data ($275, priceValidUntil omitted).
- Add URL to sitemap page and public sitemap.xml.
- Pricing values kept in one constant so they're easy to update later.
- Save membership prices ($325 regular, $275 intro, $50 savings) to project memory.
