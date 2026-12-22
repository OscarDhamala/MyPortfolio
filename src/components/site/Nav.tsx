import { MouseEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { List, Moon, Sun, X } from "@phosphor-icons/react";
import { NAV_LINKS, SECTION_IDS, SectionId } from "@/data/portfolioData";
import { useActiveSection } from "@/hooks/use-active-section";
import { useTheme } from "@/hooks/use-theme";
import { gsap, getLenis, onReady, prefersReducedMotion, scrollToId } from "@/lib/motion";
import PillLink from "@/components/site/PillLink";

const go = (id: SectionId, after?: () => void) => (e: MouseEvent) => {
  e.preventDefault();
  after?.();
  scrollToId(id);
};

const Nav = () => {
  const active = useActiveSection(SECTION_IDS);
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Partial<Record<SectionId, HTMLAnchorElement | null>>>({});
  const menuRef = useRef<HTMLDivElement>(null);

  // Entrance after the preloader, then hide on scroll down / reveal on scroll up.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const reduce = prefersReducedMotion();
    gsap.set(bar, { yPercent: reduce ? 0 : -120 });
    const off = onReady(() => gsap.to(bar, { yPercent: 0, duration: 1.2, ease: "expo.out", delay: 0.5 }));

    const lenis = getLenis();
    let hidden = false;
    const onScroll = ({ direction, scroll }: { direction: number; scroll: number }) => {
      const shouldHide = direction === 1 && scroll > 240;
      if (shouldHide === hidden) return;
      hidden = shouldHide;
      gsap.to(bar, { yPercent: shouldHide ? -130 : 0, duration: 0.7, ease: "expo.out" });
    };
    lenis?.on("scroll", onScroll);
    return () => {
      off();
      lenis?.off("scroll", onScroll);
    };
  }, []);

  // Slide the active indicator under the current link.
  useLayoutEffect(() => {
    const pill = pillRef.current;
    const link = linkRefs.current[active];
    if (!pill || !link) return;
    gsap.to(pill, {
      x: link.offsetLeft,
      width: link.offsetWidth,
      duration: prefersReducedMotion() ? 0 : 0.7,
      ease: "expo.out",
    });
  }, [active]);

  // Full-screen mobile menu choreography.
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      gsap.set(menu, { display: "flex" });
      gsap.fromTo(menu, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "expo.inOut" });
      gsap.fromTo(menu.querySelectorAll(".m-link"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: "expo.out", delay: 0.3 });
    } else {
      lenis?.start();
      gsap.to(menu, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.6,
        ease: "expo.inOut",
        onComplete: () => {
          gsap.set(menu, { display: "none" });
        },
      });
    }
  }, [open]);

  return (
    <>
      <header ref={barRef} className="fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-8 md:pt-5">
        <nav className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4" aria-label="Primary">
          <a href="#home" onClick={go("home")} className="flex items-center gap-3" aria-label="Oscar Dhamala, back to top">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-foreground font-mono text-xs font-semibold text-background">
              OD
            </span>
            <span className="hidden text-[15px] font-semibold tracking-tight sm:block">Oscar Dhamala</span>
          </a>

          <div className="glass relative hidden h-12 items-center rounded-full px-1.5 md:flex">
            <span ref={pillRef} aria-hidden="true" className="absolute left-0 top-1.5 h-9 w-0 rounded-full bg-foreground" />
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                ref={(el) => (linkRefs.current[link.id] = el)}
                href={`#${link.id}`}
                onClick={go(link.id)}
                aria-current={active === link.id ? "true" : undefined}
                className={`relative z-10 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-500 ${
                  active === link.id ? "text-background" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="glass grid h-11 w-11 place-items-center rounded-full transition-transform duration-500 ease-expo hover:rotate-45 active:scale-95"
            >
              {theme === "dark" ? <Sun size={18} weight="bold" /> : <Moon size={18} weight="bold" />}
            </button>
            <div className="hidden md:block">
              <PillLink href="#contact" onClick={go("contact")} label="Get in touch" size="md" />
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="glass grid h-11 w-11 place-items-center rounded-full md:hidden"
            >
              {open ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
            </button>
          </div>
        </nav>
      </header>

      <div
        ref={menuRef}
        className="fixed inset-0 z-30 hidden flex-col justify-end bg-background px-6 pb-10 pt-28 md:hidden"
        aria-hidden={!open}
      >
        <ul className="flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.id} className="overflow-hidden">
              <a
                href={`#${link.id}`}
                onClick={go(link.id, () => setOpen(false))}
                className={`m-link block text-[13vw] font-semibold leading-[1.05] tracking-[-0.04em] ${
                  active === link.id ? "text-accent" : ""
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <PillLink href="#contact" onClick={go("contact", () => setOpen(false))} label="Get in touch" />
        </div>
      </div>
    </>
  );
};

export default Nav;
