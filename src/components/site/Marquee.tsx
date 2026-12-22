import { useEffect, useRef } from "react";
import { Asterisk } from "@phosphor-icons/react";
import { gsap, getLenis, prefersReducedMotion } from "@/lib/motion";

const PHRASE = "Open to freelance and full-time roles";

/** The page's only marquee. Scrolling speeds it up and flips its direction. */
const Marquee = () => {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    let x = 0;
    let dir = -1;
    let visible = false;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(track);

    const tick = (_t: number, deltaMs: number) => {
      if (!visible) return;
      const v = getLenis()?.velocity ?? 0;
      if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1;
      const speed = 60 + Math.min(Math.abs(v) * 40, 900);
      const half = track.scrollWidth / 2;
      x += dir * speed * (deltaMs / 1000);
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-8, Math.min(8, -v * 0.4))}deg)`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, []);

  const row = (
    <div className="flex shrink-0 items-center">
      {Array.from({ length: 3 }).map((_, i) => (
        <span key={i} className="flex items-center">
          <span className={`whitespace-nowrap px-6 ${i % 2 ? "text-outline" : ""}`}>{PHRASE}</span>
          <Asterisk aria-hidden="true" className="h-[0.7em] w-[0.7em] shrink-0 text-accent" weight="bold" />
        </span>
      ))}
    </div>
  );

  return (
    <div aria-label={PHRASE} role="marquee" className="relative overflow-hidden border-y border-foreground/10 py-8 md:py-12">
      <div ref={trackRef} aria-hidden="true" className="flex w-max text-[clamp(3rem,8vw,7.5rem)] font-semibold leading-none tracking-[-0.05em] will-change-transform">
        {row}
        {row}
      </div>
    </div>
  );
};

export default Marquee;
