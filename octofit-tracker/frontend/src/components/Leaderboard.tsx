import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Response = { leaderboard: Record<string, unknown>[] };
const load = async () => (await getJson<Response>('/api/leaderboard')).leaderboard;

export default function Leaderboard() {
  return <CapabilityCard
    title="Leaderboard"
    description="Compare team point totals."
    load={load}
    emptyMessage="No rankings yet."
    renderItem={(entry) => <>
      {typeof entry.rank === 'number' && `${entry.rank}. `}
      <strong>{typeof entry.teamName === 'string' ? entry.teamName : 'Team'}</strong>
      {typeof entry.totalPoints === 'number' && ` - ${entry.totalPoints} points`}
    </>}
  />;
}
