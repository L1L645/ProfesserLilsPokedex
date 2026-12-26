import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { pokemonList } from "./pokemon.js";
import { useTeamContext } from "./TeamContext.jsx";
import { getPokemon } from "./pokeApi.js";
import { typeProfile } from "./typeChart.js";


const labels = {hp:"HP",attack:"Attack",defense:"Defense","special-attack":"Sp. Attack","special-defense":"Sp. Defense",speed:"Speed"};
export default function ComparePage() {

  const [params, setParams] = useSearchParams();
  const { teamIds } = useTeamContext();
  const left = params.get("a") || "1", right = params.get("b") || "4";
  const [data, setData] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [error, setError] = useState("");
  const options = [...new Map([...pokemonList, ...teamIds.map(id => pokemonList.find(p => p.id === id) || {id,name:`Pokémon #${id}`})].map(p => [p.id,p])).values()];
  function change(key, value) { setParams(old => { const next = new URLSearchParams(old); next.set(key,value); return next; }); }


  useEffect(() => {
    const controller = new AbortController(); setData([]); setError("");
    Promise.all([left,right].map(id => getPokemon(id,controller.signal))).then(async results => {
      if (controller.signal.aborted) return;
      setData(results);
      const values = await Promise.all(results.map(p => typeProfile(p.type.split(" / "),controller.signal)));
      if (!controller.signal.aborted) setProfiles(values);
    }).catch(() => { if (!controller.signal.aborted) setError("Could not load comparison data."); });
    return () => controller.abort();
  }, [left,right]);

  
  const input = "w-full rounded-lg border-2 border-red-800 bg-white p-2";
  return <main className="mx-auto max-w-5xl p-5">
    <section className="rounded-2xl border-4 border-red-900 bg-red-50 p-6">
      <h1 className="text-3xl font-bold text-red-900">Compare Pokémon</h1>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">{[["a",left,"First Pokémon"],["b",right,"Second Pokémon"]].map(([key,value,label]) => 
      <label key={key} className="grid gap-2 font-bold">{label}
      <select className={input} value={value} onChange={e => change(key,e.target.value)}>{options.map(p =>
         <option key={p.id} value={p.id}>{p.name} #{p.id}
         </option>)}
         </select>
         </label>)}
         </div>
    <button 
    className="mt-4 rounded-lg dark:bg-red-800 bg-red-600 px-4 py-2 font-bold text-white" onClick={() => setParams({a:right,b:left})}>Swap Pokémon
    </button>

    {error && <p role="alert">{error}</p>}

    {left === right && <p className="mt-4 rounded bg-yellow-100 p-3">Choose two different Pokémon.</p>}

    {data.length === 2 && left !== right && <>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{data.map((p,i) =>
       <div key={p.id} className="rounded-xl bg-white p-4 text-center">
        <h2 className="text-xl font-bold">{p.name}</h2>
        <img className="mx-auto h-40 w-40 object-contain" src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${p.id}.gif`} alt={p.name}/>
        <p className="capitalize">{p.type}</p><p>Total: {p.total}</p>
        <p className="mt-2 text-sm">Weak to: {profiles[i]?.filter(t => t.multiplier > 1).map(t => t.type).join(", ") || "Loading"}</p>
        </div>)}
        </div>
    <div className="mt-5 rounded-xl bg-white p-4"><h2 className="mb-4 text-xl font-bold">Base stats</h2>{data[0].stats.map((stat,i) => { const a=stat.base_stat,b=data[1].stats[i].base_stat; return <div key={stat.stat.name} className="mb-3"><p className="mb-1 font-semibold">{labels[stat.stat.name]} · {a} vs {b}</p><div className="grid gap-1"><div className="h-3 dark:bg-slate-900 rounded bg-slate-100"><div className={`h-3 rounded ${a>=b?"bg-green-600":"bg-red-400"}`} style={{width:`${Math.min(100,a/255*100)}%`}} /></div><div className="h-3 dark:bg-slate-900 rounded bg-slate-100"><div className={`h-3 rounded ${b>=a?"bg-green-600":"bg-sky-400"}`} style={{width:`${Math.min(100,b/255*100)}%`}} /></div></div></div>;})}<p className="font-bold">Total: {data[0].total} vs {data[1].total}. {data[0].total === data[1].total ? "It's a tie." : `${data[0].total > data[1].total ? data[0].name : data[1].name} has the higher total.`}</p></div></>}
  </section></main>;
}
