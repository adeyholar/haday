import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { authClient } from "@/lib/auth/client";
import { getSocialSignInOffered } from "@/lib/auth/google-status";
import { socialSignInErrorMessage } from "@/lib/auth/google";
import {
  X_ONLY_SIGN_IN_MESSAGE,
  X_PROVIDER_ID,
  accountLinkErrorMessage,
  canUnlinkSignIn,
  lastAccountUnlinkMessage,
} from "@/lib/auth/x";
import { Panel } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { useParadigmProgress } from "@/components/paradigms/use-paradigm-progress";

export const Route = createFileRoute("/account")({ component: AccountPage });

type LinkedAccount = { id: string; providerId: string; accountId: string };

function AccountPage() {
  const paradigms = useParadigmProgress();
  const href = useRouterState({ select: (s) => s.location.href });
  const linkError = useMemo(() => {
    try {
      return new URL(href, "http://local.invalid").searchParams.get("error")?.trim() || "";
    } catch {
      return "";
    }
  }, [href]);
  const [xOn, setXOn] = useState(false);
  const [accounts, setAccounts] = useState<LinkedAccount[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    linkError ? accountLinkErrorMessage(linkError) ?? socialSignInErrorMessage(linkError) ?? "Could not link X." : null,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has("error_description")) return;
    url.searchParams.delete("error_description");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  useEffect(() => {
    let cancel = false;
    Promise.all([getSocialSignInOffered(), authClient.listAccounts()])
      .then(([status, listed]) => {
        if (cancel) return;
        setXOn(status.x === true);
        const rows = Array.isArray(listed.data) ? listed.data : [];
        setAccounts(
          rows
            .filter((row) => row && typeof row.providerId === "string")
            .map((row) => ({
              id: typeof row.id === "string" ? row.id : "",
              providerId: row.providerId,
              accountId: typeof row.accountId === "string" ? row.accountId : "",
            })),
        );
        setReady(true);
      })
      .catch(() => {
        if (!cancel) {
          setXOn(false);
          setReady(true);
        }
      });
    return () => {
      cancel = true;
    };
  }, []);

  const xRow = accounts.find((account) => account.providerId === X_PROVIDER_ID);
  const linked = Boolean(xRow);
  const allowUnlink = canUnlinkSignIn(accounts, X_PROVIDER_ID);

  async function linkX() {
    setError(null);
    setBusy(true);
    try {
      const { data, error: linkError } = await authClient.linkSocial({
        provider: "twitter",
        callbackURL: "/account",
        errorCallbackURL: "/account",
      });
      if (linkError) throw new Error(linkError.message || "Could not start X.");
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      throw new Error("Could not start X.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start X.");
      setBusy(false);
    }
  }

  async function unlinkX() {
    if (!allowUnlink) return;
    if (!xRow?.id) {
      setError("Could not unlink X.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const { error: unlinkError } = await authClient.unlinkAccount({ accountId: xRow.id });
      if (unlinkError) {
        const code = "code" in unlinkError && typeof unlinkError.code === "string" ? unlinkError.code : "";
        const clear = lastAccountUnlinkMessage(code, unlinkError.message ?? "");
        throw new Error(clear ?? (unlinkError.message || "Could not unlink X."));
      }
      setAccounts((current) => current.filter((account) => account.providerId !== X_PROVIDER_ID));
      setBusy(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not unlink X.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-lg">
      <Panel className="mb-6">
        <h1 className="font-display text-3xl font-bold text-ink">Account</h1>
        <p className="mt-2 text-sm text-muted">How you sign in to HaDay.</p>
      </Panel>
      {xOn ? (
        <section className="mt-6 rounded-[var(--radius-xl)] bg-card p-4 shadow-[var(--shadow-border)]">
          <h2 className="text-sm font-semibold text-ink">X</h2>
          {!ready ? (
            <p className="mt-2 text-sm text-muted">Checking your sign-in methods.</p>
          ) : linked ? (
            <div className="mt-3">
              <Button type="button" className="w-full" disabled={busy || !allowUnlink} onClick={() => void unlinkX()}>
                Unlink X
              </Button>
              {!allowUnlink ? <p className="mt-2 text-sm text-muted">{X_ONLY_SIGN_IN_MESSAGE}</p> : null}
            </div>
          ) : (
            <Button type="button" className="mt-3 w-full" disabled={busy} onClick={() => void linkX()}>
              Link X
            </Button>
          )}
        </section>
      ) : ready ? (
        <Panel className="mt-6">
          <p className="text-sm text-muted">X sign-in is not offered on this host.</p>
        </Panel>
      ) : null}
      {paradigms.enabled ? (
        <section className="mt-6 rounded-[var(--radius-xl)] bg-card p-4 shadow-[var(--shadow-border)]">
          <h2 className="text-sm font-semibold text-ink">Paradigm level</h2>
          <p className="mt-2 text-sm text-muted">
            {paradigms.progress.placed ? `You are at ${paradigms.progress.level}.` : "You have not been placed yet."} Retake the placement quiz any time.
          </p>
          <Link to="/paradigms" search={{ retake: true }} className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary">
            Retake placement
          </Link>
        </section>
      ) : null}
      {error ? (
        <Panel className="mt-4">
          <p className="text-sm text-danger">{error}</p>
        </Panel>
      ) : null}
    </div>
  );
}
