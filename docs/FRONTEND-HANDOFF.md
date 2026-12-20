# AL QADIR – Frontend Handoff

For whoever restyles the storefront next. The backend is finished, tested on the live database, and **locked**.
Change how things look; do not change how they work. When in doubt, change classes and markup only.

---

## 1. Stack lock (do not upgrade)

| Package | Version | Note |
|---|---|---|
| next | **15.5.29** | Not 16. App Router. Middleware may stay edge. |
| react / react-dom | **19.3.1** | |
| zod | **3.23.8** | v3 API only (no `z.email()` / `zod/v4`). |
| tailwindcss | 3.4.x | Theme tokens live in `tailwind.config.js` (locked). |
| Others allowed | `@supabase/ssr`, `@supabase/supabase-js`, `framer-motion`, `lenis`, `razorpay`, `sharp` | No new libraries without asking. No Redux. No Three.js. |

Git at handoff:

```
df96631 Day12 - webhook capture signed-in e2e
7b7ed39 QA - full swarm mobile laptop backend DB verify + fixes no-deploy
3c5a967 Day11 - CMS pages settings SEO launch harden + QA
```

## 2. Database status

- Migrations **day7, day8, day9, day9b, day10, day11, day12 are all applied** to the live Supabase project
  (`node scripts/db-migrate.mjs <day>` checks and reports "already applied").
- `GET /api/db-check` (admin only, 403 otherwise) returns `{"ok":true,"counts":{"categories":6,"products":10}}`.
- Public (anon) key can read only: active categories (2), active products (7), active pages (1), approved
  reviews (named columns, no reviewer ids), and 6 settings keys. Orders, coupons, profiles, admins, wishlist,
  rate_limits and webhook_events are denied to the public.

## 3. Services status (checked by value length only, never printed)

| Service | Status |
|---|---|
| Razorpay | **Test mode** (`rzp_test_` key id length 23, secret length 24). Switch to live keys at launch. |
| Razorpay webhook | **Not set** (`RAZORPAY_WEBHOOK_SECRET` length 0) – webhook route fails closed (400) until set. |
| Shiprocket | **Live** (email 23, password 32, channel id 8). Booking from admin spends real wallet money. |
| CHECKOUT_TOKEN_SECRET | Set (length 64). **Required** – checkout refuses to start without it (no fallback). |
| COD | Always on. |

## 4. Design tokens and rules

Defined once as colour channels in `app/globals.css` and read by `tailwind.config.js`. Only these 4 colours.

| Token | Value | Tailwind |
|---|---|---|
| Smoky Black (page) | `#11120D` | `bg-smoke` / `text-smoke` |
| Olive Drab (muted surface only, never small text on black) | `#565449` | `olive` |
| Bone (secondary text, borders) | `#D8CFBC` | `bone` |
| Floral White (main text, primary button) | `#FFFBF4` | `floral` |
| Headings, logo, product names | Bodoni Moda 500–800 | `font-display` (`--font-display`) |
| Body, buttons, labels | Jost 400/500/600 | `font-sans` (`--font-body`) |

- Banned: `#0A0A0A #141414 #C9A24B #E8C876 #F5EFE6`, gold/purple/blue gradients, pure white/black, Playfair.
  Romelle only once a licensed font file is added. Admin keeps alias names `gold/cream/ink/card` mapped to the same 4 values.
- Type/layout classes (globals.css): `.display-xl`, `.h1`, `.h2`, `.eyebrow`, `.container-lux`, `.section`.
- **Glass:** `.glass` / `.card-glass` / `.surface` (sheen, brighter top edge, inset highlight, 2 shadows). Real blur only on
  the header after scroll, cart drawer, mobile menu, hero glass card and desktop floating buttons; solid fallback on
  low-end / no support. Product and category cards: translucent glass, never backdrop blur. **No emoji** (inline SVG icons).
- **Every tap target ≥ 44×44 px** on mobile (header icons, drawers, cart −/+ are already 44).
- **Every `.ts/.tsx` file ≤ 150 lines.** Split into sub-components before growing a file.
- First line of every component says what is **safe to restyle** vs logic. Keep those notes accurate.
- Motion: `components/ScrollFx.tsx` + `components/fx/*` + `app/fx.css` (IntersectionObserver + rAF, transform +
  opacity only). Reveal once on `[data-reveal]`, never hides content without JS; parallax, ghost-word drift and card tilt
  only on desktop (pointer: fine); reduced motion respected. Lenis is off on touch and low-end devices (`lib/useLowEnd.ts`).
- Images: `next/image`, WebP, `priority` only on the first visible image, `sizes` always set.
- Mobile budget: first-load JS stays < 300 kB (pages are ~150–160 kB today); test at 375px and 1280px.

