"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function getSessionId() {
  if (typeof window === "undefined") {
    return "";
  }

  const key = "choochoo_analytics_session";
  const existing = window.sessionStorage.getItem(key);
  if (existing) {
    return existing;
  }

  const generated = globalThis.crypto?.randomUUID?.() ?? `session_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  window.sessionStorage.setItem(key, generated);
  return generated;
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastSignature = useRef("");

  useEffect(() => {
    if (!pathname) {
      return;
    }

    const query = searchParams?.toString() ?? "";
    const signature = `${pathname}?${query}`;
    if (lastSignature.current === signature) {
      return;
    }
    lastSignature.current = signature;

    const payload = {
      eventName: "page_view",
      source: "web",
      path: signature,
      referrer: typeof document !== "undefined" ? document.referrer ?? "" : "",
      sessionId: getSessionId(),
      title: typeof document !== "undefined" ? document.title : "",
    };

    void fetch("/api/analytics/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  }, [pathname, searchParams]);

  return null;
}
