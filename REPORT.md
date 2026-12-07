# Design 4 "Light Premium" - Build Report

Variant folder: ~/workspace/nj-rework-jacket/variants/design-4/
Built 2026-12-07. Main build and other variants untouched. Static store, open index.html or serve the folder.

## Direction notes
- The one light direction: warm ivory ground (#FAF7EF), white surfaces, black ink text (#1C1A16), muted text #59544A (about 7:1 on white, nothing lighter than #767676 used for body text).
- Gold is the single accent and is used sparingly: prices, text links, count badges, slider dots. Gold text is the darkened #8A6D1F so it holds 4.5:1+ on the light ground; bright gold #C9A227 appears only on black (footer, quality band).
- Primary action everywhere is a solid black button. Separation is by surface tint (white cards on ivory) only: no card borders, no decorative shadows (shadows only on the drawer and the WhatsApp float, both true overlays).
- Type pairing: Georgia serif headings with Arial body, fixed in tokens at the top of assets/style.css. Radius 0 on cards and buttons; circles only for the logo, count badges and slider arrows.
- Brand read: logo artwork in the header and footer, black announcement bar and black footer with gold accents, black quality band carrying the four artwork badge lines.

## Pages built (21)
index (Home), shop, category, product, cart, checkout, confirmation (Thank You), about, contact, wholesale, process (Our Process), quality (Quality & Materials), size-guide, care-guide, gallery, faq, wishlist, privacy, terms, admin, 404. Plus assets/style.css, assets/app.js, assets/data.js (catalogue copied from the main build: same 6 categories, 24 products, 4 hero slides, FAQs, gallery set) and assets/img (36 pictures copied from the main build) and assets/logo.jpg.

## Functionality verified (headless Chromium, real clicks, local server)
- Shop renders all 24 products; filters and search wired; product grid is 2 columns at 375px and 4 at 1440px (measured from computed styles).
- Add to Cart from Shop, cart page with quantity controls and totals, checkout renders.
- Bank Transfer flow end to end: bank radio shows the dummy details panel from the single settings (account number 0000-0000-0000-0000), Copy button present, receipt upload input present; order placed and the Thank You page shows a real order number (NJ-YYYYMMDD-XXXX pattern); the order is saved.
- Order via WhatsApp flow: order saved with payment "Order via WhatsApp", lands on the Thank You page, and the WhatsApp links on the site resolve to wa.me/031702224046, the number exactly as given in the single setting.
- Cash on Delivery flow: order saved, Thank You page reached.
- Payment toggles round-trip: Bank Transfer switched OFF in Admin disappears from checkout and from the footer payment note; switched back ON, it returns (radios measured: cod,whatsapp when off; cod,bank,whatsapp when on).
- Admin price round-trip: rw-01 price changed to 4321 in Admin, Shop then showed PKR 4,321.
- Admin is a single settings page: site settings (WhatsApp single setting, email placeholder, announcement, delivery note), payment settings (3 toggles, COD note, dummy bank fields), products and prices table with stock states, orders with status control, inbox for contact messages and newsletter signups.
- State persists on first visit, so Admin and storefront always read the same saved state.

## Global checklist (Snow's Design Corrections), item by item
- Real pictures everywhere: PASS. 36 real jacket/fabric photographs copied from the main build; every product, category tile, hero slide, spotlight, process step, quality section and gallery item carries a real picture. No SVG panels or placeholder frames.
- No outline-box cards, no boxed icons, no hollow button rows: PASS. Cards have no border and no shadow; the wishlist heart is a plain glyph on the picture; no View button (the whole card, picture and name, is the link); one solid black Add to Cart per card; secondary actions are quiet text links. Verified visually on 390px and 1440px captures.
- Proper header: PASS. Desktop is one row (logo, one-line nav, search/wishlist/cart icons). Mobile is logo plus search, cart and hamburger; the hamburger opens a clean drawer with full-width 48px links. No Admin link in the public nav or the drawer (Admin appears only as a small footer-bottom link and in the footer credit line's neighbour links). Announcement is one slim line and now fits a 390px screen in full. Search expands as a full-width row under the header, never clipped. A real overflow defect was found and fixed during the check: the first mobile header pushed the hamburger off screen; the header was compacted (smaller logo, wishlist icon moved to the drawer on small phones) and re-verified at 360px and 390px.
- Hero readable on mobile: PASS. Captions sit in a solid ivory block (below the photo on mobile, bottom-left on desktop), headlines use a fluid clamp scale, arrows are small solid black circles at the bottom right, clear of all text, and each slide has exactly one CTA. All 4 slides render from the shared data.
- No template skeleton, no identical twin rows, every section earns its place: PASS. Home is Slider, Categories, Featured Products, Products with View All, the artwork badge band (one band, widths follow content, not twin tiles), one Rework spotlight, one Wholesale section. No testimonials, no invented proof, no pricing-plan cliché, no repeated product grids (Featured is the 4 flagged products, Products is the next 8, Shop carries the full 24).
- Mobile first class: PASS. Overflow battery run in Chromium at 375, 768, 1024 and 1440 across index, shop, product, cart, checkout, gallery, admin and contact: zero horizontal overflow. Product grid 2 per row at 375. Cart rows stack on mobile; the size table scrolls inside its own container. Tap targets are 44px or more (header icons, drawer links, dots, arrows, quantity buttons, filter controls).
- Content visible on load, reduced motion respected: PASS. Everything renders on DOMContentLoaded with no scroll-reveal or hidden states; a prefers-reduced-motion block kills transitions and the slider autoplay stops under reduced motion (arrows and dots still work).
- AI Slop Rules v1 banned list scan: PASS on my files. No gradients, no glass, no glow, no emoji icons (one SVG icon set), no eyebrow above every section, no decorative numbered markers (numbers only on the real Wholesale and Process steps), no em dash as a separator (grep: zero in the variant's own HTML/JS), no banned filler words (grep: zero), contrast measured by token values (body 16:1 range on ivory, muted about 7:1, gold text about 4.9:1 on white), one h1 per page (the first hero headline on Home), visible focus outlines site-wide.
- Facts against the FACT-BANK: PASS. Copy uses only confirmed facts and the artwork's own badge lines; payments are exactly the three authorised in section 1.7 with dummy bank values held in the single admin settings and never presented as real; delivery stays "confirmed on order"; email stays an editable placeholder ("Email: to be confirmed"); no reviews, ratings, sales figures, export claims or dealer claims anywhere; the word Carhartt appears nowhere in the variant's own copy (grep: zero).
- ABIZ footer credit: PASS. "Crafted by ABIZ Global Services" renders in the footer of all 21 pages (verified by rendered-DOM scan of every page).

## Blockers / notes
- None blocking. Two honest notes: (1) WhatsApp number is the as-given 12-digit 031702224046 in the single setting, still awaiting Snow's confirmation before any live use, exactly as the FACT-BANK requires. (2) Product data, prices and pictures are the authorised starting catalogue shared with Design 1, admin-editable, not the client's real price list.
