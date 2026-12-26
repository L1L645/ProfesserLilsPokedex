import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getPokemon, getJson, localPokemon } from "./pokeApi.js";
import { typeProfile } from "./typeChart.js";
import { useTeamContext } from "./TeamContext.jsx";

function evolutionNames(chain) {
  if (!chain) return [];
  const result = [];
  function walk(node) {
    result.push({ name: node.species.name, id: Number(node.species.url.match(/\/(\d+)\/$/)?.[1]), requirement: node.evolution_details?.[0] });
    node.evolves_to.forEach(walk);
  }
  walk(chain); return result;
}

export default function PokemonPage() {
  const { id } = useParams();
  const [pokemon, setPokemon] = useState(null);
  const [species, setSpecies] = useState(null);
  const [evolutions, setEvolutions] = useState([]);
  const [profile, setProfile] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [spriteFallback, setSpriteFallback] = useState(false);
  const { teamIds, toggleMember } = useTeamContext();
  
   const typeColors = {
  normal: "bg-gray-200 text-gray-800",
  fire: "bg-red-100 text-red-800",
  water: "bg-blue-100 text-blue-800",
  electric: "bg-yellow-100 text-yellow-800",
  grass: "bg-green-100 text-green-800",
  ice: "bg-cyan-100 text-cyan-800",
  fighting: "bg-orange-200 text-orange-900",
  poison: "bg-fuchsia-200 text-fuchsia-900",
  ground: "bg-amber-200 text-amber-900",
  flying: "bg-sky-200 text-sky-900",
  psychic: "bg-pink-200 text-pink-900",
  bug: "bg-lime-200 text-lime-900",
  rock: "bg-stone-200 text-stone-800",
  ghost: "bg-purple-200 text-purple-900",
  dragon: "bg-indigo-200 text-indigo-900",
  dark: "bg-slate-700 text-white",
  steel: "bg-zinc-300 text-zinc-900",
  fairy: "bg-rose-200 text-rose-900",
};

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setPokemon(null); setSpecies(null); setEvolutions([]); setProfile([]); setSpriteFallback(false);
    async function load() {
      try {
        const p = await getPokemon(id, controller.signal);
        if (controller.signal.aborted) return;
        setPokemon(p);
        const [sp, matchups] = await Promise.all([getJson(`https://pokeapi.co/api/v2/pokemon-species/${id}/`, controller.signal),typeProfile(p.type.split(" / "),controller.signal)]);
        if (controller.signal.aborted) return;
        setSpecies(sp); setProfile(matchups);
        const evolution = await getJson(sp.evolution_chain.url, controller.signal);
        if (!controller.signal.aborted) setEvolutions(evolutionNames(evolution.chain));
      } catch (problem) { if (!controller.signal.aborted) setError("Could not load all Pokémon information. Check your connection and try again."); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }
    load(); return () => controller.abort();
  }, [id,retry]);


  const description = species?.flavor_text_entries?.find(e => e.language.name === "en")?.flavor_text.replace(/[\n\f\r]/g," ") || pokemon?.description || localPokemon(id)?.description;
  const gif = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`;
  const button = "rounded-lg bg-red-600 px-4 py-2 font-bold text-white disabled:opacity-50";

  return <main className="mx-auto max-w-5xl p-5"><div className="rounded-2xl border-4 border-red-900 bg-red-50 p-6">
    {loading && <p role="status">Loading Pokémon details…</p>}
    {error && <p role="alert" className="rounded-lg bg-yellow-100 p-3">{error}
       <button className="underline" onClick={() => setRetry(v=>v+1)}>Try again
        </button></p>}
    {!pokemon && !loading && <>
    <h1 className="text-2xl font-bold">Pokémon not found</h1>
    <Link to="/pokemon" className="underline">Back to roster</Link></>}
    {pokemon && <>
    <h1 className="text-3xl font-extrabold text-red-900">{pokemon.name} · #{pokemon.id}</h1>
      <div className="my-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-200 p-4">
          <img className="mx-auto h-52 w-52 object-contain [image-rendering:pixelated]" src={spriteFallback ? pokemon.image : gif} onError={() => setSpriteFallback(true)} alt={pokemon.name} /></div><div className="rounded-xl bg-white p-4"><h2 className="text-xl font-bold">Pokédex entry</h2><p className="mt-3">{description || "No description available."}</p><p className="mt-3 capitalize">Type: {pokemon.type}</p><p>Height: {pokemon.height / 10} m · Weight: {pokemon.weight / 10} kg</p><p>Abilities: {pokemon.abilities.map(a=>a.ability.name).join(", ")}</p><button className={`${button} mt-3`} disabled={!teamIds.includes(pokemon.id)&&teamIds.length>=6} onClick={() => toggleMember(pokemon.id)}>{teamIds.includes(pokemon.id)?"Remove from team":"Add to team"}</button><Link to={`/compare?a=${id}&b=4`} className="ml-2 inline-block rounded-lg bg-sky-600 px-4 py-2 font-bold text-white">Compare</Link></div></div>
      <section className="rounded-xl bg-white p-4">
        <h2 className="text-xl font-bold">Base stats · {pokemon.total}</h2>
        {pokemon.stats.map(s=><div key={s.stat.name} className="mt-2">
          <div className="flex justify-between">
            <span className="capitalize">{s.stat.name.replace(/-/g," ")}
              </span>
              <strong>{s.base_stat}</strong>
              </div>
              <div className="h-3 dark:bg-slate-900 rounded bg-slate-200">
                <div className="h-3 rounded bg-red-600" style={{width:`${Math.min(100,s.base_stat/255*100)}%`}} />
                </div>
                </div>)}
                
                </section>
      <section className="mt-4 rounded-xl bg-white p-4">
        <h2 className="text-xl font-bold">Type matchups
          </h2>{[["Weak",profile.filter(p=>p.multiplier>1)],["Resistant",profile.filter(p=>p.multiplier<1&&p.multiplier>0)],["Immune",profile.filter(p=>p.multiplier===0)]].map(([title,list])=><div key={title} className="mt-3"><h3 className="font-bold">{title}</h3><p className="capitalize">{list.length?list.map(p=>`${p.type} (×${p.multiplier})`).join(", "):"None"}</p>
          </div>)}
          </section>
      <section className="mt-4 rounded-xl bg-white p-4">
        <h2 className="text-xl font-bold">Evolution chain</h2>
        <div className="mt-3 flex flex-wrap gap-3">{evolutions.map(e=><Link key={e.id} to={`/pokemon/${e.id}`} className={`dark:bg-slate-900 rounded-lg border-2 p-3 capitalize ${e.id===pokemon.id?"border-red-800 bg-red-100":"border-slate-300"}`}>{e.name}{e.requirement?.min_level?` · Lv ${e.requirement.min_level}`:""}{e.requirement?.item?` · ${e.requirement.item.name}`:""}</Link>)}
        </div>
        </section>
      {species && <section className="mt-4 rounded-xl bg-white p-4"><h2 className="text-xl font-bold">Training facts</h2><p>Capture rate: {species.capture_rate}</p><p>Base happiness: {species.base_happiness ?? "Unknown"}</p><p>Growth rate: {species.growth_rate?.name}</p><p>Egg groups: {species.egg_groups.map(e=>e.name).join(", ")}</p></section>}
    </>}
    <Link to="/pokemon" className="mt-6 inline-block font-bold text-red-800 underline">Back to roster</Link>
  </div>
  </main>;
}
