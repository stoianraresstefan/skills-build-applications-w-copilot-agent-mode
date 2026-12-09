import { CapabilityCard } from './CapabilityCard.js';
export default function Workouts() {
  const userEmail = 'mona@example.com';
  return <CapabilityCard
    title="Workout suggestions"
    description="Recommend workouts from activity patterns."
    endpoint={`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`}
    dataKey="suggestions"
    emptyMessage="No workout suggestions yet."
    renderItem={(workout) => <>
      <strong>{typeof workout.title === 'string' ? workout.title : 'Workout'}</strong>
      {typeof workout.reason === 'string' && ` - ${workout.reason}`}
    </>}
  />;
}
