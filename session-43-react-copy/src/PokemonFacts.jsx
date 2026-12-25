import { useEffect, useState } from "react";

const typeColors = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD"
};

export default function PokemonFacts({ id, description }) {
  const [facts, setFacts] = useState(null);
  const [species, setSpecies] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setFacts(null);
    setSpecies(null);
    setError("");
    setLoading(true);

    async function loadFacts() {
      try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}/`, { signal: controller.signal });
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();
        if (controller.signal.aborted) return;
        setFacts(data);
        try {
          const speciesResponse = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}/`, { signal: controller.signal });
          if (speciesResponse.ok) {
            const speciesData = await speciesResponse.json();
            if (!controller.signal.aborted) setSpecies(speciesData);
          }
        } catch (speciesError) {
          if (speciesError.name === "AbortError") return;
        }
      } catch (requestError) {
        if (!controller.signal.aborted) setError("Could not load Pokémon facts. Check your connection and try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadFacts();
    return () => controller.abort();
  }, [id]);

  if (loading) return <p role="status">Loading Pokémon facts...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!facts) return null;

  const lore = species?.flavor_text_entries?.find(entry => entry.language.name === "en")?.flavor_text?.replace(/[\n\f\r]/g, " ") || description;
  const genus = species?.genera?.find(entry => entry.language.name === "en")?.genus;
  const statNames = { hp: "HP", attack: "Attack", defense: "Defense", "special-attack": "Sp. Attack", "special-defense": "Sp. Defense", speed: "Speed" };
  const statMax = 255;

  return (
    <div className="space-y-5 text-gray-900">
      <section className="rounded-xl bg-white p-4">
        <h2 className="mb-2 text-xl font-bold text-red-900">Pokédex lore</h2>
        {genus && <p className="mb-2 font-semibold">{genus}</p>}
        <p className="leading-relaxed">{lore || "No Pokédex entry available."}</p>
      </section>

      <section className="rounded-xl bg-white p-5">
  <h2 className="mb-5 text-xl font-bold text-red-900">
    Typing & information
  </h2>

  <div className="mb-6 flex flex-wrap gap-3">
    {facts.types.map(item => (
      <span
        key={item.type.name}
        className="rounded-full px-4 py-2 font-bold capitalize"
        style={{
          backgroundColor: typeColors[item.type.name] || "#777777",
          color: item.type.name === "electric" ? "#222222" : "#FFFFFF"
        }}
      >
        {item.type.name}
      </span>
    ))}
  </div>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

    <div className="rounded-lg bg-slate-100 p-4">
      <p className="text-sm font-semibold text-gray-500">Height</p>
      <p className="mt-1 text-lg font-bold">{facts.height / 10} m</p>
    </div>

    <div className="rounded-lg bg-slate-100 p-4">
      <p className="text-sm font-semibold text-gray-500">Weight</p>
      <p className="mt-1 text-lg font-bold">{facts.weight / 10} kg</p>
    </div>

    <div className="rounded-lg bg-slate-100 p-4">
      <p className="text-sm font-semibold text-gray-500">Abilities</p>
      <p className="mt-1 text-lg font-bold capitalize">
        {facts.abilities.map(item =>
          `${item.ability.name.replace(/-/g, " ")}${item.is_hidden ? " (Hidden)" : ""}`
        ).join(", ")}
      </p>
    </div>

    {species && (
      <div className="rounded-lg bg-slate-100 p-4">
        <p className="text-sm font-semibold text-gray-500">Generation</p>
        <p className="mt-1 text-lg font-bold">
          {species.generation.name.replace("generation-", "Gen ").toUpperCase()}
        </p>
      </div>
    )}

    {species && (
      <div className="rounded-lg bg-slate-100 p-4">
        <p className="text-sm font-semibold text-gray-500">Category</p>
        <p className="mt-1 text-lg font-bold">
          {species.is_legendary
            ? "Legendary"
            : species.is_mythical
            ? "Mythical"
            : "Standard"}
        </p>
      </div>
    )}

    {species?.habitat && (
      <div className="rounded-lg bg-slate-100 p-4">
        <p className="text-sm font-semibold text-gray-500">Habitat</p>
        <p className="mt-1 text-lg font-bold capitalize">
          {species.habitat.name}
        </p>
      </div>
    )}

  </div>
</section>
    </div>
  );
}
