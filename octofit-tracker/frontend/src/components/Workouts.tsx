import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Response = { suggestions: Record<string, unknown>[] };
const userEmail = 'mona@example.com';
const load = async () => (await getJson<Response>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)).suggestions;

export default function Workouts() {
  return <CapabilityCard
    title="Workout suggestions"
    description="Recommend workouts from activity patterns."
    load={load}
    emptyMessage="No workout suggestions yet."
    renderItem={(workout) => <>
      <strong>{typeof workout.title === 'string' ? workout.title : 'Workout'}</strong>
      {typeof workout.reason === 'string' && ` - ${workout.reason}`}
    </>}
  />;
}
