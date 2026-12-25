import { pokemonList } from "./pokemon.js";

const cache = new Map();
const sample = pokemonList.slice(0, 25);
export const allIds = Array.from({ length: 1025 }, (_, i) => i + 1);
export const samplePokemon = sample;

export function localPokemon(id) {
  return pokemonList.find(p => p.id === Number(id));
}

export async function getJson(url, signal) {
  if (cache.has(url)) return cache.get(url);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`PokéAPI returned ${response.status}`);
  const data = await response.json();
  cache.set(url, data);
  return data;
}

export async function getPokemon(id, signal) {
  const data = await getJson(`https://pokeapi.co/api/v2/pokemon/${id}/`, signal);
  const local = localPokemon(id);
  return {
    id: data.id,
    name: local?.name || data.name.replace(/-/g, " "),
    type: data.types.map(t => t.type.name).join(" / "),
    description: local?.description || "",
    stats: data.stats,
    total: data.stats.reduce((sum, s) => sum + s.base_stat, 0),
    image: data.sprites.other?.["official-artwork"]?.front_default || data.sprites.front_default,
    height: data.height,
    weight: data.weight,
    abilities: data.abilities,
    raw: data
  };
}

export async function getCatalog(ids, signal, onBatch) {
  const results = [];
  for (let i = 0; i < ids.length; i += 48) {
    const batch = await Promise.allSettled(ids.slice(i, i + 48).map(id => getPokemon(id, signal)));
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    results.push(...batch.filter(x => x.status === "fulfilled").map(x => x.value));
    onBatch?.([...results]);
  }
  return results;
}

export function sampleCatalog() {
  return sample.map(p => ({ ...p, total: null, image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png` }));
}
