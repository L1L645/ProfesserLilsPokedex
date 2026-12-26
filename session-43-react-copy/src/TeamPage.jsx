import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTeamContext } from "./TeamContext.jsx";
import { getPokemon } from "./pokeApi.js";
import { typeProfile, weaknesses } from "./typeChart.js";

export default function TeamPage() {
  const team = useTeamContext();
  const [members, setMembers] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  


  useEffect(() => {
    const controller = new AbortController();
    setMembers([]); setProfiles([]); setError("");
    Promise.all(team.teamIds.map(id => getPokemon(id, controller.signal))).then(async list => {
      if (controller.signal.aborted) return;
      setMembers(list);
      const result = await Promise.all(list.map(p => typeProfile(p.type.split(" / "), controller.signal)));
      if (!controller.signal.aborted) setProfiles(result);
    }).catch(() => { if (!controller.signal.aborted) setError("Team analysis could not load. Check your connection."); });
    return () => controller.abort();
  }, [team.teamIds.join(",")]);

  const average = members.length ? Math.round(members.reduce((total,p) => total + p.total,0) / members.length) : 0;
  const shared = weaknesses(profiles);
  const coverage = new Set(profiles.flatMap(profile => profile.filter(item => item.multiplier < 1).map(item => item.type)));
  
  return <main className="mx-auto max-w-5xl p-5"><section className="rounded-2xl border-4 border-red-900 bg-red-50 p-6">
    <h1 className="text-3xl font-extrabold text-red-900">Team builder</h1>
    <p className="mt-2">Team count: {team.teamIds.length} / 6</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({length:6},(_,i) => <div key={i} className="rounded-xl border-2 border-red-800 bg-white p-4">
        {team.teamIds[i] ? <><img className="mx-auto h-24 w-24 object-contain" alt="" src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${team.teamIds[i]}.png`} />
        <p className="font-bold">{members.find(p => p.id === team.teamIds[i])?.name || `Pokémon #${team.teamIds[i]}`}{team.captainId === team.teamIds[i] ? " · Captain" : ""}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="rounded bg-red-600 px-3 py-2 text-white" onClick={() => team.toggleMember(team.teamIds[i])}>Remove</button>
          <button className="rounded bg-sky-600 px-3 py-2 text-white" onClick={() => team.setCaptainId(team.teamIds[i])}>Captain</button>
          </div></> : <><p className="font-semibold">Empty slot {i+1}</p>
          <Link className="mt-3 inline-block font-bold text-red-800 underline" to="/pokemon">Choose Pokémon</Link></>}
      </div>)}
    </div>
    {team.pendingId !== null && <div className="mt-4 rounded-lg bg-yellow-100 p-4">
      <p>Team is full. Replace a member with Pokémon #{team.pendingId}?</p>{team.teamIds.map(id => <button key={id} className="m-1 rounded bg-red-600 p-2 text-white" onClick={() => team.replaceMember(id)}>Replace #{id}</button>)}
      <button className="m-1 underline" onClick={team.cancelReplace}>Cancel</button></div>}
    <div className="mt-5 flex gap-3">
      <button className="rounded-lg bg-red-600 px-4 py-2 font-bold text-white disabled:opacity-50" disabled={!team.teamIds.length} onClick={() => setConfirm(true)}>Clear team
        </button>
        <Link to="/pokemon" className="rounded-lg bg-sky-600 px-4 py-2 font-bold text-white">Pick Pokémon</Link>
        </div>
    {confirm && <div role="alertdialog" aria-label="Confirm clear team" className="mt-4 rounded-xl border-2 border-red-900 bg-white p-4">
      <p>Remove every Pokémon from your team?</p>
      <button className="mr-3 rounded bg-red-600 p-2 text-white" onClick={() => { team.clearTeam(); setConfirm(false); }}>Yes, clear</button><button onClick={() => setConfirm(false)}>Cancel</button></div>}
    {error && <p role="alert" className="mt-4">{error}</p>}
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl bg-white p-4">
        <h2 className="text-xl font-bold">Team summary</h2>
        <p>Members: {team.teamIds.length}</p>
        <p>Average base stat total: {average || "Not available"}</p>
        <p>Defensive coverage: {coverage.size} attacking types</p></div><div className="rounded-xl bg-white p-4">
          <h2 className="text-xl font-bold">Shared weaknesses</h2>
          {shared.length ? shared.map(([type,count]) => <p key={type} className="capitalize">{type}: {count} members</p>) : <p>No shared weaknesses found in loaded data.</p>}</div></div>
  </section></main>;
}
