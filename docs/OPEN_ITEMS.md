# Owner inputs and open decisions

## Status of the visual identity proposal

Reviewed 10 October 2026. The supplied proposal labels itself a concept direction for review and says its colours, logo, campaign lines and images need Lopaworld approval before production use. Its recommendations are recorded here as proposals, not approved brand facts. Do not replace the implementation tokens or publish the copy below until the owner approves it.

The proposal recommends this shared palette:

| Role | Proposed name | Proposed value |
| --- | --- | --- |
| Main text and dark panels | Lopa Ink | `#171615` |
| Page background | Lopa Ivory | `#F5F1E9` |
| Small highlights | Tailor's Brass | `#A98252` |
| Borders and quiet panels | Soft Stone | `#D8D1C7` |

It proposes label accents for Lopa Next (`#6A2638`), Lopa Trybe (`#28564A`), Lopa Prime (`#27364A`), Lopa Men (`#A3543E`), Lopafashion (`#60405A`) and Lopaworld (`#A98252`). It does not give Lopa Bridal an accent. Contrast still needs testing against the final use cases before adoption.

The logo direction is a custom `LOPA` wordmark with `WORLD` beneath, a compact `L` monogram and related label lockups. No logo artwork is embedded in the proposal. It suggests the campaign platform “The Lopa Entrance,” with “Make your entrance,” “Dress like you mean to be remembered,” and the public phrase “Look Important. Be Important.” as candidate lines. These are not approved assets or copy.

The proposal's label positioning and category suggestions are research leads: Next for couture/elegance, Trybe for contemporary nativewear, Prime for bespoke suits, Men for casualwear and accessories, Fashion for women's fashion, and Bridal as a possible label. It also suggests Lagos city fashion-editorial imagery, label-specific campaign directions, and responsive campaign/product asset sets. Product-level assignments, image files, usage rights and final copy are not supplied.

## Scope reconciliation

The master build brief fixes seven destinations and explicitly includes Lopa Bridal as a normal label. The proposal calls the system six labels in several places and says Bridal scope needs confirmation. Keep the seven-label project scope unless the owner changes the master brief. Bridal still needs its visual treatment: proposed accent, logo lockup, campaign direction and approved copy. The proposal also uses `Lopafashion`, while the master brief names the destination `Lopa Fashion`; confirm the public spelling and display name.

## `TODO_CONFIRM:` owner inputs still needed

### Catalogue and label content

- `TODO_CONFIRM:` Final product categories, category-to-label mapping, and product/variant assignments. The proposal offers rough positioning, not a complete taxonomy or catalogue export.
- `TODO_CONFIRM:` Product titles, descriptions, prices, stock, sizes, colours and made-to-order rules from the authoritative catalogue.
- `TODO_CONFIRM:` Final parent and label descriptions, naming/capitalisation, campaign copy, and whether “Look Important. Be Important.” remains approved website copy.
- `TODO_CONFIRM:` Whether to use “The Lopa Entrance” and which campaign line, if any, to approve.

- `TODO_CONFIRM:` The demo catalogue (`apps/medusa/src/scripts/demo-catalogue.ts`, December 2026) uses placeholder prices, size runs, stock and made-to-order lead times. Replace with the authoritative catalogue, then run `seed:demo:remove`.
- `TODO_CONFIRM:` Usage rights for the demo product photos (`apps/storefront/public/media/catalogue/manifest.json`): taken from Lopaworld's public posts, including reel stills and photos of clients and credited photographers (ACEPHOTO.ART; the resort jumpsuit post names the client). Confirm before showing them publicly.

### Brand identity and media

- `TODO_CONFIRM:` Approve, revise or reject the proposed shared palette and each label accent; supply Bridal's treatment. Check contrast for final text and control uses.
- `TODO_CONFIRM:` Supply current official vector logos and brand guidelines; approve whether the proposed LOPA/WORLD wordmark family and L monogram should be developed alongside existing brand assets.
- `TODO_CONFIRM:` Supply campaign, label and product imagery/video with confirmed web, advertising and model usage rights. The proposal gives art direction but contains no embedded images or logo files.
- `TODO_CONFIRM:` Confirm typography and logo production rules if they differ from the Entrance web system (Archivo + Instrument Serif since Phase 2; Bodoni Moda and DM Sans are removed). The `LOPA`/`WORLD` header wordmark is set in Archivo text, not official logo artwork.

