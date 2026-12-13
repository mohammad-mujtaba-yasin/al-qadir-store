import type { Category, Product } from "@/lib/types";

// Dummy catalog for /preview only. Real pages read products from Supabase.

const attar: Category = {
  id: "cat-attar",
  slug: "attar",
  name: "Attar",
  size_label: "12ML",
  badge: "ALCOHOL-FREE",
  weight_kg: 0.1,
  box: "10x6x6",
};

const bakhoor: Category = {
  id: "cat-bakhoor",
  slug: "bakhoor",
  name: "Bakhoor",
  size_label: "50G",
  badge: "ALCOHOL-FREE",
  weight_kg: 0.15,
  box: "10x10x6",
};

const item = (
  slug: string,
  name: string,
  price: number,
  notes: string,
  is_bestseller: boolean,
  category: Category = attar,
): Product => ({ id: `preview-${slug}`, slug, name, price, notes, image_url: null, is_bestseller, category });

export const previewProducts: Product[] = [
  item("luxe", "Luxe", 799, "Saffron, rose, white musk", true),
  item("silky-night", "Silky Night", 699, "Jasmine, vanilla, soft musk", true),
  item("espresso", "Espresso", 599, "Coffee, cardamom, tonka", false),
  item("rooh-al-arab", "Rooh Al Arab", 899, "Agarwood, saffron, leather", true),
  item("oud-abyad", "Oud Abyad", 849, "White oud, cedar, iris", false),
  item("layali-flora", "Layali Flora", 549, "Tuberose, orange blossom, musk", false),
  item("bakhoor-al-malaki", "Bakhoor Al Malaki", 649, "Oud chips, amber, sandalwood", true, bakhoor),
];
