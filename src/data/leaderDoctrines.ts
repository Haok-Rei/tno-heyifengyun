import profiles from './leaderDoctrines.json';
import type { FactionDossier } from './factionDossiers';

const roles: Record<string,string> = profiles.roles;
const leaders: Record<string,string> = profiles.leaders;
const groups: Record<string,string> = profiles.groups;
const names: Record<string,string> = profiles.names;

export function getLeaderDoctrine(group: string, leader: string, dossier: FactionDossier) {
  const successor = (group === 'radical_socialism' && !['王照凯','豪邦'].includes(leader))
    || (group === 'authoritarian' && dossier.name === '极权派' && leader !== '吕波汉')
    || (leader === '豪邦' && dossier.role !== '革委会临时舵手');
  const role = leader === dossier.leader && !successor ? roles[dossier.role] : undefined;
  const id = role ?? leaders[leader] ?? groups[group] ?? 'vacant';
  return { id, name: names[id] };
}
