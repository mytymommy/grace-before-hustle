"use client";

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body>
        <main className="errorPage">
          <section className="errorCard">
            <p className="eyebrow">Grace Before Hustle</p>
            <h1>Let’s restore your page.</h1>
            <p>Your locally saved routines and settings should remain available.</p>
            <div className="errorActions">
              <button className="button gold" type="button" onClick={reset}>Try again</button>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
