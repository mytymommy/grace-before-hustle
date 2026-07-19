import PageHeader from "../components/PageHeader";
import ModuleCard from "../components/ModuleCard";

export default function TradingPage() {
  return (
    <div className="standard-page page-width">
      <PageHeader eyebrow="DISCIPLINE BEFORE ACTION" title="Trading HQ" description="Plan carefully, review objectively, and protect your risk." />
      <section className="module-grid">
        <ModuleCard icon="✓" title="A+ Checklist" description="Confirm trend, structure, entry conditions, stop loss, and risk before entering." />
        <ModuleCard icon="⌁" title="Trade Journal" description="Document screenshots, emotions, execution, results, and lessons." />
        <ModuleCard icon="÷" title="Risk Calculator" description="Plan position size from account risk and stop distance." />
      </section>
      <section className="coming-panel">
        <p className="eyebrow">EDUCATIONAL SUPPORT</p>
        <h2>Build consistency, not predictions.</h2>
        <p>Grace AI can help review your written checklist and completed journal entries, but it does not guarantee trades or future market direction.</p>
      </section>
    </div>
  );
}
