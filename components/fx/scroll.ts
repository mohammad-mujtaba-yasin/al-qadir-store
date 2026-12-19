// Logic only. One passive scroll listener, one requestAnimationFrame per frame, transforms only.
// Always: header glass state after 40px + progress hairline. Desktop only (rich): hero parallax,
// headline fade, and ghost words drifting sideways. All reads happen before all writes (no layout thrash).

export function bindScroll(rich: boolean): () => void {
  const root = document.documentElement;
  const bar = document.querySelector<HTMLElement>("[data-progress]");
  const parallax = rich ? Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]")) : [];
  const fades = rich ? Array.from(document.querySelectorAll<HTMLElement>("[data-fade-out]")) : [];
  const drifts = rich ? Array.from(document.querySelectorAll<HTMLElement>("[data-drift]")) : [];
  let frame = 0;
  let scrolled: boolean | null = null;

  const update = () => {
    frame = 0;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    const boxes = drifts.map((el) => (el.parentElement ?? el).getBoundingClientRect());

    if (y > 40 !== scrolled) {
      scrolled = y > 40;
      root.toggleAttribute("data-scrolled", scrolled);
    }
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`;
    if (y < vh * 1.5) {
      for (const el of parallax) el.style.translate = `0 ${(-y * Number(el.dataset.parallax)).toFixed(1)}px`;
      for (const el of fades) el.style.opacity = Math.max(0.3, 1 - y / (vh * 1.1)).toFixed(3);
    }
    drifts.forEach((el, index) => {
      const box = boxes[index];
      if (box.bottom < 0 || box.top > vh) return;
      const progress = (box.top + box.height / 2 - vh / 2) / vh;
      el.style.translate = `${(progress * Number(el.dataset.drift)).toFixed(1)}px 0`;
    });
  };

  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    for (const el of [...parallax, ...drifts]) el.style.translate = "";
    for (const el of fades) el.style.opacity = "";
  };
}
