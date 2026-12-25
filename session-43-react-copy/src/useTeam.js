import { useEffect, useState } from "react";

const STORAGE_KEY = "pokedex-team-v1";

function loadTeam() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const teamIds = Array.isArray(saved?.teamIds) ? [...new Set(saved.teamIds.filter(id => Number.isInteger(id) && id >= 1 && id <= 1025))].slice(0, 6) : [];
    const captainId = teamIds.includes(saved?.captainId) ? saved.captainId : null;
    return { teamIds, captainId };
  } catch { return { teamIds: [], captainId: null }; }
}

export default function useTeam(roster = []) {
  const [saved] = useState(loadTeam);
  const [teamIds, setTeamIds] = useState(saved.teamIds);
  const [captainId, setCaptainId] = useState(saved.captainId);
  const [pendingId, setPendingId] = useState(null);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ teamIds, captainId })); } catch { console.warn("Could not save team"); } }, [teamIds, captainId]);
 
  function toggleMember(id) {
    if (pendingId !== null) return;
    if (teamIds.includes(id)) {
      setTeamIds(current => current.filter(memberId => memberId !== id));
      if (captainId === id) setCaptainId(null);
    } else if (teamIds.length < 6) setTeamIds(current => [...current, id]);
    else setPendingId(id);
  }
  
  function replaceMember(oldId) {
    if (pendingId === null) return;
    setTeamIds(current => current.map(memberId => memberId === oldId ? pendingId : memberId));
    if (captainId === oldId) setCaptainId(null);
    setPendingId(null);
  }
  
  function cancelReplace() { setPendingId(null); }
  
  function clearTeam() { setTeamIds([]); setCaptainId(null); setPendingId(null); }
  // experiment
  
  function randomTeam() {
    const ids = [...new Set(roster.map(p => p.id))];
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    setTeamIds(ids.slice(0, 6)); setCaptainId(null);
  }
  return { teamIds, captainId, pendingId, toggleMember, replaceMember, cancelReplace, setCaptainId, clearTeam, randomTeam };
}
