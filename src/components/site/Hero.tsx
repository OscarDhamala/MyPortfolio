import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  GithubLogo,
  LinkedinLogo,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { CV_PATH, HERO, SOCIAL } from "@/data/portfolioData";
import {
  ScrollTrigger,
  gsap,
  onReady,
  prefersReducedMotion,
} from "@/lib/motion";
import PillLink from "@/components/site/PillLink";

const HERO_SOCIALS = [
  { label: "LinkedIn", href: SOCIAL.linkedin, Icon: LinkedinLogo },
  { label: "GitHub", href: SOCIAL.github, Icon: GithubLogo },
  { label: "WhatsApp", href: SOCIAL.whatsapp, Icon: WhatsappLogo },
];

const Hero = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.set(".h-line", { yPercent: 110, rotate: 3 });
      gsap.set(".h-fade", { autoAlpha: 0, y: 24 });

      // Depth on exit: copy drifts up slower than the page and dims.
      gsap.to(".h-copy", {
        yPercent: -18,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, root);

    // Hierarchy: headline lands first, supporting copy and CTAs follow.
    const off = onReady(() => {
      if (reduce) return;
      ctx.add(() => {
        gsap
          .timeline({ delay: 0.25 })
          .to(".h-line", {
            yPercent: 0,
            rotate: 0,
            duration: 1.4,
            stagger: 0.12,
            ease: "expo.out",
          })
          .to(
            ".h-fade",
            {
              autoAlpha: 1,
              y: 0,
              duration: 1.1,
              stagger: 0.08,
              ease: "expo.out",
            },
            "-=1",
          );
      });
    });

    return () => {
      off();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="home"
      className="relative mx-auto grid min-h-[100dvh] max-w-[1400px] grid-cols-1 gap-6 px-5 pb-12 pt-24 md:px-8 lg:grid-cols-12 lg:items-center lg:pb-16"
    >
      {/* Blob anchor: the 3D scene docks here while the hero is active. */}
      <div className="relative order-first flex items-center justify-center lg:order-last lg:col-span-5 lg:h-full">
        <div
          data-blob="home"
          data-blob-scale="0.95"
          data-blob-ring="1"
          data-blob-amp="0.28"
          className="aspect-square w-[min(68vw,340px)] lg:w-full lg:max-w-[560px]"
        />
      </div>

      <div className="h-copy flex flex-col gap-7 lg:col-span-7">
        <p className="h-fade font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Oscar Dhamala
        </p>

        <h1 className="text-[clamp(3.1rem,8.4vw,8.25rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
          {HERO.headline.map((line, i) => (
            <span key={line} className="line-mask">
              <span
                className={`h-line block origin-bottom-left ${i === HERO.headline.length - 1 ? "text-accent" : ""}`}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        <p className="h-fade max-w-[42ch] text-lg leading-relaxed text-muted-foreground md:text-xl">
          {HERO.body}
        </p>

        <div className="h-fade flex flex-wrap items-center gap-3">
          <PillLink
            href={CV_PATH}
            target="_blank"
            rel="noopener noreferrer"
            label="View CV"
            icon={<ArrowUpRight size={18} weight="bold" />}
          />
          <ul className="flex items-center gap-2" aria-label="Social profiles">
            {HERO_SOCIALS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="group relative isolate grid h-14 w-14 place-items-center overflow-hidden rounded-full border border-foreground/20 text-foreground transition-[border-color,color,transform] duration-500 ease-expo hover:border-transparent hover:text-background active:scale-[0.95]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 scale-0 rounded-full bg-foreground transition-transform duration-500 ease-expo group-hover:scale-100"
                  />
                  <Icon size={20} weight="fill" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Hero;

// Keeps ScrollTrigger measurements correct once webfonts change line heights.
if (typeof document !== "undefined") {
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