## 5. Routes

### Public (static, revalidate 3600, anon client, no cookies)
`/` · `/shop` · `/shop/[slug]` · `/product/[slug]` · `/about` (CMS) · `/gifting` (category `gift-sets` when active)
· `/track` · `/wishlist` · `/checkout/success` · `/login` · `/signup` · `/sitemap.xml` · `/robots.txt`
· `/preview` (dummy design page, keep as is)

### Private (dynamic)
`/checkout` (guest allowed) · `/account` · `/account/orders` · `/account/orders/[order_number]`

### Admin (guard only in `app/admin/layout.tsx`; every admin API returns 403 on its own)
`/admin` (counts) · `/admin/orders` · `/admin/orders/[number]` · `/admin/customers` · `/admin/categories`
· `/admin/products` · `/admin/homepage` · `/admin/coupons` · `/admin/pages` · `/admin/settings`

### API (all `runtime = "nodejs"`; admin writes also reject cross-site `Origin` / `Sec-Fetch-Site`)

| Route | Methods | Who |
|---|---|---|
| `/api/cart/quote` | POST | public |
| `/api/coupons/validate` | POST | public |
| `/api/checkout/create` | POST | public (guest or signed in) |
| `/api/checkout/cod/confirm` | POST | checkout token |
| `/api/checkout/razorpay/order` | POST | checkout token |
| `/api/checkout/razorpay/verify` | POST | checkout token |
| `/api/checkout/razorpay/webhook` | POST | Razorpay (signed) |
| `/api/orders/mine` | GET | signed in |
| `/api/orders/[order_number]` | GET | owner (401 / 403 / 404) |
| `/api/orders/track` | POST | public (order no. + phone/email) |
| `/api/reviews` | POST (multipart) | signed in |
| `/api/shipping/rates` · `/confirm` · `/track` | POST · POST · GET | admin |
| `/api/admin/orders` · `/orders/[number]` | GET · GET, PATCH | admin |
| `/api/admin/categories` · `/[id]` · `/[id]/image` | GET, POST · PATCH, DELETE · POST | admin |
| `/api/admin/products` · `/[id]` · `/[id]/image` | GET, POST · PATCH, DELETE · POST | admin |
| `/api/admin/homepage` · `/[key]` · `/[key]/image` | GET · PATCH · POST | admin |
| `/api/admin/coupons` · `/[code]` | GET, POST · PATCH, DELETE | admin |
| `/api/admin/pages` · `/[slug]` | GET · PATCH | admin |
| `/api/admin/settings` | GET, PATCH | admin |
| `/api/admin/stats` · `/api/admin/customers` · `/api/db-check` | GET | admin |
| `/auth/callback` | GET | email links |

## 6. API contracts the storefront uses

All JSON. Every response has `ok: boolean`; errors are `{ ok: false, error: "plain message" }`.

**Cart** – the browser stores only `[{ id, qty }]` in `localStorage["alqadir:cart"]` (never a price).

```
POST /api/cart/quote
  { items: [{ id, qty }], code?: "WELCOME10", payment_method?: "prepaid" | "cod" }
→ { ok, quote: { lines: CartLine[], removed: string[], subtotal, discount, shipping,
                 freeShippingGap, codFee, total, coupon: { code, ok, discount, message } | null } }
```
Prices come from the DB; any price sent is ignored; qty capped at 10 and at stock; hidden/sold-out ids come back in `removed`.

```
POST /api/coupons/validate   { code, items: [{ id, qty }] }
→ { ok, coupon: { code, ok, discount, message }, quote }        (WELCOME10 today: "This code is not active right now.")
```

**Checkout** (order is unconfirmed until COD confirm or a verified/captured payment)

```
POST /api/checkout/create
  { name, phone (10 digit), email, address_line1 (10+), address_line2?, city, state, pincode (6 digit),
    payment_method: "prepaid" | "cod", code?, items: [{ id, qty }] }
→ { ok, order_id, order_number, token, total, payment_method }

POST /api/checkout/cod/confirm        { order_id, token }                  → { ok, order_number }   (409 = sold out)
POST /api/checkout/razorpay/order     { order_id, token }                  → { ok, key, razorpay_order_id, amount, currency, prefill }
POST /api/checkout/razorpay/verify    { order_id, token, razorpay_order_id, razorpay_payment_id, razorpay_signature }
                                      → { ok, order_number }  (400 bad signature / wrong amount, 402 authorized-not-captured, 409 sold out)
```
Client flow lives in `components/checkout/placeOrder.ts` (Razorpay `checkout.js` is loaded only when paying online). Keep it.

**Orders**

