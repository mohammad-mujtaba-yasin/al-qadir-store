import type { ReactNode } from "react";
import TopBar from "@/components/ui/TopBar";

type Props = { eyebrow: string; title: string; intro: string; children: ReactNode; footer: ReactNode };

/** Login and signup frame: one narrow column, card form, big black space. */
export default function AuthShell({ eyebrow, title, intro, children, footer }: Props) {
  return (
    <main className="min-h-screen">
      <TopBar />
      <section className="relative overflow-hidden">
        <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
        <div className="relative mx-auto max-w-md px-5 py-16 md:py-24">
          <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">{eyebrow}</p>
          <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
            {title}
          </h1>
          <p className="mt-3 text-cream/70">{intro}</p>
          <div className="mt-8 rounded-2xl border border-gold/10 bg-card/25 p-5 md:p-8">{children}</div>
          <div className="mt-6 border-t border-gold/20 pt-6 text-cream/70">{footer}</div>
        </div>
      </section>
    </main>
  );
}
