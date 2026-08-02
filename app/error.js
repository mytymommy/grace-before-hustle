"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error("Grace Before Hustle route error", error);
  }, [error]);

  return (
    <main className="errorPage">
      <section className="errorCard">
        <p className="eyebrow">An intentional pause</p>
        <h1>This page needs a fresh start.</h1>
        <p>Your saved information is still on this device. Try the page again, or return to the dashboard.</p>
        <div className="errorActions">
          <button className="button gold" type="button" onClick={reset}>Try again</button>
          <Link className="button" href="/dashboard">Return to Dashboard</Link>
        </div>
      </section>
    </main>
  );
}
