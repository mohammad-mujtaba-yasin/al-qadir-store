import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { getPage } from "@/lib/pages";

// Static, refreshed every hour and right after an admin edit (/admin/pages). Text comes from the pages table
// ("about-us": Story, Journey, Passion, Quality, Values, Why Choose); the placeholder shows if it is hidden.
export const revalidate = 3600;

const ABOUT_SLUG = "about-us";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage(ABOUT_SLUG);
  return { title: page?.title ?? "About AL QADIR", description: page?.intro ?? undefined };
}

export default async function AboutPage() {
  const page = await getPage(ABOUT_SLUG);
  if (!page) {
    return <ComingSoon eyebrow="Our story" title="About AL QADIR" body="Pure, alcohol-free attar and bakhoor. The full story is on its way." />;
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-16 md:px-8 md:py-24">
      <p className="eyebrow">AL QADIR</p>
      <h1 className="mt-4 h1">{page.title}</h1>
      {page.intro && <p className="mt-3 max-w-xl text-floral/70">{page.intro}</p>}
      <div className="mt-12 space-y-10">
        {page.sections.map((section) => (
          <section key={section.key} className="border-t border-bone/20 pt-8">
            <h2 className="h2">{section.heading}</h2>
            <p className="mt-3 whitespace-pre-line text-floral/70">{section.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
