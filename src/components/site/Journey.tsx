import { useEffect, useRef } from "react";
import { EXPERIENCE } from "@/data/portfolioData";
import { gsap, prefersReducedMotion } from "@/lib/motion";

const Journey = () => {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    // Desktop: vertical scroll pans the timeline sideways, pinned at the viewport top.
    mm.add("(min-width: 768px)", () => {
      const distance = () => track.scrollWidth - window.innerWidth;
      const pan = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      gsap.fromTo(".j-progress", { scaleX: 0 }, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
      });

      // Each panel swings in from depth and settles flat as it reaches the centre.
      gsap.utils.toArray<HTMLElement>(".j-panel").forEach((panel) => {
        gsap.fromTo(
          panel,
          { rotateY: -24, z: -160, opacity: 0.25, transformPerspective: 1200, transformOrigin: "left center" },
          {
            rotateY: 0,
            z: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: panel, containerAnimation: pan, start: "left 95%", end: "center 55%", scrub: true },
          }
        );
      });
    });

    // Mobile: plain vertical list, each entry rises in.
    mm.add("(max-width: 767px)", () => {
      gsap.utils.toArray<HTMLElement>(".j-panel").forEach((panel) => {
        gsap.from(panel, { y: 48, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: panel, start: "top 88%" } });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} id="journey" className="relative overflow-hidden py-24 md:flex md:min-h-[100dvh] md:flex-col md:justify-center md:py-0">
      <div className="mx-auto flex w-full max-w-[1400px] items-end justify-between gap-6 px-5 md:px-8">
        <h2 className="text-[clamp(2.5rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.05em]">How I got here.</h2>
        <div data-blob="journey" data-blob-scale="0.9" data-blob-ring="1" data-blob-amp="0.38" className="hidden h-28 w-28 shrink-0 md:block" />
      </div>

      <div
        ref={trackRef}
        className="mt-12 flex flex-col gap-5 px-5 md:mt-16 md:w-max md:flex-row md:gap-6 md:px-8"
      >
        {EXPERIENCE.map((step) => (
          <article
            key={step.title}
            className="j-panel glass flex flex-col gap-6 rounded-[28px] p-7 md:h-[min(66dvh,600px)] md:w-[min(76vw,500px)] md:p-9"
          >
            <div className="flex items-center justify-between gap-4 font-mono text-xs text-muted-foreground">
              <span>{step.period}</span>
              {step.live && (
                <span className="inline-flex items-center gap-2 text-accent">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                  </span>
                  Current role
                </span>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-3xl font-semibold leading-[1.05] tracking-[-0.04em] md:text-[2.5rem]">{step.title}</h3>
              <p className="text-base font-medium text-accent">{step.org}</p>
            </div>

            <p className="text-[15px] leading-relaxed text-muted-foreground">{step.description}</p>

            {/* 3D emblem slot: drawn by JourneyEmblems' shared canvas, draggable to spin. The soft ellipse grounds it. */}
            <div
              data-emblem={step.model}
              aria-hidden="true"
              className="relative -my-2 min-h-[150px] flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing after:absolute after:bottom-2 after:left-1/2 after:h-3 after:w-28 after:-translate-x-1/2 after:rounded-full after:bg-foreground/15 after:blur-md"
            />

            <ul className="flex flex-col gap-3 border-t border-foreground/10 pt-6">
              {step.points.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-relaxed">
                  <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-foreground/40" />
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
        <div aria-hidden="true" className="hidden w-[10vw] shrink-0 md:block" />
      </div>

      <div className="mx-auto mt-12 hidden w-full max-w-[1400px] px-8 md:block">
        <div className="j-progress h-px origin-left bg-accent" />
      </div>
    </section>
  );
};

export default Journey;
