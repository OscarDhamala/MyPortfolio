import { useEffect, useRef, useState } from "react";
import { gsap, getLenis, markReady, prefersReducedMotion } from "@/lib/motion";

const NAME = "Oscar Dhamala";
const SEEN_KEY = "od-intro-seen";

/** Counts up while fonts settle, then splits open like a shutter and hands off to the hero. */
const Preloader = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (prefersReducedMotion()) {
      setDone(true);
      markReady();
      return;
    }

    const lenis = getLenis();
    lenis?.stop();
    window.scrollTo(0, 0);

    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* storage unavailable */
    }

    const counter = { value: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.from(".pl-char", { yPercent: 115, duration: 1, stagger: 0.035, ease: "expo.out" })
        .to(counter, {
          value: 100,
          duration: seen ? 0.7 : 1.7,
          ease: "power3.inOut",
          onUpdate: () => {
            if (countRef.current) countRef.current.textContent = String(Math.round(counter.value)).padStart(3, "0");
          },
        }, 0)
        .to(".pl-bar", { scaleX: 1, duration: seen ? 0.7 : 1.7, ease: "power3.inOut" }, 0)
        .to(".pl-char", { yPercent: -115, duration: 0.6, stagger: 0.02, ease: "expo.in" }, ">-0.05")
        .to(".pl-meta", { autoAlpha: 0, duration: 0.3 }, "<")
        .add(() => {
          lenis?.start();
          markReady();
        }, ">-0.2")
        .to(".pl-top", { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "<")
        .to(".pl-bottom", { yPercent: 100, duration: 1.1, ease: "expo.inOut" }, "<")
        .add(() => setDone(true));

      document.fonts.ready.then(() => tl.play());
    }, root);

    return () => {
      ctx.revert();
      lenis?.start();
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} className="fixed inset-0 z-[60]" role="status" aria-label="Loading">
      <div className="pl-top absolute inset-x-0 top-0 h-1/2 bg-background" />
      <div className="pl-bottom absolute inset-x-0 bottom-0 h-1/2 bg-background" />

      <div className="relative flex h-full flex-col justify-between p-6 md:p-10">
        <div className="pl-meta flex justify-between font-mono text-xs text-muted-foreground">
          <span>Portfolio 2026</span>
          <span>Full-stack engineer</span>
        </div>

        <div className="flex justify-center">
          <span className="flex overflow-hidden px-[0.06em] text-[clamp(2.75rem,10vw,9rem)] font-semibold leading-none tracking-[-0.05em]">
            {NAME.split("").map((char, i) => (
              <span key={i} className="pl-char inline-block whitespace-pre">
                {char}
              </span>
            ))}
          </span>
        </div>

        <div className="pl-meta flex items-end justify-between gap-6">
          <div className="pl-bar h-px w-1/2 origin-left scale-x-0 bg-accent" />
          <span ref={countRef} className="font-mono text-5xl tabular-nums tracking-tight md:text-7xl">
            000
          </span>
        </div>
      </div>
    </div>
  );
};

export default Preloader;
