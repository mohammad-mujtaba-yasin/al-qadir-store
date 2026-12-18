// Safe to restyle. Loads every homepage section and reloads after each change. The homepage shows the
// live sections top to bottom in this order; Up/Down saves explicit sort_order numbers (10, 20, 30...).

"use client";

import { useCallback, useEffect, useState } from "react";
import HomeSectionItem from "@/components/admin/HomeSectionItem";
import { FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import type { AdminSection } from "@/lib/admin-homepage";

export default function HomepageManager() {
  const [sections, setSections] = useState<AdminSection[] | null>(null);
  const [error, setError] = useState("");
  const [moving, setMoving] = useState(false);

  const load = useCallback(async () => {
    const result = await adminRequest<{ sections: AdminSection[] }>("/api/admin/homepage");
    if (!result.ok) return setError(result.error);
    setError("");
    setSections(result.sections);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function move(index: number, direction: -1 | 1) {
    const list = [...(sections ?? [])];
    if (moving || !list[index] || !list[index + direction]) return;
    [list[index], list[index + direction]] = [list[index + direction], list[index]];
    setMoving(true);
    setSections(list);
    const changed = list.map((s, i) => ({ s, order: (i + 1) * 10 })).filter(({ s, order }) => s.sort_order !== order);
    const results = await Promise.all(
      changed.map(({ s, order }) => adminRequest(`/api/admin/homepage/${s.key}`, "PATCH", { sort_order: order })),
    );
    await load();
    const failed = results.find((result) => !result.ok);
    if (failed && !failed.ok) setError(failed.error);
    setMoving(false);
  }

  return (
    <div className="mt-10 space-y-6">
      <FormNote tone="error">{error}</FormNote>
      {sections === null ? (
        <p className="text-cream/60">Loading sections</p>
      ) : (
        <ol className="grid gap-6">
          {sections.map((section, index) => (
            <li key={section.key} className="min-w-0">
              <HomeSectionItem
                section={section}
                onMove={(direction) => void move(index, direction)}
                onChanged={() => void load()}
                onError={setError}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
