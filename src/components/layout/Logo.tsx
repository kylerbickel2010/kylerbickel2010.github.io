import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface LogoProps {
  className?: string;
  tone?: "dark" | "light";
  onClick?: () => void;
}

/** Wordmark: DREAMROOM in the display serif; it lifts off the page on hover. */
export function Logo({ className, tone = "dark", onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="DreamRoom — home"
      className={cn("group inline-flex items-start leading-none", tone === "dark" ? "text-ink" : "text-ivory", className)}
    >
      <span className="lift-link font-display text-title tracking-[0.06em]">DREAMROOM</span>
    </Link>
  );
}
