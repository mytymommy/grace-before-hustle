"use client";

const schedule = [
  ["🌅", "6:30–7:30 AM", "Morning Routine"],
  ["✝", "7:00–8:00 AM", "Faith Block"],
  ["💄", "8:00–8:30 AM", "Get Ready + Reset"],
  ["📈", "8:00–9:30 AM", "Trading Block"],
  ["💪", "10:00–11:00 AM", "Fitness + Movement"],
  ["📚", "11:00 AM–1:30 PM", "Homeschool + Family"],
  ["☕", "1:30–2:00 PM", "Afternoon Reset"],
  ["🎬", "2:00–4:00 PM", "Content + Business"],
  ["🏠", "4:00–5:00 PM", "Home Project / Organization"],
  ["🍽", "5:00–7:00 PM", "Dinner + Family Time"],
  ["🌙", "7:00–8:30 PM", "Evening Reset"],
  ["🌃", "8:30–10:00 PM", "Light Work / Planning"],
];

export default function RoutinePage() {
  return (
    <>
      <section className="dayHeader">
        <p>TODAY · TAP TO PLAN</p><h1>MONDAY</h1>
        <span>Faith • Family • Fitness • Financial Freedom • Femininity • Peace • Purpose</span>
      </section>
      <div className="statsRow">
        <div><span>ANCHORS</span><strong>0/8</strong></div>
        <div><span>SCHEDULE</span><strong>0/{schedule.length}</strong></div>
        <div><span>WEEKLY</span><strong>0/4</strong></div>
      </div>
      <h2 className="sectionLabel">DAILY SCHEDULE</h2>
      <div className="schedule">
        {schedule.map(([icon, time, title]) => (
          <details key={title}>
            <summary><span>{icon}</span><div><small>{time}</small><strong>{title}</strong></div><b>0/5</b></summary>
            <div className="detailText">Checklist editing will be added in the next build.</div>
          </details>
        ))}
      </div>
    </>
  );
}