### Delivery and customer policies

- `TODO_CONFIRM:` Delivery zones, fees/rate calculation, order cut-offs, dispatch estimates separate from transit time, same-day Lagos eligibility, exclusions, international destinations, customs/duties and courier coverage. Public claims mentioned in the proposal are not an approved direct-store service table.
- `TODO_CONFIRM:` Medusa shipping-option IDs and rule table for every approved zone, the address fields used for matching, tax treatment, free-delivery thresholds (if any), and any cutoff/dispatch estimates. Until entered, checkout must show no selectable delivery method and must not invent fees.
- `TODO_CONFIRM:` Courier/provider selection, API account and credentials, shipment creation timing, tracking URL/status contract, cancellation rules and operational owner. The current adapter is a non-integrated stub and must not claim a shipment exists.
- `TODO_CONFIRM:` Returns, exchanges and refunds: request window, item condition/packaging, return shipping cost, refund timing, exceptions for custom/personalised items and escalation contact. The proposal says the indexed FAQ is incomplete; marketplace terms are not Lopaworld policy. Obtain Nigerian legal review before publishing.
- `TODO_CONFIRM:` Size charts by garment and label, whether measurements are body or finished-garment measurements, centimetres/inches, fit notes and measuring instructions. A public Size Guide link is not the actual measurements.

### Payments and operations

- `TODO_CONFIRM:` Enabled payment channels, payment-account owner/legal entity, NGN/USD pricing decision, international-card eligibility, settlement account and fees, pay-on-delivery/pickup rules, and refund/dispute ownership. Paystack is only a provider to evaluate, not a confirmed account.
- `TODO_CONFIRM:` Paystack account onboarding and test/live credentials, approved channels, production callback and webhook URLs, webhook deployment reachability, and test-mode sign-off for success, failure, cancel, abandoned, duplicate, delayed and tampered events plus refunds. The provider is configuration-gated; do not enable it until these are confirmed.
- `TODO_CONFIRM:` Transactional email provider, sender domain, support mailbox and customer-service escalation process.
- Guest order lookup now requires the order number and checkout email. `TODO_CONFIRM:` Confirm the exact display format for order numbers; courier tracking still requires an approved provider and status contract.
- `TODO_CONFIRM:` Official legal business name, public phone, WhatsApp, email and address. The proposal reports conflicting WhatsApp candidates (`+234 805 990 9991` and `+234 805 990 9993`) and third-party directory details; none should be published without direct confirmation.
- `TODO_CONFIRM:` Previous URL inventory and approved redirect map. The proposal gives examples, not a complete export; reconcile from sitemap, product/collection exports, Search Console and active campaign links.
- `TODO_CONFIRM:` Privacy notice, terms, delivery/returns/care/legal copy, privacy contact and data-rights request process. Confirm who owns each request and obtain Nigerian legal review.
- `TODO_CONFIRM:` Analytics, Meta and Google account IDs, consent design and server-side conversion configuration.
- `TODO_CONFIRM:` Production host/region, managed database and Redis providers, backups/restore, RTO/RPO, monthly budget and service-level targets.

### Phase 5 customer engagement

- `TODO_CONFIRM:` Customer account activation policy (guest/account options), password recovery and account-support process. Account registration, sign-in, saved addresses and customer order history are not yet implemented.
- `TODO_CONFIRM:` Confirm the exact customer-facing order-number format and whether customers may see only payment/order/fulfilment status or additional support information. Courier tracking remains unavailable until the logistics provider and status contract are chosen.
- `TODO_CONFIRM:` Approve wishlist persistence and retention expectations. The current wishlist is local to one browser and does not sync across devices or accounts.
- `TODO_CONFIRM:` Newsletter and back-in-stock consent wording, suppression/unsubscribe handling, provider/API credentials, retention/deletion rules and delivery-once behavior. No customer data is collected and no notification is sent yet.
- `TODO_CONFIRM:` Official WhatsApp number and support hours/escalation workflow. No WhatsApp CTA is published while the two proposal candidates conflict.

### Phase 6 SEO, analytics and feeds

