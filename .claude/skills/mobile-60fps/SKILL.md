---
name: mobile-60fps
description: 1 sec smooth on Redmi Vivo 4G no lag
---
Lenis defaults: syncTouch is off by default in 1.3.30, add syncTouch:false only if needed, never smoothTouch. framer-motion via components/Reveal: whileInView once:true margin -80px transform+opacity only no blur. next/image WebP <200KB lazy below fold priority only hero. 3D dynamic ssr:false load in view only. If deviceMemory<=3 or saveData show static (lib/useLowEnd). Respect prefers-reduced-motion. JS <300KB. revalidate 3600. Public pages no cookies so they stay static.
