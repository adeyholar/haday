import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { GRAMMAR_PATH, SCRIPTURE_PATH, TERM_ONE_TITLE, TERM_TWO_TITLE } from "@/lib/path-names";
import { isDemoAccount } from "@/lib/demo-account";
import { createDemoAccount, getAdminStatus, getMailerStatus, issuePasswordReset, listLegacyBrokerAccounts, listPendingResets, listRoster, removeUser, revokeAllPasswordResets, revokePasswordReset, type LegacyBrokerAccount, type PendingReset, type RosterPerson } from "@/lib/admin";
import { setLearnerPath } from "@/lib/learner-path";
import { ParadigmLevelControl } from "@/components/paradigms/level-control";
import { listParadigmLevels, type RosterLevel } from "@/lib/paradigms/progress";
import { listVisits, countryLabel, type VisitStats } from "@/lib/visits";
import {
  IDEA_AREA_LABEL,
  IDEA_STATUS_LABEL,
  IDEA_STATUSES,
  listIdeaInbox,
  reviewIdea,
  type Idea,
  type IdeaStatus,
} from "@/lib/ideas";

export const Route = createFileRoute("/admin")({ component: AdminGate });

function AdminGate() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname !== "/admin") return <Outlet />;
  return <AdminPage />;
}

function fmt(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function shortId(id: string): string {
  return id.replace(/-/g, "").slice(0, 6);
}

function AdminPage() {
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [people, setPeople] = useState<RosterPerson[] | null>(null);
  const [resets, setResets] = useState<PendingReset[]>([]);
  const [visits, setVisits] = useState<VisitStats | null>(null);
  const [ideas, setIdeas] = useState<Idea[] | null>(null);
  const [mailer, setMailer] = useState<{ configured: boolean } | null>(null);
  const [legacy, setLegacy] = useState<{ count: number; accounts: LegacyBrokerAccount[] } | null>(null);
  const [paradigmLevels, setParadigmLevels] = useState<RosterLevel[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const status = await getAdminStatus();
        if (cancelled) return;
        setAdmin(status.admin);
        if (!status.admin) return;
        const [rowsR, trafficR, inboxR, pendingR, mailerR, legacyR, levelsR] = await Promise.allSettled([
          listRoster(),
          listVisits(),
          listIdeaInbox(),
          listPendingResets(),
          getMailerStatus(),
          listLegacyBrokerAccounts(),
          listParadigmLevels(),
        ]);
        if (cancelled) return;
        if (rowsR.status === "fulfilled") setPeople(rowsR.value);
        else setError(rowsR.reason instanceof Error ? rowsR.reason.message : "Could not load roster.");
        if (trafficR.status === "fulfilled") setVisits(trafficR.value);
        if (inboxR.status === "fulfilled") setIdeas(inboxR.value);
        else setIdeas([]);
        if (pendingR.status === "fulfilled") setResets(pendingR.value);
        if (mailerR.status === "fulfilled") setMailer(mailerR.value);
        if (legacyR.status === "fulfilled") setLegacy(legacyR.value);
        if (levelsR.status === "fulfilled") setParadigmLevels(levelsR.value);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load roster.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <Panel>
        <h1 className="font-display text-3xl font-bold text-ink">Class roster</h1>
        <p className="mt-2 text-sm text-danger">{error}</p>
      </Panel>
    );
  }

  if (admin === false) {
    return (
      <Panel>
        <h1 className="font-display text-3xl font-bold text-ink">Class roster</h1>
        <p className="mt-3 text-sm text-muted">
          This page is only for the course owner. Classmates cannot see who else signed in.
        </p>
        <p className="mt-3 text-sm">
          <Link to="/" className="font-semibold text-primary">
            Back home
          </Link>
        </p>
      </Panel>
    );
  }

  if (admin === null || people === null) {
    return (
      <Panel>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">HaDay · Owner</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">Class roster</h1>
        <p className="mt-3 text-sm text-muted">Loading sign-ins…</p>
      </Panel>
    );
  }

  const anon = visits?.recentAnon ?? [];

  return (
    <>
      <Panel className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">HaDay · Owner</p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-ink">Class roster</h1>
          <RosterWidth />
        </div>
        <p className="mt-3 max-w-prose text-sm text-muted">
          {people.length} account{people.length === 1 ? "" : "s"}. Name and email come from sign-in.
          Last login is the most recent session; last study is when they saved progress.
          Email accounts stay waiting until they open the confirmation mail.
          Path is next to the name. Press the roster and drag with the mouse to slide from one end to the other. Only you can move an account. A student cannot switch paths.
        </p>
        <p className="mt-2 max-w-prose text-sm text-muted">
          {mailer?.configured
            ? "Email reset sends the hour-long link to that classmate. Copy stays as a backup if nothing arrives."
            : "This host is not sending mail yet. Email reset still creates a link you can copy until a mailer key is on Azure or Vercel."}{" "}
          <Link to="/admin/blogs" className="font-semibold text-primary">
            Blogs desk
          </Link>
          {" — "}
          write a public post without a code change.{" "}
          <Link to="/admin/use" className="font-semibold text-primary">
            What the class uses
          </Link>
          {" — "}
          where people open pages, and what they practice most.{" "}
          <Link to="/admin/voice" className="font-semibold text-primary">
            Voice bank
          </Link>
          {" — "}
          record class lemmas for Alive Pet and Listen.{" "}
          <Link to="/finder" className="font-semibold text-primary">
            Tanakh cards
          </Link>
          {" — "}
          deal a grammar flashcard deck from the whole text.
        </p>
      </Panel>

      {legacy && (
        <Panel className="mb-4">
          <h2 className="font-display text-2xl font-bold text-ink">Old Grok sign-ins</h2>
          <p className="mt-2 text-sm text-muted">
            {legacy.count} account {legacy.count === 1 ? "row" : "rows"} with provider grok-google or grok-x.
            Sign-in no longer uses those. Owner only.
          </p>
          {legacy.count > 0 && (
            <ul className="mt-3 grid gap-2">
              {legacy.accounts.map((row) => (
                <li key={`${row.providerId}-${row.userId}`} className="text-sm text-ink">
                  <span className="font-semibold">{row.name}</span>
                  <span className="text-muted"> · {row.email}</span>
                  <span className="text-muted"> · {row.providerId}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}

      <ResetInbox resets={resets} mailerOn={Boolean(mailer?.configured)} onChange={setResets} />

      <IdeaInventory ideas={ideas ?? []} onChange={setIdeas} />

      {visits && (
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Unique browsers" value={String(visits.unique)} />
          <Stat label="Did not sign in" value={String(visits.anonymous)} />
          <Stat label="Signed in later" value={String(visits.signedIn)} />
          <Stat label="Page hits" value={String(visits.hits)} />
        </div>
      )}

      <Panel className="mb-4">
        <h2 className="font-display text-2xl font-bold text-ink">Visitors who did not sign in</h2>
        <p className="mt-1 text-sm text-muted">
          Anonymous browsers on the login page or the site. No names or emails — a cookie id only.
          Country is from the visitor’s IP on Azure (filled on the next visit if it was blank). Owner-only.
        </p>
        {(visits?.countries.length ?? 0) > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {visits!.countries.map((c) => (
              <li
                key={c.code}
                className="rounded-[var(--radius-md)] bg-surface px-2.5 py-1 text-sm text-ink shadow-[var(--shadow-border)]"
              >
                <span className="font-semibold">{countryLabel(c.code) || c.code}</span>
                <span className="ms-1.5 tabular-nums text-muted">{c.n}</span>
              </li>
            ))}
          </ul>
        )}
        {anon.length === 0 ? (
          <p className="mt-3 text-sm text-muted">None yet. New visits to the login page will show here.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {anon.map((v) => (
              <li key={v.id} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="font-semibold text-ink">Visitor {shortId(v.id)}</span>
                  <span className="ms-2 text-muted">
                    {countryLabel(v.country) || "country unknown"}
                    {v.device ? ` · ${v.device}` : ""}
                    {` · ${v.lastPath}`}
                    {` · ${v.hits} hit${v.hits === 1 ? "" : "s"}`}
                  </span>
                </span>
                <span className="shrink-0 whitespace-nowrap text-muted">{fmt(v.lastSeen)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <DemoAccountPanel
        onCreated={() => {
          void listRoster()
            .then((rows) => setPeople(rows))
            .catch(() => undefined);
        }}
      />

      <RosterSlide>
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Path</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Signed up</th>
              <th className="px-4 py-3 font-semibold">Last login</th>
              <th className="px-4 py-3 font-semibold">Last study</th>
              <th className="px-4 py-3 font-semibold tabular-nums">Streak</th>
              <th className="px-4 py-3 font-semibold">Mail</th>
              <th className="px-4 py-3 font-semibold">Reset</th>
              <th className="px-4 py-3 font-semibold">Level</th>
              <th className="px-4 py-3 font-semibold">Remove</th>
            </tr>
          </thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-medium text-ink">
                  <span>{p.name || "—"}</span>
                  {isDemoAccount({ name: p.name, email: p.email }) ? (
                    <span className="ms-2 rounded-full bg-surface px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-primary">
                      Demo
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <PathSwitch
                    person={p}
                    onChanged={(id, path) =>
                      setPeople((cur) => (cur ?? []).map((row) => (row.id === id ? { ...row, path } : row)))
                    }
                  />
                </td>
                <td className="px-4 py-3 text-muted">
                  <span className="block">{p.email || "—"}</span>
                  <span className="mt-0.5 block text-xs text-subtle">{signInLabel(p)}</span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-muted">{fmt(p.signedUp)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-muted">{fmt(p.lastLogin)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-muted">{fmt(p.lastStudy)}</td>
                <td className="px-4 py-3 tabular-nums text-ink">{p.streak}d</td>
                <td className="px-4 py-3 whitespace-nowrap text-muted">
                  {p.hasPassword ? (p.emailVerified ? "Confirmed" : "Waiting") : "OAuth"}
                </td>
                <td className="px-4 py-3">
                  <IssueReset
                    person={p}
                    mailerOn={Boolean(mailer?.configured)}
                    onIssued={(reset) => {
                      setResets((cur) => [reset, ...cur.filter((r) => r.email !== reset.email)]);
                    }}
                  />
                </td>
                <td className="px-4 py-3">
                  <ParadigmLevelControl
                    userId={p.id}
                    level={paradigmLevels?.find((row) => row.userId === p.id)?.level ?? null}
                  />
                </td>
                <td className="px-4 py-3">
                  <RemoveAccount
                    person={p}
                    onRemoved={(id) => setPeople((cur) => (cur ?? []).filter((row) => row.id !== id))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </RosterSlide>
    </>
  );
}

const DEMO_SHOWN_MS = 10 * 60 * 1000;

function DemoAccountPanel({ onCreated }: { onCreated: () => void }) {
  const [label, setLabel] = useState("Reviewer");
  const [path, setPath] = useState<"bbh" | "iibs">("bbh");
  const [term, setTerm] = useState<1 | 2>(1);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [copied, setCopied] = useState<"email" | "password" | null>(null);
  const [card, setCard] = useState<{ email: string; name: string; password: string } | null>(null);
  const pending = useRef<string | null>(null);
  const cardRef = useRef(card);
  cardRef.current = card;

  useEffect(() => {
    if (!card) return;
    const timer = window.setTimeout(() => setCard(null), DEMO_SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [card]);

  useEffect(() => {
    return () => {
      cardRef.current = null;
      setCard(null);
    };
  }, []);

  function closeCard() {
    cardRef.current = null;
    setCard(null);
    setCopied(null);
  }

  async function copyValue(which: "email" | "password", value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      window.setTimeout(() => setCopied((cur) => (cur === which ? null : cur)), 2000);
    } catch {
      setCopied(null);
      setNote("Select the box and copy it.");
    }
  }

  async function create() {
    if (busy || pending.current) return;
    const requestId = crypto.randomUUID();
    pending.current = requestId;
    setBusy(true);
    setNote(null);
    try {
      const result = await createDemoAccount({
        data: {
          label,
          path,
          term: path === "bbh" ? term : 1,
          requestId,
        },
      });
      if (!result.ok) {
        setNote(result.reason);
        return;
      }
      setCard({ email: result.email, name: result.name, password: result.password });
      onCreated();
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Could not create that demo account.");
    } finally {
      pending.current = null;
      setBusy(false);
    }
  }

  return (
    <Panel className="mb-4">
      <h2 className="font-display text-2xl font-bold text-ink">Demo account</h2>
      <p className="mt-1 max-w-prose text-sm text-muted">
        A reviewer can sign in without a confirmation email and without the sign-up check.
        The password is shown once. Remove the row when the review is done.
      </p>
      {card ? (
        <div className="mt-4 rounded-[var(--radius-md)] bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
          <p className="font-semibold text-ink">{card.name}</p>
          <p className="mt-1 text-sm text-muted">Shown once. Close this and it is gone.</p>
          <DemoSecret label="Email" value={card.email} copied={copied === "email"} onCopy={() => void copyValue("email", card.email)} />
          <DemoSecret
            label="Password"
            value={card.password}
            copied={copied === "password"}
            onCopy={() => void copyValue("password", card.password)}
          />
          <button
            type="button"
            className="mt-3 min-h-11 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-primary shadow-[var(--shadow-border)]"
            onClick={closeCard}
          >
            Close
          </button>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Label
            <input
              value={label}
              maxLength={30}
              autoComplete="off"
              className="min-h-12 rounded-[var(--radius-md)] bg-card px-3 text-sm font-normal text-ink shadow-[var(--shadow-border)]"
              onChange={(event) => setLabel(event.target.value)}
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Path
            <select
              value={path}
              className="min-h-12 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-ink shadow-[var(--shadow-border)]"
              onChange={(event) => setPath(event.target.value === "iibs" ? "iibs" : "bbh")}
            >
              <option value="bbh">{GRAMMAR_PATH.title}</option>
              <option value="iibs">{SCRIPTURE_PATH.title}</option>
            </select>
          </label>
          {path === "bbh" ? (
            <label className="grid gap-1 text-sm font-semibold text-ink">
              Semester
              <select
                value={String(term)}
                className="min-h-12 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-ink shadow-[var(--shadow-border)]"
                onChange={(event) => setTerm(event.target.value === "2" ? 2 : 1)}
              >
                <option value="1">{TERM_ONE_TITLE}</option>
                <option value="2">{TERM_TWO_TITLE}</option>
              </select>
            </label>
          ) : null}
          <div className="flex items-end">
            <button
              type="button"
              disabled={busy}
              className="min-h-11 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-primary shadow-[var(--shadow-border)] disabled:opacity-60"
              onClick={() => void create()}
            >
              {busy ? "Creating…" : "Create demo account"}
            </button>
          </div>
        </div>
      )}
      {note ? <p className="mt-3 text-sm text-danger">{note}</p> : null}
    </Panel>
  );
}

function DemoSecret({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="mt-3 grid gap-1">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <input
          readOnly
          value={value}
          aria-label={label}
          autoComplete="off"
          spellCheck={false}
          className="min-h-12 min-w-0 flex-1 rounded-[var(--radius-md)] bg-card px-3 font-mono text-sm text-ink shadow-[var(--shadow-border)]"
        />
        <button
          type="button"
          className="min-h-11 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-primary shadow-[var(--shadow-border)]"
          onClick={onCopy}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function RosterSlide({ children }: { children: ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; left: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const [span, setSpan] = useState({ full: 0, view: 0 });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const read = () => setSpan({ full: el.scrollWidth, view: el.clientWidth });
    read();
    const obs = new ResizeObserver(read);
    obs.observe(el);
    const child = el.firstElementChild;
    if (child) obs.observe(child);
    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return;
      if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      el.scrollLeft += delta;
      const rail = bar.current;
      if (rail && rail.scrollLeft !== el.scrollLeft) rail.scrollLeft = el.scrollLeft;
      event.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      obs.disconnect();
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  function follow(source: HTMLDivElement, dest: HTMLDivElement | null) {
    if (!dest || dest.scrollLeft === source.scrollLeft) return;
    dest.scrollLeft = source.scrollLeft;
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("button, a, input, textarea, select, label")) return;
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    drag.current = { id: event.pointerId, x: event.clientX, left: el.scrollLeft };
    setGrabbing(true);
    el.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const start = drag.current;
    const el = scroller.current;
    if (!start || !el || start.id !== event.pointerId) return;
    el.scrollLeft = start.left - (event.clientX - start.x);
    follow(el, bar.current);
  }

  function end(event: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    drag.current = null;
    setGrabbing(false);
    const el = scroller.current;
    if (el?.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
  }

  const overflows = span.full > span.view + 1;

  return (
    <div>
      <div
        ref={scroller}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onScroll={() => {
          const el = scroller.current;
          if (el) follow(el, bar.current);
        }}
        className={`roster-hide-bar overflow-x-auto rounded-[var(--radius-xl)] bg-card shadow-[var(--shadow-border)] ${grabbing ? "cursor-grabbing select-none" : overflows ? "cursor-grab" : ""}`}
      >
        {children}
      </div>
      {overflows ? (
        <div
          ref={bar}
          onScroll={() => follow(bar.current!, scroller.current)}
          aria-label="Slide the roster sideways"
          className="sticky z-10 overflow-x-scroll bg-card"
          style={{ bottom: "calc(var(--nav-h) + 0.25rem)", height: 18 }}
        >
          <div style={{ width: span.full, height: 1 }} />
        </div>
      ) : null}
    </div>
  );
}

function RosterWidth() {
  const [wide, setWide] = useState(false);

  useEffect(() => {
    setWide(window.localStorage.getItem("haday-admin-wide") === "1");
  }, []);

  function choose(next: boolean) {
    setWide(next);
    window.localStorage.setItem("haday-admin-wide", next ? "1" : "0");
    window.dispatchEvent(new Event("haday-admin-wide"));
  }

  return (
    <div className="flex rounded-[var(--radius-md)] bg-surface p-1 shadow-[var(--shadow-border)]" role="group" aria-label="Page width">
      <button
        type="button"
        aria-pressed={!wide}
        className={`min-h-11 rounded-[var(--radius-md)] px-4 text-sm font-semibold ${wide ? "text-muted" : "bg-primary text-primary-foreground"}`}
        onClick={() => choose(false)}
      >
        Narrow
      </button>
      <button
        type="button"
        aria-pressed={wide}
        className={`min-h-11 rounded-[var(--radius-md)] px-4 text-sm font-semibold ${wide ? "bg-primary text-primary-foreground" : "text-muted"}`}
        onClick={() => choose(true)}
      >
        Wide
      </button>
    </div>
  );
}

function PathSwitch({
  person,
  onChanged,
}: {
  person: RosterPerson;
  onChanged: (id: string, path: "bbh" | "iibs") => void;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const next = person.path === "iibs" ? "bbh" : "iibs";
  const label = person.path === "iibs" ? SCRIPTURE_PATH.short : person.path === "bbh" ? GRAMMAR_PATH.short : "Not chosen";

  async function go() {
    setBusy(true);
    setNote(null);
    try {
      const result = await setLearnerPath({ data: { userId: person.id, path: next } });
      if (!result.ok) {
        setNote(result.error);
        return;
      }
      onChanged(person.id, result.path);
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Could not change the study.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-w-[7rem] justify-items-start gap-1">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      <button
        type="button"
        disabled={busy}
        className="min-h-11 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-primary shadow-[var(--shadow-border)] disabled:opacity-60"
        onClick={() => void go()}
      >
        {busy ? "Saving…" : next === "iibs" ? SCRIPTURE_PATH.move : GRAMMAR_PATH.move}
      </button>
      {note ? <span className="max-w-[12rem] text-xs leading-snug text-muted">{note}</span> : null}
    </div>
  );
}

function signInLabel(p: RosterPerson): string {
  if (p.hasPassword) return "Email password";
  const raw = (p.providers || "").toLowerCase();
  if (raw.includes("google")) return "Google";
  if (raw.includes("twitter") || raw.includes("x")) return "X";
  if (raw) return raw;
  return "Sign-in unknown";
}

function RemoveAccount({
  person,
  onRemoved,
}: {
  person: RosterPerson;
  onRemoved: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  if (person.protectedAccount) {
    return <span className="text-xs text-subtle">Owner</span>;
  }

  async function go() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const result = await removeUser({ data: { userId: person.id } });
      if (!result.ok) {
        setNote(result.reason);
        setConfirming(false);
        return;
      }
      onRemoved(person.id);
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Could not remove that account.");
      setConfirming(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-w-[7rem] justify-items-start gap-1">
      <button
        type="button"
        disabled={busy}
        className="min-h-11 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-danger shadow-[var(--shadow-border)] disabled:opacity-60"
        onClick={() => void go()}
      >
        {busy ? "Removing…" : confirming ? "Confirm" : "Remove"}
      </button>
      {confirming && !busy ? (
        <button type="button" className="text-xs text-muted" onClick={() => setConfirming(false)}>
          Cancel
        </button>
      ) : null}
      {note ? <span className="max-w-[12rem] text-xs leading-snug text-muted">{note}</span> : null}
    </div>
  );
}

function resetUrl(token: string): string {
  return `${window.location.origin}/reset-password?token=${encodeURIComponent(token)}`;
}

function IssueReset({
  person,
  mailerOn,
  onIssued,
}: {
  person: RosterPerson;
  mailerOn: boolean;
  onIssued: (reset: PendingReset) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  if (!person.hasPassword) {
    return <span className="text-xs text-subtle">No password</span>;
  }

  async function issue() {
    setBusy(true);
    setNote(null);
    setSent(false);
    setCopied(false);
    try {
      const result = await issuePasswordReset({ data: { email: person.email } });
      if (!result.ok) {
        setNote(result.reason);
        return;
      }
      onIssued({
        email: person.email,
        name: person.name,
        expiresAt: result.expiresAt,
        token: result.token,
      });
      if (result.emailed) {
        setSent(true);
        setNote(`Sent to ${person.email}. They have one hour.`);
        return;
      }
      try {
        await navigator.clipboard.writeText(resetUrl(result.token));
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
      setNote(
        mailerOn
          ? "Mail did not send. Link copied — send it privately."
          : "Mail is not on this host. Link copied — send it privately.",
      );
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Could not email a reset.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-w-[8.5rem] justify-items-start gap-1">
      <button
        type="button"
        disabled={busy}
        className="min-h-11 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-primary shadow-[var(--shadow-border)] disabled:opacity-60"
        onClick={() => void issue()}
      >
        {busy ? "Sending…" : sent ? "Emailed" : copied ? "Copied" : "Email reset"}
      </button>
      {note ? <span className="max-w-[12rem] text-xs leading-snug text-muted">{note}</span> : null}
    </div>
  );
}

function ResetInbox({
  resets,
  mailerOn,
  onChange,
}: {
  resets: PendingReset[];
  mailerOn: boolean;
  onChange: (next: PendingReset[]) => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function copyLink(token: string) {
    try {
      await navigator.clipboard.writeText(resetUrl(token));
      setCopied(token);
      window.setTimeout(() => setCopied((cur) => (cur === token ? null : cur)), 2000);
    } catch {
      setCopied(null);
    }
  }

  async function revokeOne(token: string) {
    setBusy(token);
    setNote(null);
    try {
      const result = await revokePasswordReset({ data: { token } });
      if (!result.ok) {
        setNote(result.reason);
        return;
      }
      onChange(resets.filter((r) => r.token !== token));
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Could not revoke that link.");
    } finally {
      setBusy(null);
    }
  }

  async function revokeAll() {
    setBusy("all");
    setNote(null);
    try {
      const result = await revokeAllPasswordResets();
      onChange([]);
      setNote(result.removed ? `Removed ${result.removed} waiting link${result.removed === 1 ? "" : "s"}.` : "None waiting.");
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Could not clear waiting links.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <Panel className="mb-4">
      <h2 className="font-display text-2xl font-bold text-ink">Password reset</h2>
      <p className="mt-1 text-sm text-muted">
        Classmates can tap Forgot password on Sign in, or you can email a link from their row.
        Links expire in one hour — or revoke them here right away. Forgot password is limited
        (a few tries per person and per network) so a flood cannot fill the mailbox.
        Copy is only a backup if the inbox is empty — do not paste these in a public channel.
      </p>
      {resets.length > 0 ? (
        <button
          type="button"
          disabled={busy === "all"}
          className="mt-3 min-h-11 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-danger shadow-[var(--shadow-border)] disabled:opacity-60"
          onClick={() => void revokeAll()}
        >
          {busy === "all" ? "Revoking…" : "Revoke all waiting"}
        </button>
      ) : null}
      {note ? <p className="mt-2 text-sm text-muted">{note}</p> : null}
      {resets.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          {mailerOn
            ? "None waiting. Use Email reset on a row when someone is locked out."
            : "None waiting. Email reset will copy a link until mail is configured."}
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {resets.map((r) => (
            <li key={r.token} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0">
                <span className="font-semibold text-ink">{r.name || r.email}</span>
                <span className="ms-2 text-muted">
                  {r.email}
                  {r.expiresAt ? ` · until ${fmt(r.expiresAt)}` : ""}
                </span>
              </span>
              <span className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  className="min-h-11 rounded-[var(--radius-md)] bg-card px-3 font-semibold text-primary shadow-[var(--shadow-border)]"
                  onClick={() => void copyLink(r.token)}
                >
                  {copied === r.token ? "Copied" : "Copy link"}
                </button>
                <button
                  type="button"
                  disabled={busy === r.token}
                  className="min-h-11 rounded-[var(--radius-md)] bg-card px-3 font-semibold text-danger shadow-[var(--shadow-border)] disabled:opacity-60"
                  onClick={() => void revokeOne(r.token)}
                >
                  {busy === r.token ? "Revoking…" : "Revoke"}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function IdeaInventory({ ideas, onChange }: { ideas: Idea[]; onChange: (next: Idea[]) => void }) {
  const inbox = ideas.filter((i) => i.status === "new").length;
  return (
    <Panel className="mb-4">
      <h2 className="font-display text-2xl font-bold text-ink">Feature inventory</h2>
      <p className="mt-1 text-sm text-muted">
        {inbox} waiting for review. Mark what makes sense as planned, then building, then shipped. Hold the rest.
        Classmates add ideas from{" "}
        <Link to="/ideas" className="font-semibold text-primary">
          Suggest a feature
        </Link>
        .
      </p>
      {ideas.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No ideas yet. Share the Suggest a feature page with the group.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {ideas.map((idea) => (
            <li key={idea.id} className="rounded-[var(--radius-md)] bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
              <p className="font-semibold text-ink">{idea.title}</p>
              <p className="mt-1 text-xs text-muted">
                {idea.author} · {IDEA_AREA_LABEL[idea.area]} · {new Date(idea.created).toLocaleDateString()}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink">{idea.body}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-[8rem_1fr_auto] sm:items-center">
                <select
                  className="min-h-12 rounded-[var(--radius-md)] bg-card px-3 text-sm font-semibold text-ink shadow-[var(--shadow-border)]"
                  value={idea.status}
                  onChange={(e) => {
                    const status = e.target.value as IdeaStatus;
                    onChange(ideas.map((x) => (x.id === idea.id ? { ...x, status } : x)));
                    void reviewIdea({ data: { id: idea.id, status, note: idea.note } });
                  }}
                >
                  {IDEA_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {IDEA_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
                <input
                  className="min-h-12 rounded-[var(--radius-md)] bg-card px-3 text-sm text-ink shadow-[var(--shadow-border)]"
                  placeholder="Review note (optional)"
                  defaultValue={idea.note}
                  maxLength={280}
                  onBlur={(e) => {
                    const note = e.target.value.trim();
                    if (note === idea.note) return;
                    onChange(ideas.map((x) => (x.id === idea.id ? { ...x, note } : x)));
                    void reviewIdea({ data: { id: idea.id, status: idea.status, note } });
                  }}
                />
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {IDEA_STATUS_LABEL[idea.status]}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius-xl)] bg-card px-4 py-3 shadow-[var(--shadow-border)]">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold tabular-nums text-ink">{value}</p>
    </div>
  );
}
