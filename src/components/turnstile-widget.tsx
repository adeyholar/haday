import { useEffect, useRef } from "react";
import { turnstileSiteKey } from "@/lib/turnstile-site";

type TurnstileApi = {
  render: (el: HTMLElement, opts: { sitekey: string; callback: (token: string) => void }) => string;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Renders nothing until the owner sets VITE_TURNSTILE_SITE_KEY. The secret stays on the server. */
export function TurnstileWidget({ onToken }: { onToken: (token: string) => void }) {
  const siteKey = turnstileSiteKey();
  const holder = useRef<HTMLDivElement>(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;

  useEffect(() => {
    if (!siteKey || !holder.current) return;
    let cancelled = false;
    const render = () => {
      if (cancelled || !holder.current || !window.turnstile) return;
      window.turnstile.render(holder.current, {
        sitekey: siteKey,
        callback: (token) => onTokenRef.current(token),
      });
    };
    if (window.turnstile) {
      render();
      return () => {
        cancelled = true;
      };
    }
    const selector = "script[data-turnstile]";
    let script = document.querySelector<HTMLScriptElement>(selector);
    if (!script) {
      script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      script.async = true;
      script.dataset.turnstile = "1";
      document.head.appendChild(script);
    }
    script.addEventListener("load", render);
    return () => {
      cancelled = true;
      script?.removeEventListener("load", render);
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return <div ref={holder} className="min-h-16" />;
}
