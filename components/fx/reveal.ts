// Logic only. Scroll reveal: marks off-screen blocks "pending" (hidden by app/fx.css) and flips them to "in"
// once they reach the bottom 15% of the viewport (a viewport margin, so even very tall blocks reveal).
// Blocks already on screen are never hidden, so nothing flashes after hydration.

const SELECTOR = "[data-reveal], main .surface, main .h1:not(.display-xl), main .h2, footer [data-reveal]";

export function observeReveals(): () => void {
  document.documentElement.classList.add("fx");
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.fx = "in";
        io.unobserve(entry.target);
      }
    },
    { threshold: 0, rootMargin: "0px 0px -15% 0px" },
  );

  const scan = () => {
    for (const el of document.querySelectorAll<HTMLElement>(SELECTOR)) {
      if (el.dataset.fx || el.parentElement?.closest("[data-fx]")) continue; // nested: moves with its parent
      const rect = el.getBoundingClientRect();
      const hiddenNow = rect.width === 0 && rect.height === 0;
      if (hiddenNow || (rect.top < window.innerHeight && rect.bottom > 0)) {
        el.dataset.fx = "in";
        continue;
      }
      const item = el.closest("li");
      if (item?.parentElement) el.style.setProperty("--i", String(Array.from(item.parentElement.children).indexOf(item) % 4));
      el.dataset.fx = "pending";
      io.observe(el);
    }
  };

  scan();
  let timer = 0;
  const mutations = new MutationObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(scan, 80);
  });
  mutations.observe(document.body, { childList: true, subtree: true });

  return () => {
    io.disconnect();
    // Layout blocks (footer) survive a route change: un-mark the ones still waiting so the next scan observes them again.
    for (const el of document.querySelectorAll<HTMLElement>('[data-fx="pending"]')) delete el.dataset.fx;
    mutations.disconnect();
    window.clearTimeout(timer);
  };
}
