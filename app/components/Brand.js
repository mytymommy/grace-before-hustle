export default function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? "compact" : ""}`}>
      <div className="brandMark">♡</div>
      <div className="brandWords">
        <strong>GRACE</strong>
        <span>BEFORE</span>
        <em>Hustle</em>
      </div>
    </div>
  );
}
