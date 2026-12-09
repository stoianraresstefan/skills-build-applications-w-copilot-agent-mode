import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Response = { teams: Record<string, unknown>[] };
const load = async () => (await getJson<Response>('/api/teams')).teams;

export default function Teams() {
  return <CapabilityCard
    title="Teams"
    description="Manage teams and members."
    load={load}
    emptyMessage="No teams yet."
    renderItem={(team) => <>
      <strong>{typeof team.name === 'string' ? team.name : 'Team'}</strong>
      {typeof team.mascot === 'string' && ` - ${team.mascot}`}
      {Array.isArray(team.members) && ` (${team.members.length} members)`}
    </>}
  />;
}
