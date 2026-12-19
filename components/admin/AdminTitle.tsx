// Safe to restyle. Admin page headings. They live in client code on purpose: Next.js renders a page next to
// its layout, so text in an admin page's server output would reach signed-out visitors even though
// app/admin/layout.tsx shows them the sign-in screen instead. Here only the `page` key is sent.

"use client";

const TITLES = {
  customers: ["Customers", "Search by name, phone or email. Call or WhatsApp in one tap."],
  categories: ["Categories", "Add, hide, reorder and photograph collections. Changes show on the shop within seconds."],
  products: ["Products", "Prices, stock, photos, flags and order. Size, badge and shipping come from the category."],
  home: ["Today", "What needs you now. Tap a number to open it."],
  pages: ["Pages", "Edit the About page and other text pages. Changes go live at once."],
  settings: ["Settings", "Fees, support numbers and pickup. Checked before saving; the site updates at once."],
  orders: ["Orders", "Book the cheapest courier in one click, change it, and move orders along."],
  coupons: ["Coupons", "Codes customers type in the cart. Checked on the server against the real cart total."],
  homepage: ["Homepage", "Show, hide and reorder sections. Empty sections stay hidden on the site by themselves."],
} as const;

type Props = { page: keyof typeof TITLES };

export default function AdminTitle({ page }: Props) {
  const [title, intro] = TITLES[page];
  return (
    <>
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Admin</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">{title}</h1>
      <p className="mt-3 max-w-md text-cream/70">{intro}</p>
    </>
  );
}
