const workout = [
  "Squats × 12","RDLs × 10","Hip Thrusts × 15","Glute Bridges × 15",
  "Bulgarian Split Squats × 10/leg","Walking Lunges × 10/leg","Core / posture work × 10 min"
];
export default function WellnessPage() {
  return (
    <>
      <div className="pillTabs"><button className="selected">Workout</button><button>Nutrition</button><button>Groceries</button><button>Progress</button></div>
      <section className="workout">
        <h1>💪 LOWER BODY STRENGTH</h1><p>Glute + Hip Focus</p>
        {workout.map((item, i) => <div key={item}><span>{i+1}</span><strong>{item}</strong></div>)}
      </section>
    </>
  );
}
