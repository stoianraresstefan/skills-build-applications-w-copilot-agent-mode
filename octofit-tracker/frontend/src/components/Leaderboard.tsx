import { CapabilityCard } from './CapabilityCard.js';
export default function Leaderboard() {
  return <CapabilityCard
    title="Leaderboard"
    description="Compare team point totals."
    endpoint="/api/leaderboard"
    dataKey="leaderboard"
    emptyMessage="No rankings yet."
    renderItem={(entry) => <>
      {typeof entry.rank === 'number' && `${entry.rank}. `}
      <strong>{typeof entry.teamName === 'string' ? entry.teamName : 'Team'}</strong>
      {typeof entry.totalPoints === 'number' && ` - ${entry.totalPoints} points`}
    </>}
  />;
}
