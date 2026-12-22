import { AnchorHTMLAttributes, ReactNode } from "react";

interface PillLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  label: string;
  icon?: ReactNode;
  variant?: "solid" | "ghost";
  size?: "md" | "lg";
}

/**
 * Pill CTA. Hover sweeps an accent fill up from the bottom while the label rolls,
 * so the press target always confirms the hover. Label stays on one line.
 */
const PillLink = ({
  label,
  icon,
  variant = "solid",
  size = "lg",
  className,
  ...rest
}: PillLinkProps) => {
  const base =
    "group relative isolate inline-flex shrink-0 items-center gap-3 overflow-hidden whitespace-nowrap rounded-full font-medium transition-[transform,color,border-color] duration-500 ease-expo active:scale-[0.97]";
  const sizes = size === "lg" ? "h-14 px-7 text-[15px]" : "h-11 px-5 text-sm";
  const variants =
    variant === "solid"
      ? "bg-foreground text-background hover:text-accent-foreground"
      : "border border-foreground/20 text-foreground hover:border-transparent hover:text-background";
  const fill = variant === "solid" ? "bg-accent" : "bg-foreground";

  return (
    <a className={`${base} ${sizes} ${variants} ${className ?? ""}`} {...rest}>
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 translate-y-[101%] rounded-full ${fill} transition-transform duration-500 ease-expo group-hover:translate-y-0`}
      />
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-expo group-hover:translate-y-0"
        >
          {label}
        </span>
      </span>
      {icon && (
        <span className="relative transition-transform duration-500 ease-expo group-hover:rotate-[-45deg]">
          {icon}
        </span>
      )}
    </a>
  );
};

export default PillLink;
