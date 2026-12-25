import { useEffect, useState } from "react";

const ENDPOINT = "https://pokeapi.co/api/v2/pokemon";

function readCachedFacts(id) {
  try {
    const stored = localStorage.getItem(`pokedex-facts-${id}`);
    if (!stored) return null;
    const value = JSON.parse(stored);
    if (!value || typeof value.height !== "number" || typeof value.weight !== "number" || typeof value.primaryType !== "string" || typeof value.fetchedAt !== "number") return null;
    return value;
  } catch {
    return null;
  }
}

export default function PokemonDetails({ id }) {
  const [data, setData] = useState(() => readCachedFacts(id));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;
    const cached = readCachedFacts(id);
    setData(cached);
    setError("");
    setLoading(!cached);
    setRefreshing(Boolean(cached) && attempt > 0);

    if (cached && attempt === 0) return () => controller.abort();

    async function loadDetails() {
      try {
        const response = await fetch(`${ENDPOINT}/${id}/`, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        const facts = {
          height: result.height,
          weight: result.weight,
          primaryType: result.types[0].type.name,
          fetchedAt: Date.now()
        };
        if (!ignore) {
          setData(facts);
          try { localStorage.setItem(`pokedex-facts-${id}`, JSON.stringify(facts)); } catch {}
          setError("");
        }
      } catch (problem) {
        if (!ignore && problem.name !== "AbortError") setError(cached ? "Could not refresh Pokémon details. Saved facts are still available." : "Could not load Pokémon details.");
      } finally {
        if (!ignore) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadDetails();
    return () => { ignore = true; controller.abort(); };
  }, [id, attempt]);

  function retry() {
    setAttempt(previous => previous + 1);
  }

  function clearSavedFacts() {
    try { localStorage.removeItem(`pokedex-facts-${id}`); } catch {}
    setData(null);
    setAttempt(previous => previous + 1);
  }

//   displaying the loading for pokemon, and stuff for pokemon data
  return (
    <div className="space-y-3 text-sm text-gray-800">
      {loading && !data && <p role="status">Loading Pokémon details…</p>}
      {data && (
        <>
          <dl className="facts space-y-2 dark:bg-slate-900 rounded-lg border-2 border-gray-500 bg-slate-100 p-3">
            <div><dt className="font-bold">Height</dt><dd>{data.height / 10} m</dd></div>
            <div><dt className="font-bold">Weight</dt><dd>{data.weight / 10} kg</dd></div>
            <div><dt className="font-bold">Primary type</dt><dd>{data.primaryType}</dd></div>
          </dl>
          <p className="text-xs text-gray-700">Saved copy · Last fetched: {new Date(data.fetchedAt).toLocaleString()}</p>
        </>
      )}
      {refreshing && <p role="status">Refreshing facts…</p>}
      {error && <p role="alert" className="rounded-lg bg-yellow-100 p-2 text-red-900">{error}</p>}
      {(!data && error) && <button type="button" onClick={retry} className="rounded-lg bg-sky-500 px-3 py-2 font-bold text-white">Try again</button>}
      {data && (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={refreshing} onClick={retry} className="rounded-lg bg-sky-500 px-3 py-2 font-bold text-white disabled:opacity-50">Refresh facts</button>
          <button type="button" onClick={clearSavedFacts} className="rounded-lg border-2 border-red-600 bg-white px-3 py-2 font-bold text-red-700">Clear saved facts</button>
        </div>
      )}
    </div>
  );
}
