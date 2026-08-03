"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }) {
  const [recovering, setRecovering] = useState(true);

  useEffect(() => {
    console.error("Grace Before Hustle route error", error);
    const retryKey = `gbh-route-retry-${error?.digest || "unknown"}`;
    try {
      if (window.sessionStorage.getItem(retryKey) !== "1") {
        window.sessionStorage.setItem(retryKey, "1");
        const timer = window.setTimeout(() => reset(), 250);
        return () => window.clearTimeout(timer);
      }
    } catch {}
    setRecovering(false);
    return undefined;
  }, [error, reset]);

  return (
    <main className="errorPage">
      <section className="errorCard" aria-live="polite">
        <p className="eyebrow">{recovering ? "Restoring your page" : "Your information is protected"}</p>
        <h1>{recovering ? "One moment…" : "We couldn’t finish loading this page."}</h1>
        <p>
          {recovering
            ? "Grace Before Hustle is trying the page again automatically."
            : "Your locally saved information remains on this device. Try once more or return to the dashboard."}
        </p>
        {!recovering && (
          <div className="errorActions">
            <button className="button gold" type="button" onClick={reset}>Try again</button>
            <Link className="button" href="/dashboard">Return to Dashboard</Link>
          </div>
        )}
      </section>
    </main>
  );
}
