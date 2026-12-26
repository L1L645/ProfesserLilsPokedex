import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { pokemonList } from "./pokemon.js";
import { useTeamContext } from "./TeamContext.jsx";
import { getPokemon } from "./pokeApi.js";
import { typeProfile } from "./typeChart.js";
import PokemonSearch from "./PokemonSearch.jsx";

const labels = { hp: "HP", attack: "Attack", defense: "Defense", "special-attack": "Sp. Attack", "special-defense": "Sp. Defense", speed: "Speed" };

function AnimatedCompareSprite({ pokemon }) {
  const [fallback, setFallback] = useState(false);
  const gif = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${pokemon.id}.gif`;
  return <img className="mx-auto h-40 w-40 object-contain [image-rendering:pixelated]" src={fallback ? pokemon.image : gif} onError={() => setFallback(true)} alt={pokemon.name} />;
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const { teamIds } = useTeamContext();
  const left = params.get("a") || "1";
  const right = params.get("b") || "4";
  const [data, setData] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [error, setError] = useState("");
  const [options, setOptions] = useState(pokemonList);
  const [listError, setListError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function loadNames() {
      try {
        const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025&offset=0", { signal: controller.signal });
        if (!response.ok) throw new Error("Could not load Pokémon names");
        const result = await response.json();
        const names = result.results.map(item => ({
          id: Number(item.url.match(/\/(\d+)\/$/)?.[1]),
          name: item.name.split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ")
        })).filter(item => Number.isInteger(item.id) && item.id >= 1 && item.id <= 1025);
        if (!controller.signal.aborted) {
          const custom = new Map(pokemonList.map(item => [item.id, item]));
          setOptions(names.map(item => custom.get(item.id) || item).sort((a, b) => a.id - b.id));
          setListError("");
        }
      } catch (problem) {
        if (!controller.signal.aborted) setListError("Full Pokédex search is unavailable. Showing your local Pokémon list.");
      }
    }
    loadNames();
    return () => controller.abort();
  }, []);

  function change(key, value) {
    setParams(old => {
      const next = new URLSearchParams(old);
      next.set(key, value);
      return next;
    });
  }

  useEffect(() => {
    const controller = new AbortController();
    setData([]);
    setProfiles([]);
    setError("");
    Promise.all([left, right].map(id => getPokemon(id, controller.signal)))
      .then(async results => {
        if (controller.signal.aborted) return;
        setData(results);
        const values = await Promise.all(results.map(p => typeProfile(p.type.split(" / "), controller.signal)));
        if (!controller.signal.aborted) setProfiles(values);
      })
      .catch(() => { if (!controller.signal.aborted) setError("Could not load comparison data."); });
    return () => controller.abort();
  }, [left, right]);

  const input = "w-full rounded-lg border-2 border-red-800 bg-white p-2 text-gray-900 dark:bg-[#392c40] dark:text-white";
  return <main className="mx-auto max-w-5xl p-5">
    <section className="rounded-2xl border-4 border-red-900 bg-red-50 p-6 dark:bg-[#2b1c2a] dark:text-white">
      <h1 className="text-3xl font-bold text-red-900">Compare Pokémon</h1>
      {listError && <p role="status" className="mt-3 text-red-900">{listError}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <PokemonSearch label="First Pokémon" value={left} options={options} onSelect={value => change("a", value)} inputClass={input} />
        <PokemonSearch label="Second Pokémon" value={right} options={options} onSelect={value => change("b", value)} inputClass={input} />
      </div>
      <button type="button" className="mt-4 rounded-lg bg-red-600 px-4 py-2 font-bold text-white dark:bg-red-800" onClick={() => setParams({ a: right, b: left })}>Swap Pokémon</button>
      {error && <p role="alert" className="mt-4">{error}</p>}
      {left === right && <p className="mt-4 rounded bg-yellow-100 p-3">Choose two different Pokémon.</p>}
      {data.length === 2 && left !== right && <>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {data.map((p, i) => <div key={p.id} className="rounded-xl bg-white p-4 text-center dark:bg-[#392c40] dark:text-white">
            <h2 className="text-xl font-bold">{p.name}</h2>
            <AnimatedCompareSprite pokemon={p} />
            <p className="capitalize">{p.type}</p>
            <p>Total: {p.total}</p>
            <p className="mt-2 text-sm">Weak to: {profiles[i]?.filter(t => t.multiplier > 1).map(t => t.type).join(", ") || "Loading"}</p>
          </div>)}
        </div>
        <div className="mt-5 rounded-xl bg-white p-4 dark:bg-[#392c40] dark:text-white">
          <h2 className="mb-4 text-xl font-bold">Base stats</h2>
          {data[0].stats.map((stat, i) => {
            const a = stat.base_stat;
            const b = data[1].stats[i].base_stat;
            return <div key={stat.stat.name} className="mb-3">
              <p className="mb-1 font-semibold">{labels[stat.stat.name]} · {a} vs {b}</p>
              <div className="grid gap-1">
                <div className="h-3 rounded bg-slate-100 dark:bg-[#1c1522]"><div className={`h-3 rounded ${a >= b ? "bg-green-600" : "bg-red-400"}`} style={{ width: `${Math.min(100, a / 255 * 100)}%` }} /></div>
                <div className="h-3 rounded bg-slate-100 dark:bg-[#1c1522]"><div className={`h-3 rounded ${b >= a ? "bg-green-600" : "bg-sky-400"}`} style={{ width: `${Math.min(100, b / 255 * 100)}%` }} /></div>
              </div>
            </div>;
          })}
          <p className="font-bold">Total: {data[0].total} vs {data[1].total}. {data[0].total === data[1].total ? "It's a tie." : `${data[0].total > data[1].total ? data[0].name : data[1].name} has the higher total.`}</p>
        </div>
      </>}
    </section>
  </main>;
}
