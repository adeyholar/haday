import { CHAIRMAN_SLOT_BODY, CHAIRMAN_SLOT_LABEL, NRSV_SLOT_BODY, NRSV_SLOT_LABEL, PUBLIC_TEXT_CREDIT } from "@/lib/public-reading";

export function PublicCredit() {
  return <p className="mt-4 text-xs leading-relaxed text-muted">{PUBLIC_TEXT_CREDIT}</p>;
}

export function ChairmanSlot() {
  return (
    <section className="mt-4 rounded-[var(--radius-md)] border border-dashed border-border bg-parchment p-4">
      <h2 className="text-sm font-semibold text-ink">{CHAIRMAN_SLOT_LABEL}</h2>
      <p className="mt-2 text-sm text-muted">{CHAIRMAN_SLOT_BODY}</p>
    </section>
  );
}

export function NrsvSlot() {
  return (
    <section className="mt-4 rounded-[var(--radius-md)] border border-dashed border-border bg-parchment p-4">
      <h2 className="text-sm font-semibold text-ink">{NRSV_SLOT_LABEL}</h2>
      <p className="mt-2 text-sm text-muted">{NRSV_SLOT_BODY}</p>
    </section>
  );
}
