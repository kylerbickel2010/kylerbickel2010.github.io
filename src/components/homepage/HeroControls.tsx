"use client";

import { useEffect, useRef } from "react";
import { Moon, Sun } from "lucide-react";
import type { HeroLightMode, Swatch } from "@/types";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface HeroControlsProps {
  swatches: Swatch[];
  fabric: number;
  onFabric: (index: number) => void;
  mode: HeroLightMode;
  onMode: (mode: HeroLightMode) => void;
  layout: "panel" | "compact";
  /** The room's catalogue total and where to customise it (panel only). `count` starts the count-up. */
  room?: { total: number; pieces: number; href: string; count: boolean };
  className?: string;
}

const modes: { id: HeroLightMode; label: string; Icon: typeof Sun }[] = [
  { id: "day", label: "Daylight", Icon: Sun },
  { id: "evening", label: "Evening", Icon: Moon },
];

/** Counts up to a price once `run` turns on (instantly with reduced motion). Screen readers get the final figure. */
function PriceCountUp({ value, run }: { value: number; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!run || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = formatPrice(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 1600, 1);
      el.textContent = formatPrice(Math.round(value * (1 - (1 - progress) ** 4)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, run]);

  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums" />
      <span className="sr-only">{formatPrice(value)}</span>
    </>
  );
}

/** Fabric + lighting controls that drive the live hero scene. */
export function HeroControls({ swatches, fabric, onFabric, mode, onMode, layout, room, className }: HeroControlsProps) {
  const swatchGroup = (
    <div role="radiogroup" aria-label="Sofa fabric" className="flex items-center gap-2">
      {swatches.map((swatch, index) => {
        const selected = index === fabric;
        return (
          <button
            key={swatch.name}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={swatch.name}
            title={swatch.name}
            onClick={() => onFabric(index)}
            className={cn(
              "relative grid size-8 place-items-center rounded-full transition-transform duration-300 ease-luxe hover:scale-105",
              layout === "compact" && "size-7",
            )}
          >
            <span
              className={cn(
                "absolute inset-0 rounded-full border transition-colors duration-300",
                selected ? "border-ink" : "border-transparent",
              )}
            />
            <span className="size-[calc(100%-8px)] rounded-full ring-1 ring-ink/10" style={{ backgroundColor: swatch.hex }} />
          </button>
        );
      })}
    </div>
  );

  const modeGroup = (
    <div role="radiogroup" aria-label="Lighting" className="flex rounded-full bg-sand/70 p-1">
      {modes.map(({ id, label, Icon }) => {
        const selected = id === mode;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            onClick={() => onMode(id)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-note font-semibold transition-colors duration-300",
              selected ? "bg-ivory text-ink shadow-[0_1px_2px_rgb(29_25_21/0.08)]" : "text-stone hover:text-ink",
            )}
          >
            <Icon aria-hidden strokeWidth={1.6} className="size-3.5" />
            <span className={cn(layout === "compact" && "sr-only")}>{label}</span>
          </button>
        );
      })}
    </div>
  );

  if (layout === "compact") {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-full border border-white/60 bg-ivory/75 py-1.5 pl-3 pr-1.5 shadow-soft backdrop-blur-xl",
          className,
        )}
      >
        {swatchGroup}
        {modeGroup}
      </div>
    );
  }

  return (
    <div className={cn("glass relative w-[300px] rounded-card border border-white/60 p-5", className)}>
      <span aria-hidden className="glare" />
      <div className="flex items-center justify-between">
        <p className="eyebrow text-stone">Live preview</p>
        <span className="flex items-center gap-2 text-caption font-medium text-stone">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-oak" />
            <span className="relative size-2 rounded-full bg-oak" />
          </span>
          Real-time 3D
        </span>
      </div>
      <div className="mt-5">
        <p className="text-ui font-semibold text-ink">
          Sorrento Sofa <span className="font-normal text-stone">· {swatches[fabric]?.name}</span>
        </p>
        <div className="mt-3">{swatchGroup}</div>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <p className="text-ui font-semibold text-ink">Lighting</p>
        {modeGroup}
      </div>
      {room && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="eyebrow text-stone">Everything you see</p>
          <div className="mt-2 flex items-baseline justify-between gap-4">
            <p className="font-display text-figure leading-none text-ink">
              <PriceCountUp value={room.total} run={room.count} />
            </p>
            <p className="text-caption text-stone">{room.pieces} pieces from the collection</p>
          </div>
          <Button href={room.href} size="sm" arrow className="btn-shine relative z-[3] mt-4 w-full">
            Make this room yours
          </Button>
        </div>
      )}
    </div>
  );
}
