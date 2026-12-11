"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

type TurnstileOptions = {
  sitekey: string;
  theme?: "auto" | "light" | "dark";
  size?: "normal" | "flexible" | "compact";
};

declare global {
  interface Window {
    turnstile?: {
      render(container: HTMLElement, options: TurnstileOptions): string | undefined;
      reset(widgetId: string): void;
      remove(widgetId: string): void;
    };
  }
}

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Cloudflare Turnstile bot check. The widget adds a hidden `cf-turnstile-response`
 * field to the form it sits in. Each token works once, so change `resetKey`
 * after every submission to get a fresh one.
 */
export function Turnstile({ resetKey }: { resetKey: unknown }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);

  // Called when the script has loaded, and again if this component remounts.
  function render() {
    const el = container.current;
    if (!siteKey || !el || !window.turnstile || widgetId.current) return;
    widgetId.current = window.turnstile.render(el, {
      sitekey: siteKey,
      theme: "light",
      // "flexible" fills the form's width but needs at least 300px.
      size: el.offsetWidth < 300 ? "compact" : "flexible",
    });
  }

  useEffect(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  useEffect(
    () => () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = undefined;
    },
    [],
  );

  if (!siteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={render} />
      <div ref={container} className="min-h-[65px]" />
    </>
  );
}
