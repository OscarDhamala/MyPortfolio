import { PointerEvent, useEffect, useRef } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { PROJECTS } from "@/data/portfolioData";
import { gsap, isCoarsePointer, prefersReducedMotion } from "@/lib/motion";
import PillLink from "@/components/site/PillLink";

/** Screenshot that tilts toward the pointer, with a light sheen following it. */
const TiltShot = ({ src, alt }: { src: string; alt: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || isCoarsePointer() || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, { rotateY: px * 10, rotateX: py * -8, duration: 0.8, ease: "power3.out", transformPerspective: 1200 });
    gsap.to(sheenRef.current, { opacity: 1, x: px * 120, y: py * 80, duration: 0.8, ease: "power3.out" });
  };
  const onLeave = () => {
    gsap.to(ref.current, { rotateY: 0, rotateX: 0, duration: 1.2, ease: "elastic.out(1, 0.5)" });
    gsap.to(sheenRef.current, { opacity: 0, duration: 0.6 });
  };

  return (
    <div onPointerMove={onMove} onPointerLeave={onLeave} className="relative h-full w-full">
      <div ref={ref} className="relative h-full w-full overflow-hidden rounded-[20px] border border-foreground/10 bg-background will-change-transform">
        <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1/4 opacity-0 [background:radial-gradient(circle_at_center,hsl(0_0%_100%/0.22),transparent_45%)]"
        />
      </div>
    </div>
  );
};

const Work = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".w-head", { y: 60, opacity: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: root, start: "top 70%" } });

      // Sticky stack: each card recedes as the next one slides over it.
      const cards = gsap.utils.toArray<HTMLElement>(".w-card");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card.querySelector(".w-inner"), {
          scale: 0.9,
          opacity: 0.35,
          filter: "blur(4px)",
          ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top 15%", scrub: true },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} id="work" className="relative mx-auto max-w-[1400px] px-5 pt-28 md:px-8 md:pt-40">
      <div className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-5">
          <p className="w-head font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Selected work</p>
          <h2 className="w-head text-[clamp(2.5rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
            Things I've shipped.
          </h2>
        </div>
        <div data-blob="work" data-blob-scale="0.9" data-blob-ring="1" data-blob-amp="0.3" className="hidden h-32 w-32 shrink-0 md:block" />
      </div>

      <div className="mt-12 md:mt-20">
        {PROJECTS.map((project, i) => (
          <div key={project.id} className="w-card sticky pb-6" style={{ top: `calc(6rem + ${i * 1.25}rem)` }}>
            <article className="w-inner grid origin-top grid-cols-1 gap-8 rounded-[28px] border border-foreground/10 bg-card p-4 shadow-[0_40px_80px_-40px_hsl(var(--foreground)/0.25)] md:grid-cols-12 md:p-5 lg:min-h-[min(72dvh,640px)]">
              <div className="aspect-[16/10] md:col-span-8 md:aspect-auto">
                <TiltShot src={project.image} alt={`${project.name} product screenshot`} />
              </div>
              <div className="flex flex-col gap-6 px-2 pb-4 md:col-span-4 md:px-3 md:py-6">
                <div className="flex flex-col gap-2">
                  <h3 className="text-4xl font-semibold tracking-[-0.045em] md:text-5xl">{project.name}</h3>
                  <p className="text-base text-accent">{project.tagline}</p>
                </div>
                <p className="text-[15px] leading-relaxed text-muted-foreground">{project.description}</p>
                <ul className="flex flex-wrap gap-2">
                  {project.tags.slice(0, 5).map((tag) => (
                    <li key={tag} className="rounded-full border border-foreground/15 px-3 py-1.5 font-mono text-[11px] text-muted-foreground">
                      {tag}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-2">
                  <PillLink
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    label="Visit project"
                    size="md"
                    aria-label={`Visit ${project.name}`}
                    icon={<ArrowUpRight size={16} weight="bold" />}
                  />
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Work;
