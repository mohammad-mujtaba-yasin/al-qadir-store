// Logic only. Desktop tilt: the [data-tilt] card under the mouse leans toward it (max 6deg) and its sheen
// follows the cursor. Only CSS variables are written; app/fx.css turns them into one transform.

const MAX_DEG = 6;
const VARS = ["--rx", "--ry", "--mx", "--my"];

export function bindTilt(): () => void {
  let target: HTMLElement | null = null;
  let last: PointerEvent | null = null;
  let frame = 0;

  const reset = (el: HTMLElement | null) => VARS.forEach((name) => el?.style.removeProperty(name));

  const apply = () => {
    frame = 0;
    if (!target || !last) return;
    const box = target.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (last.clientX - box.left) / box.width));
    const y = Math.min(1, Math.max(0, (last.clientY - box.top) / box.height));
    target.style.setProperty("--ry", `${((x - 0.5) * 2 * MAX_DEG).toFixed(2)}deg`);
    target.style.setProperty("--rx", `${((0.5 - y) * 2 * MAX_DEG).toFixed(2)}deg`);
    target.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    target.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const next = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tilt]") : null;
    if (next !== target) {
      reset(target);
      target = next;
    }
    last = event;
    if (target && !frame) frame = requestAnimationFrame(apply);
  };
  const onLeave = () => {
    reset(target);
    target = null;
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    onLeave();
  };
}