- `TODO_CONFIRM:` Production canonical origin (`NEXT_PUBLIC_SITE_URL`); canonical metadata and sitemap intentionally omit production URLs until this is set.
- `TODO_CONFIRM:` GA4 measurement ID, Meta Pixel ID and server-side Conversions API credentials, plus approved retention and event-data policy. The current consent choice gates GA only; Meta CAPI and advertising pixels are not active.
- `TODO_CONFIRM:` NDPA-reviewed consent/privacy wording, cookie or device-storage policy, privacy notice URL, retention and withdrawal/deletion process. The current banner is a technical opt-in control, not a legal compliance sign-off.
- `TODO_CONFIRM:` Google Merchant Center and Meta Catalog account setup; product condition, GTIN/MPN where applicable, feed validation and approved shipping/tax settings. Feed routes currently emit only fields available from Medusa and are not validated or submitted to either platform.
- `TODO_CONFIRM:` Previous site URL export and approved 301 mappings. `apps/storefront/redirects.json` is wired into Next.js but intentionally empty pending the old URL inventory.

### Phase 7 hardening and launch QA

- `TODO_CONFIRM:` Production CSP origins, nonce/reporting strategy, and security-header review against the final analytics, media and payment integrations. The current baseline uses inline script/style allowances for compatibility and is not a strict nonce CSP.
- `TODO_CONFIRM:` Shared rate limiting for public order lookup and other unauthenticated endpoints; select and configure the production Redis/service provider and abuse thresholds.
- `TODO_CONFIRM:` Staging host and representative data for mobile/desktop end-to-end, accessibility, performance and load testing. Local Playwright packages exist, but current package restore attempts fail because npm registry access is refused; the local Docker engine is unavailable.
- `TODO_CONFIRM:` Production-like database backup/restore drill, object-media recovery/versioning, and measured RPO/RTO after a provider is selected.
- `TODO_CONFIRM:` Dependency/secret scanning, error monitoring, uptime alerts and incident escalation in the chosen CI/hosting environment.
- `TODO_CONFIRM:` Complete the evidence-based manual checklist in `docs/PHASE-7-QA-CHECKLIST.md`; accessibility, Lighthouse thresholds, load targets and recovery are not signed off by source review alone.

### Phase 8 launch and aftercare

- `TODO_CONFIRM:` Select/provision production and staging hosting and region for the storefront/Payload plus separate Medusa server/worker; configure managed PostgreSQL, Redis, Cloudflare R2/CDN, TLS, secret storage and deployment/rollback.
- `TODO_CONFIRM:` Supply production and staging domain names, DNS owner/access, canonical origin (`NEXT_PUBLIC_SITE_URL`), DNS cutover window, current records and rollback target. No DNS cutover has been performed.
- `TODO_CONFIRM:` Configure production email, uptime/error monitoring, alert routing and incident contacts. No provider or dashboard is configured.
- `TODO_CONFIRM:` Complete staging acceptance, smoke checks, load/accessibility/performance checks and backup restore evidence before production deployment.
- `TODO_CONFIRM:` Approve a maximum amount and timing for a real low-value production order, payment verification, refund and reconciliation. No real charge or refund has been initiated.
- `TODO_CONFIRM:` Populate the first-30-day backlog in `docs/LAUNCH-PLAN.md` with live search terms, abandoned checkout, exits, support contacts, errors and Core Web Vitals after launch.

### Phase 2 (Entrance design): hidden modules and open items

The Entrance design (ADR-016) shipped with these modules **hidden** until their gate or phase is decided. None renders placeholder copy; each appears only in `/dev/ui` or behind a flag.

