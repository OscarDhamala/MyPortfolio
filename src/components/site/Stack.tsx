import { useEffect, useRef, useState } from "react";
import { TECH_GROUPS } from "@/data/portfolioData";
import { TECH_ICON_MAP, TechIconDef } from "@/data/techIcons";
import { gsap, prefersReducedMotion } from "@/lib/motion";

interface Item {
  label: string;
  category: string;
  def: TechIconDef;
  base: [number, number, number];
}

type Source = "sphere" | "chip";
interface Focus {
  label: string;
  source: Source;
}

/** Evenly spreads n points over a unit sphere. */
const fibonacciSphere = (n: number): [number, number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = Math.PI * (3 - Math.sqrt(5)) * i;
    return [Math.cos(theta) * r, y, Math.sin(theta) * r];
  });

const ITEMS: Item[] = (() => {
  const list = TECH_GROUPS.flatMap((g) => g.items.map((label) => ({ label, category: g.category }))).filter(
    ({ label }) => TECH_ICON_MAP[label]
  );
  const points = fibonacciSphere(list.length);
  return list.map(({ label, category }, i) => ({ label, category, def: TECH_ICON_MAP[label], base: points[i] }));
})();

const BY_LABEL = new Map(ITEMS.map((item) => [item.label, item]));

const useIsLarge = () => {
  const query = "(min-width: 1024px)";
  const [large, setLarge] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setLarge(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return large;
};

const Stack = () => {
  const rootRef = useRef<HTMLElement>(null);
  const sphereRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const focusRef = useRef<Focus | null>(null);
  const [focus, setFocusState] = useState<Focus | null>(null);
  // Keeps the last item rendered in the tooltip so it can fade out with its content intact.
  const [tipLabel, setTipLabel] = useState<string>(ITEMS[0].label);
  const isLarge = useIsLarge();

  const setFocus = (next: Focus | null) => {
    focusRef.current = next;
    setFocusState(next);
    if (next) setTipLabel(next.label);
  };

  const tipItem = BY_LABEL.get(tipLabel) ?? ITEMS[0];
  
  // Sphere physics: auto-spin, drag with inertia, billboarded nodes projected each frame.
  useEffect(() => {
    const sphere = sphereRef.current;
    if (!sphere) return;

    const reduce = prefersReducedMotion();
    const rot = { x: -0.35, y: 0.4, vx: 0, vy: reduce ? 0 : 0.0035 };
    const drag = { active: false, startX: 0, startY: 0, lastX: 0, lastY: 0, label: null as string | null };
    let visible = false;

    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { rootMargin: "100px" });
    io.observe(sphere);

    const down = (e: PointerEvent) => {
      drag.active = true;
      drag.startX = drag.lastX = e.clientX;
      drag.startY = drag.lastY = e.clientY;
      drag.label = (e.target as HTMLElement).closest<HTMLElement>("[data-tech]")?.dataset.tech ?? null;
      sphere.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag.active) return;
      rot.vy = (e.clientX - drag.lastX) * 0.006;
      rot.vx = (e.clientY - drag.lastY) * -0.006;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    };
    const up = (e: PointerEvent) => {
      if (!drag.active) return;
      drag.active = false;
      // A tap (not a drag) on touch toggles that icon's tooltip; mouse uses hover instead.
      const tapped = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6;
      if (tapped && e.pointerType !== "mouse") {
        const current = focusRef.current;
        setFocus(drag.label && current?.label !== drag.label ? { label: drag.label, source: "sphere" } : null);
      }
    };
    sphere.addEventListener("pointerdown", down);
    sphere.addEventListener("pointermove", move);
    sphere.addEventListener("pointerup", up);
    sphere.addEventListener("pointercancel", up);

    const render = () => {
      if (!visible && !reduce) return;
      const focused = focusRef.current?.label ?? null;
      if (!drag.active && !reduce) {
        // Spin settles to a stop while a tooltip is open so it can be read.
        rot.vy += ((focused ? 0 : 0.0035) - rot.vy) * (focused ? 0.08 : 0.02);
        rot.vx *= 0.95;
      }
      rot.y += rot.vy;
      rot.x = Math.max(-1.2, Math.min(1.2, rot.x + rot.vx));

      const half = sphere.clientWidth / 2;
      const radius = sphere.clientWidth * 0.44;
      const cy = Math.cos(rot.y), sy = Math.sin(rot.y);
      const cx = Math.cos(rot.x), sx = Math.sin(rot.x);

      ITEMS.forEach((item, i) => {
        const node = nodeRefs.current[i];
        if (!node) return;
        const [x0, y0, z0] = item.base;
        const x1 = x0 * cy - z0 * sy;
        const z1 = x0 * sy + z0 * cy;
        const y2 = y0 * cx - z1 * sx;
        const z2 = y0 * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 = back, 1 = front
        const isFocus = focused === item.label;
        const scale = (0.55 + depth * 0.6) * (isFocus ? 1.3 : 1);
        const opacity = focused ? (isFocus ? 1 : 0.15) : 0.2 + depth * 0.8;
        const px = x1 * radius;
        const py = y2 * radius;
        node.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) scale(${scale})`;
        node.style.opacity = opacity.toFixed(3);
        node.style.zIndex = String(Math.round(depth * 100) + (isFocus ? 200 : 0));

        // Tooltip rides above the focused icon, clamped inside the sphere's width.
        const tip = tipRef.current;
        if (isFocus && tip) {
          const tipHalf = tip.offsetWidth / 2;
          const tx = Math.max(-half + tipHalf, Math.min(half - tipHalf, px));
          const ty = py - (node.offsetHeight * scale) / 2 - 14;
          tip.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -100%)`;
          if (arrowRef.current) arrowRef.current.style.left = `calc(50% + ${px - tx}px)`;
        }
      });
    };
    gsap.ticker.add(render);
    render();

    return () => {
      gsap.ticker.remove(render);
      io.disconnect();
      sphere.removeEventListener("pointerdown", down);
      sphere.removeEventListener("pointermove", move);
      sphere.removeEventListener("pointerup", up);
      sphere.removeEventListener("pointercancel", up);
    };
  }, []);

  // Copy reveal.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".s-reveal", {
        y: 40,
        opacity: 0,
        duration: 1.1,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: root, start: "top 65%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const tipOpen = focus !== null && (isLarge || focus.source === "sphere");

  return (
    <section ref={rootRef} id="stack" className="relative mx-auto max-w-[1400px] px-5 py-28 md:px-8 md:py-40">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-10">
        <h2 className="s-reveal text-[clamp(2.5rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:self-end">
          What I build with.
        </h2>

        <div className="relative mx-auto aspect-square w-full max-w-[560px] lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div
            ref={sphereRef}
            className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
            aria-label="Tech stack sphere. Drag to rotate, hover or tap an icon for details."
            role="group"
          >
            <div className="absolute left-1/2 top-1/2">
              {ITEMS.map((item, i) => (
                <div
                  key={item.label}
                  ref={(el) => (nodeRefs.current[i] = el)}
                  data-tech={item.label}
                  aria-label={item.label}
                  role="img"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setFocus({ label: item.label, source: "sphere" })}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setFocus(null)}
                  className="absolute left-0 top-0 grid h-[72px] w-[72px] place-items-center rounded-full border border-foreground/10 bg-card/90 shadow-[0_10px_30px_hsl(var(--foreground)/0.08),inset_0_1px_0_hsl(0_0%_100%/0.08)] transition-[opacity] duration-300 will-change-transform md:h-[84px] md:w-[84px]"
                >
                  <item.def.icon size={34} color={item.def.color} />
                </div>
              ))}

              <div ref={tipRef} className="pointer-events-none absolute left-0 top-0 z-[400] w-[260px]">
                <div
                  id="stack-tip"
                  role="tooltip"
                  aria-hidden={!tipOpen}
                  className={`relative origin-bottom rounded-2xl bg-foreground px-4 py-3.5 text-background shadow-[0_20px_50px_-12px_hsl(var(--foreground)/0.45)] transition-[opacity,transform] duration-300 ease-expo ${
                    tipOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-1.5 scale-95 opacity-0"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-semibold tracking-[-0.01em]">{tipItem.label}</span>
                    <span className="shrink-0 text-[11px] font-medium opacity-55">{tipItem.category}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-snug opacity-75">{tipItem.def.about}</p>
                  <span ref={arrowRef} aria-hidden="true" className="absolute -bottom-[5px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-7 lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:self-start">
          {TECH_GROUPS.map((group) => {
            const groupFocus = !isLarge && focus?.source === "chip" && group.items.includes(focus.label) ? BY_LABEL.get(focus.label) : undefined;
            const panelId = `stack-panel-${group.category.replace(/\W+/g, "-").toLowerCase()}`;
            return (
              <div key={group.category} className="s-reveal flex flex-col gap-3">
                <h3 className="text-sm font-medium text-muted-foreground">{group.category}</h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => {
                    const active = focus?.label === item;
                    return (
                      <li key={item}>
                        <button
                          type="button"
                          aria-describedby={active ? (isLarge ? "stack-tip" : panelId) : undefined}
                          aria-pressed={!isLarge ? active : undefined}
                          onPointerEnter={(e) => e.pointerType === "mouse" && setFocus({ label: item, source: "chip" })}
                          onPointerLeave={(e) => e.pointerType === "mouse" && setFocus(null)}
                          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setFocus({ label: item, source: "chip" })}
                          onBlur={() => setFocus(null)}
                          onClick={(e) => {
                            if (e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType === "mouse") return;
                            setFocus(focusRef.current?.label === item ? null : { label: item, source: "chip" });
                          }}
                          className={`rounded-full border px-4 py-2 text-sm transition-colors duration-300 active:scale-[0.97] ${
                            active
                              ? "border-foreground bg-foreground text-background"
                              : "border-foreground/15 text-foreground hover:border-foreground/40"
                          }`}
                        >
                          {item}
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {/* Small screens: the sphere is off-screen by now, so the explainer opens under the group. */}
                {!isLarge && (
                  <div
                    id={panelId}
                    role="region"
                    aria-live="polite"
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-expo ${
                      groupFocus ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      {groupFocus && (
                        <div className="mt-1 flex gap-3.5 rounded-2xl border border-foreground/10 bg-card p-4">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-foreground/10 bg-background">
                            <groupFocus.def.icon size={22} color={groupFocus.def.color} />
                          </span>
                          <div className="flex flex-col gap-1">
                            <span className="text-[15px] font-semibold">{groupFocus.label}</span>
                            <p className="text-[13px] leading-snug text-muted-foreground">{groupFocus.def.about}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Stack;
