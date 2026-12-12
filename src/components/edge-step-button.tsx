/** Previous and next controls that stay visible, and focusable, at the end of a range. */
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
  return (
    <span className={`group relative inline-flex ${className}`}>
      <button
        type="button"
        className={`inline-flex size-11 items-center justify-center text-sm font-semibold text-ink ${
          blocked ? "rounded-[var(--radius-md)] border border-ink/40" : ""
        }`}
        aria-label={label}
        aria-disabled={blocked}
        tabIndex={0}
        onClick={() => {
          if (blocked) return;
          onStep();
        }}
      >
        {glyph}
      </button>
      {blocked ? (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-sm)] bg-ink px-2 py-1 text-xs font-semibold text-parchment group-hover:block group-focus-within:block"
        >
          {blockedTip}
        </span>
      ) : null}
    </span>
  );
}
