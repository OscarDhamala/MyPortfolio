import { useEffect, useRef } from "react";
import { ABOUT } from "@/data/portfolioData";
import { SplitText, gsap, prefersReducedMotion } from "@/lib/motion";

const About = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    let split: SplitText | null = null;
    let cancelled = false;
    const ctx = gsap.context(() => undefined, root);
    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        // Storytelling: the statement "reads itself" at the pace of the scroll.
        split = new SplitText(".a-statement", { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: {
              trigger: ".a-statement",
              start: "top 78%",
              end: "bottom 45%",
              scrub: true,
            },
          },
        );

        // Portrait opens like an aperture, with the photo settling inside the frame.
        gsap.fromTo(
          ".a-frame",
          { clipPath: "inset(18% 22% 18% 22% round 28px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 28px)",
            ease: "none",
            scrollTrigger: {
              trigger: ".a-frame",
              start: "top 90%",
              end: "center 55%",
              scrub: true,
            },
          },
        );
        gsap.fromTo(
          ".a-photo",
          { scale: 1.18, transformOrigin: "50% 0%" },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".a-frame",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );

        gsap.from(".a-fact", {
          y: 40,
          opacity: 0,
          duration: 1.1,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: { trigger: ".a-facts", start: "top 85%" },
        });
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
      split?.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="about"
      aria-label="About"
      className="relative mx-auto max-w-[1400px] px-5 py-28 md:px-8 md:py-40"
    >
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7 lg:pt-10">
          <p className="a-statement text-[clamp(1.75rem,3.4vw,3.25rem)] font-medium leading-[1.12] tracking-[-0.035em]">
            {ABOUT.statement}
          </p>

          <dl className="a-facts mt-16 grid grid-cols-1 gap-8 border-t border-foreground/10 pt-8 sm:grid-cols-3">
            {ABOUT.facts.map((fact) => (
              <div key={fact.value} className="a-fact flex flex-col gap-2">
                <dt className="text-3xl font-semibold tracking-[-0.04em] md:text-4xl">
                  {fact.value}
                </dt>
                <dd className="max-w-[24ch] text-sm leading-relaxed text-muted-foreground">
                  {fact.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative lg:col-span-4 lg:col-start-9">
          <div className="a-frame relative aspect-[4/5] overflow-hidden rounded-[28px] bg-card">
            <img
              src="/media/portrait.jpg"
              alt="Oscar Dhamala smiling at a cafe table with his laptop"
              loading="lazy"
              decoding="async"
              width={1600}
              height={1278}
              className="a-photo absolute inset-0 h-full w-full object-cover object-[52%_0%]"
            />
          </div>
          {/* The blob tucks against the portrait's corner here. */}
          <div
            data-blob="about"
            data-blob-scale="1"
            data-blob-ring="0"
            data-blob-amp="0.2"
            className="absolute -bottom-10 -left-10 h-36 w-36 md:-left-16 md:h-44 md:w-44"
          />
        </div>
      </div>
    </section>
  );
};

export default About;