```
GET  /api/orders/mine                    → { ok, orders: OrderView[] }                (401 signed out)
GET  /api/orders/[order_number]          → { ok, order: OrderView }                   (401 / 403 other user / 404)
POST /api/orders/track { order_number, contact: phone or email }
                                          → { ok, order: OrderView (address: null) }  (404 on any mismatch)
POST /api/reviews  multipart: product_id, rating 1-5, title?, comment?, file? (JPG/PNG/WebP/AVIF ≤ 2 MB)
                                          → 201 { ok, message }   (saved unapproved; WebP ≤ 1200px)
```
`OrderView` (see `lib/types.ts`): order_number, placed_at, status, status_label, payment_label, items[], subtotal,
discount, shipping_fee, cod_fee, total, coupon_code, timeline[] (Placed → Packed → Shipped → Out for delivery →
Delivered), shipping { courier, awb, tracking_url }, address (owner only).

**Shipping (admin)**

```
POST /api/shipping/rates   { order_number }                      → { ok, rates[] cheapest first, selected, parcel, mode }
POST /api/shipping/confirm { order_number, courier_company_id }  → { ok, awb, courier_name, tracking_url }   (409 while a booking runs)
GET  /api/shipping/track?order_number=…                          → { ok, status, courier_status, timeline }
```

## 7. Business rules (all come from the DB / settings – never hardcode them in UI logic)

| Rule | Value today | Source |
|---|---|---|
| Free shipping from | ₹999 (after coupon) | settings `free_shipping_threshold` → env → `lib/fees.ts` default |
| Shipping fee | ₹79 (one per order; per-product free/override supported) | settings `shipping_fee` |
| COD fee | ₹49 (COD only) | settings `cod_fee` |
| Pickup | ALQADIR_HOME, pincode 431001 | env `SHIPROCKET_PICKUP_*` |
| Attar parcel | 0.2 kg, box 12×10×8 cm | categories row |
| Bakhoor parcel | 0.5 kg, box 15×12×8 cm | categories row |
| Combo (2+ items) | box 18×15×10 cm, weights summed | `SHIPPING_COMBO_BOX` env / `lib/shipping.ts` |
| Courier | surface only, **cheapest pre-selected**, one-click Confirm / Change | `/api/shipping/rates` |
| Sizes / badges | 12ml / 50g / ALCOHOL-FREE | categories row (read from the product's category) |

Example: COD, 1 × Rooh Al Arab = 700 + 79 + 49 = **828**. Prepaid 2 × 700 = 1400 (free shipping, no COD fee).

## 8. WhatsApp: support only, zero ordering

- One support number for Call and WhatsApp: **+91 88066 41993** (settings `support_phone` and `whatsapp_number` =
  `918806641993`; fallback `DEFAULT_PHONE` / `DEFAULT_WHATSAPP` in `lib/links.ts`). Opening message exactly
  "Hi, I have a query." Hours `SUPPORT_HOURS`: "Monday to Saturday, 10:00 AM to 5:00 PM; Sunday: Closed."
- Click-to-chat only. No automatic replies (that would need a WhatsApp Business integration); never claim them.

- Allowed: the floating button, footer and mobile-menu support links, admin "WhatsApp customer".
  All use `whatsappUrl()` / `whatsappLink()` with the **settings `whatsapp_prefill`** text only.
- **Never** put a product, price, cart, total or order number in a WhatsApp link. Orders go through `/checkout` only.
- The rule is written above `whatsappUrl` in `lib/links.ts`. Keep that comment.

## 9. BACKEND LOCK – do NOT touch

- `docs/*.sql` (schema + every migration)
- `lib/supabase/*`
- `lib/admin.ts`
- `middleware.ts`
- `app/api/**` (every route handler)
- Also treat as backend: `lib/` server files (`catalog-server`, `shop`, `products`, `homepage`, `site`, `cart-pricing`,
  `coupons`, `checkout`, `order-*`, `orders`, `razorpay*`, `payment-decision`, `shiprocket*`, `shipping`,
  `admin-*`, `auth`, `account`, `rate-limit`, `image-upload`, `pages`, `seo`), `scripts/`, `tailwind.config.js`,
  `next.config.js`, `eslint.config.mjs`, fonts.

Safe to restyle: `components/**` (classes and markup; keep props, handlers, `aria-*` and the data each
component receives) and the JSX of `app/**/page.tsx` that does not fetch or mutate data. Components get data
already mapped to `lib/types.ts` – never import `lib/types-db*` or a Supabase client into a component.

## 10. Before you hand back

`npm run lint` · `npx tsc --noEmit` · `npm run build` all pass · every file ≤ 150 lines · no horizontal scroll at
375px and 1280px · no console errors · tap targets ≥ 44px · `/preview` still has one header · never commit `.env.local`.
