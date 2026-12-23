import { useEffect, useRef } from "react";
import {
  ArrowUp,
  GithubLogo,
  LinkedinLogo,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { EMAIL, SOCIAL } from "@/data/portfolioData";
import {
  SplitText,
  gsap,
  prefersReducedMotion,
  scrollToId,
} from "@/lib/motion";

const SOCIALS = [
  { label: "LinkedIn", href: SOCIAL.linkedin, Icon: LinkedinLogo },
  { label: "GitHub", href: SOCIAL.github, Icon: GithubLogo },
  { label: "WhatsApp", href: SOCIAL.whatsapp, Icon: WhatsappLogo },
];

const Contact = () => {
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
        split = new SplitText(".c-title", {
          type: "chars,lines",
          linesClass: "line-mask",
        });
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: "top 55%" } })
          .from(split.chars, {
            yPercent: 120,
            rotate: 8,
            duration: 1.3,
            stagger: 0.025,
            ease: "expo.out",
          })
          .from(
            ".c-fade",
            { y: 30, opacity: 0, duration: 1, stagger: 0.08, ease: "expo.out" },
            "-=0.9",
          )
          .from(
            ".c-underline",
            { scaleX: 0, duration: 1.2, ease: "expo.inOut" },
            "-=0.9",
          )
          // The signature is "written" left to right by sweeping a soft mask edge.
          .fromTo(
            ".c-sig",
            { "--sig": -12 },
            { "--sig": 112, duration: 2.4, ease: "power2.inOut" },
            "-=0.5",
          );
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
      id="contact"
      className="relative flex min-h-[100dvh] flex-col overflow-x-clip"
    >
      <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center gap-4 px-5 pb-8 pt-10 md:px-8 lg:py-[clamp(1.5rem,5dvh,3.5rem)]">
        <div
          data-blob="contact-mobile"
          data-blob-scale="0.8"
          data-blob-ring="1"
          data-blob-amp="0.34"
          className="aspect-square w-[min(44vw,24dvh)] self-end lg:hidden [@media(max-height:760px)]:hidden"
        />

        <div className="relative z-10 flex flex-col gap-[clamp(1rem,3dvh,2.5rem)] lg:max-w-[66%]">
          <h2 className="c-title text-[clamp(3rem,min(10vw,14dvh),10rem)] font-semibold leading-[0.92] tracking-[-0.06em]">
            Let's build something.
          </h2>

          <p className="c-fade max-w-[44ch] text-lg leading-relaxed text-muted-foreground md:text-xl">
            Open to freelance projects, full-stack roles and interesting
            problems. I usually reply within a day.
          </p>

          <div className="c-fade">
            <a
              href={`mailto:${EMAIL}`}
              className="group relative inline-block pb-2 text-[clamp(1.35rem,3.6vw,3rem)] font-medium tracking-[-0.03em]"
            >
              <span className="transition-colors duration-500 group-hover:text-accent">
                {EMAIL}
              </span>
              <span
                aria-hidden="true"
                className="c-underline absolute inset-x-0 bottom-0 h-[2px] origin-left bg-accent transition-transform duration-700 ease-expo group-hover:scale-x-[0.2]"
              />
            </a>
          </div>

          <ul className="c-fade flex flex-wrap gap-3">
            {SOCIALS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full border border-foreground/15 px-5 text-sm font-medium transition-colors duration-300 hover:border-foreground hover:bg-foreground hover:text-background active:scale-[0.97]"
                >
                  <Icon size={18} weight="fill" />
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <p
            aria-label="Signed, Oscar Dhamala"
            className="c-sig -ml-1 w-fit select-none whitespace-nowrap px-3 py-2 font-signature text-[clamp(3rem,min(7.5vw,10dvh),7rem)] font-normal leading-[1.15] text-foreground/90 signature-ink -rotate-[4deg]"
          >
            <span aria-hidden="true">Oscar Dhamala</span>
          </p>
        </div>

        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 items-center justify-end lg:flex">
          <div
            data-blob="contact"
            data-blob-scale="0.9"
            data-blob-ring="1"
            data-blob-amp="0.3"
            className="aspect-square w-[min(44vw,620px)] translate-x-[18%]"
          />
        </div>
      </div>

      <footer className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-6 border-t border-foreground/10 px-5 py-6 text-sm text-muted-foreground md:px-8">
        <span>&copy; {new Date().getFullYear()} Oscar Dhamala</span>
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("home");
          }}
          className="group inline-flex items-center gap-2 transition-colors hover:text-foreground"
        >
          Back to top
          <ArrowUp
            size={14}
            weight="bold"
            className="transition-transform duration-500 ease-expo group-hover:-translate-y-1"
          />
        </a>
      </footer>
    </section>
  );
};

export default Contact;
