---
name: secure-standard
description: Security standard
---
NEVER expose SERVICE_ROLE RAZORPAY_SECRET SHIPROCKET_PASS to client. All app/api/* route.ts export const runtime = 'nodejs'. Cart sends id+qty only, never price; recalc amount from DB. Verify with timingSafeEqual. isAdmin page check only in app/admin/layout + every admin API 403 if no. zod name min3 phone 10digit pincode 6digit address min10. Categories from DB, no z.enum. Upload image/* <2MB rename uuid.webp.
