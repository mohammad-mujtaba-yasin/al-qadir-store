# AL QADIR - alqadir.in
Attar 12ml only, Bakhoor 50g only, no variants. 20 products under 1000.
Pickup 431001 ALQADIR_HOME. Prepaid Razorpay + COD. Checkout auto-account via email.
Support same Call/WhatsApp +919175931299, reply 48hrs, ships 24-48hrs.
Admins bootstrap via ADMIN_EMAILS (khan.touseef@gmail.com, shakeeb1299@gmail.com, alqadir.inn@gmail.com) + admins table manual.
Target Vercel, Cloudflare DNS only. Next 15.5.x (not 16) + React 19. Middleware edge allowed. APIs Node only: every app/api/**/route.ts has export const runtime = 'nodejs'.

STANDARD: TS strict, /app pages /components UI /lib logic, one file max 150 lines, no Redux. Cart localStorage stores id+qty only, never price.
DATA: Categories are DB rows, no z.enum. categories table stores size_label, badge, weight_kg, box. Products read size/badge/shipping from their category.
SECURITY: SERVICE_ROLE, RAZORPAY_SECRET, SHIPROCKET_PASS only in route.ts. Recalc price from DB. Verify timingSafeEqual. zod validation. isAdmin page check only in app/admin/layout (never root layout or public pages) + every admin API 403.
PUBLIC: Homepage/shop use Supabase anon client without cookies so pages stay static, revalidate 3600. After admin save call revalidatePath for affected pages.
MOBILE 1-SEC: Lenis defaults (syncTouch off by default in 1.3.30, add syncTouch:false only if needed, no smoothTouch), whileInView once:true transform+opacity only via components/Reveal, next/image WebP <200KB, revalidate 3600.
DESIGN: Dark only. Black #0A0A0A Card #141414 Gold #C9A24B GoldLight #E8C876 Cream #F5EFE6, Playfair Display + Jost via next/font/google (--font-playfair --font-jost), H1 40/48 H2 28/36 Body 16/26, section py-16 md:py-24, container max-w-7xl px-5, rounded-2xl, No purple/blue gradient no glass no emojis. Editorial Amouage.
3D: No Three.js. Only Bottle3D.tsx 360 frames dynamic ssr:false low=static (lib/useLowEnd).
Always follow .claude/skills/*
