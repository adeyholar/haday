import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Previous and next controls. A blocked arrow is a faded ink glyph, and its tip is drawn on the body so a scrolling row cannot clip it. */
export function EdgeStepButton({
  label,
  glyph,
  blocked,
  blockedTip,
  onStep,
  className = "",
}: {
  label: string;
  glyph: string;
  blocked: boolean;
  blockedTip: string;
  onStep: () => void;
  className?: string;
}) {
  const tipId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const [box, setBox] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  function place() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setBox({ left: rect.left + rect.width / 2, top: rect.top });
  }

  function show() {
    if (!blocked) return;
    place();
  }

  function hide() {
    setBox(null);
  }

  return (
    <span className={`inline-flex ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        className={`inline-flex size-11 items-center justify-center text-sm font-semibold ${blocked ? "text-ink/40" : "text-ink"}`}
        aria-label={label}
        aria-disabled={blocked}
        aria-describedby={blocked ? tipId : undefined}
        tabIndex={0}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={() => {
          if (blocked) return;
          onStep();
        }}
      >
        {glyph}
      </button>
      {blocked && mounted
        ? createPortal(
            <span
              id={tipId}
              role="tooltip"
              className={
                box
                  ? "pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-[var(--radius-sm)] bg-ink px-2 py-1 text-xs font-semibold text-parchment"
                  : "sr-only"
              }
              style={box ? { left: box.left, top: box.top - 8 } : undefined}
            >
              {blockedTip}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}
