import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Response = { activities: Record<string, unknown>[] };
const load = async () => (await getJson<Response>('/api/activities')).activities;

export default function Activities() {
  return <CapabilityCard
    title="Activities"
    description="Track student activity minutes and points."
    load={load}
    emptyMessage="No activities yet."
    renderItem={(activity) => <>
      {typeof activity.type === 'string' ? activity.type : 'Activity'}
      {typeof activity.minutes === 'number' && ` - ${activity.minutes} minutes`}
      {typeof activity.points === 'number' && `, ${activity.points} points`}
    </>}
  />;
}
