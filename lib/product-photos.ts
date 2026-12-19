// Edited studio photos in public/products (640x800 WebP on #11120D), keyed by product slug.
// Used only when the database has no image yet, so a photo uploaded in admin always wins.
// No imports, so client and server components can both use it.

const LOCAL_PHOTOS: Record<string, string> = {
  "al-oud-al-abyad": "/products/al-oud-al-abyad.webp",
  "bakhoor-al-malaki": "/products/bakhoor-al-malaki.webp",
  espresso: "/products/espresso.webp",
  "layali-flora": "/products/layali-flora.webp",
  luxe: "/products/luxe.webp",
  "rooh-al-arab": "/products/rooh-al-arab.webp",
  "silky-night": "/products/silky-night.webp",
};

/** The DB image if there is one, else the local edited photo, else null (line artwork shows). */
export const productPhoto = (slug: string, dbImage: string | null | undefined): string | null =>
  dbImage || LOCAL_PHOTOS[slug] || null;