| Module (canvas) | Status | Needs |
|---|---|---|
| Label tones (`--label-tone/-photo/-fg` per label) | Canvas values in use, contrast-checked | `TODO_CONFIRM:` D2 approval of each tone, and Bridal's |
| Campaign lines ("Look important. / Be important.") and label one-liners ("Tradition, in motion.", …) | Render **only** from Payload (`campaignHero.headline`/`supportingCopy`, `campaigns.campaignLine`, `labels.introSummary`); otherwise the label name alone | `TODO_CONFIRM:` D2 copy approval |
| Instagram "Featured pieces" on home and label pages | **Removed** from production pages | `TODO_CONFIRM:` written usage rights for each image |
| Made-to-measure tabs, Fit Profile, "Book a fitting" | `MadeToMeasurePanel`, flag `NEXT_PUBLIC_FEATURE_MTM` (off) | Phase 3 |
| Aso-ebi "Dress the whole party" group orders | `GroupOrderSection`, flag `NEXT_PUBLIC_FEATURE_GROUP_ORDERS` (off) | Phase 4 |
| "Ask a tailor on WhatsApp", WhatsApp links | Not rendered; the PDP's Save button spans both columns | `TODO_CONFIRM:` D5 number and policy |
| Delivery estimator, "Ships in 48h", "Lagos same-day", cut-offs, fees | Not rendered | `TODO_CONFIRM:` D4 delivery table |
| Payment-channel line ("card, bank transfer or USSD") | Not rendered | `TODO_CONFIRM:` approved Paystack channels |
| NGN/USD/GBP switcher, "≈ $ · £ — duties at checkout" | Not rendered; NGN only | `TODO_CONFIRM:` D9 |
| Fit-match sentence | Never rendered | Phase 3.6 (data-backed version) |
| Newsletter sign-up | Hidden | D8 |
| Footer "Talk to us" contacts | Hidden (no confirmed contacts in Payload) | `TODO_CONFIRM:` published contact details |
| Returns accordion on the PDP | Shown only when a published Payload page `returns` exists | `TODO_CONFIRM:` returns policy (see above) |
| Label page Lookbook toggle | Hidden: no campaign can be `active` (ADR-014) | Owner decision on ADR-014 |

Also open from Phase 2:

- `TODO_CONFIRM:` Font licensing confirmation for production use. Archivo and Instrument Serif are SIL OFL 1.1 (licences in `packages/ui/fonts`), which permits self-hosting and subsetting; the owner should confirm no separate brand licence is required.
- **Launch-blocking defect (found 6 November 2026, not fixed in Phase 2):** the cart and checkout routes' same-origin check compares `Origin` with the URL Next reports (`http://localhost:<port>`), so behind the production proxy every cart and checkout write is likely rejected with 403. Evidence in `docs/evidence/phase-2.md`; queued as a separate fix.
- The order confirmation shows Medusa's order ID, but Track an order needs the numeric order number, which no customer-facing page shows yet.
- The payment-failure message says "Contact Lopaworld with your checkout email…" but no contact route is published until D5.

### Home body (Dec 2026): sections that wait for owner data

These sections ship hidden or partial and fill in on their own once the data exists. Nothing is invented meanwhile.

| Section | Shows when | Owner action |
| --- | --- | --- |
| Testimonials ("In their words") | At least one **published** testimonial in Payload → Testimonials, with "The customer agreed to be quoted" ticked (publishing is blocked without it) | `TODO_CONFIRM:` collect real customer words with consent; add name as the customer agreed, optional city, label, rating, photo (media with rights confirmed) |
| "Best sellers" tab | At least 4 products with real sales in the last 120 days (Medusa `/store/best-sellers`, ranked by units sold) | None; appears as orders come in |
| "Featured" tab | Medusa collection with handle `featured` holds 2+ products | Create the collection in Medusa admin and add pieces |
| "In the spotlight" | Always when the catalogue has a priced piece with a photo; uses the first piece of Medusa collection `spotlight` when it exists, otherwise the newest piece with 2+ photos | Optional: create `spotlight` and put the chosen piece first |
| "Made to order" tab | 2+ of the 12 newest pieces have `metadata.made_to_order = true` | None |
| Service strip (delivery, returns, payment, support) | **Shown with owner-approved starter copy** (decision D-SVC-1) on the homepage and under the product purchase panel | `TODO_CONFIRM:` replace the starter copy in Payload → Globals → Service promises with confirmed delivery times, returns window and support hours, linking each to its policy page |

## Public research is not business approval

The proposal's descriptions and service statements were gathered from public storefront/social listings and third-party sources. The live public catalogue currently surfaces categories under Trybe, Men, Prime, Fashion and Next, but a public listing is only a migration clue; the owner still needs to approve the new catalogue and label assignments. The proposal itself notes that public delivery/returns snippets, social-profile copy and marketplace terms do not establish the direct-store rules. Reconfirm any public-facing claims with Lopaworld before launch.
