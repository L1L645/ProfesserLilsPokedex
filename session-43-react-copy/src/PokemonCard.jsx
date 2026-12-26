import { useEffect, useState } from "react";
import PokemonDetails from "./PokemonDetails.jsx";



// this is for the type colors. LIL wrote this
export default function PokemonCard({ pokemon, selected, onTeamToggle, isCaptain, locked }) {
const typeColors = {
  Normal: "bg-gray-200 text-gray-800",
  Fire: "bg-red-100 text-red-800",
  Water: "bg-blue-100 text-blue-800",
  Electric: "bg-yellow-100 text-yellow-800",
  Grass: "bg-green-100 text-green-800",
  Ice: "bg-cyan-100 text-cyan-800",
  Fighting: "bg-orange-200 text-orange-900",
  Poison: "bg-fuchsia-200 text-fuchsia-900",
  Ground: "bg-amber-200 text-amber-900",
  Flying: "bg-sky-200 text-sky-900",
  Psychic: "bg-pink-200 text-pink-900",
  Bug: "bg-lime-200 text-lime-900",
  Rock: "bg-stone-200 text-stone-800",
  Ghost: "bg-purple-200 text-purple-900",
  Dragon: "bg-indigo-200 text-indigo-900",
  Dark: "bg-slate-700 text-white",
  Steel: "bg-zinc-300 text-zinc-900",
  Fairy: "bg-rose-200 text-rose-900",
  psychic: "bg-purple-200 text-rose-900",
};

// reference the website
  const animatedImage = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${pokemon.id}.gif`;
  const [stillFrame, setStillFrame] = useState(null);
  
  const [showDetails, setShowDetails] = useState(false);
  const [level, setLevel] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setStillFrame(null);
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (!context) return;
        context.drawImage(image, 0, 0);
        setStillFrame(canvas.toDataURL("image/png"));
      } catch (error) {
        console.warn("Could not capture still GIF frame", error);
      }
    };

    // this is to pause the gif
    image.src = animatedImage;
    return () => {
      cancelled = true;          
      image.onload = null;
    };
  }, [animatedImage]);

  // rules for the hovering card thing
  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`dark:bg-slate-900 rounded-xl border-2 p-5 shadow-sm transition hover:shadow-xl ${selected ? "border-green-600 bg-green-50" : "border-red-200 bg-white hover:border-red-600"}`}
    >
      <div className="flex items-center justify-center rounded-lg bg-red-50 p-5">
        <img
          src={!isHovered && stillFrame ? stillFrame : animatedImage}
          alt={pokemon.name}
          className="pokedex-sprite-fixed"
          style={{ width: 160, height: 160, objectFit: "contain", imageRendering: "pixelated" }}
          loading="lazy"
        />
      </div>
      <p className="mt-4 text-sm font-semibold text-red-500">No. {pokemon.id}</p>
      <h3 className="text-xl font-extrabold text-gray-800">{pokemon.name}</h3>
{isCaptain && <p className="font-bold text-amber-700">⭐ Captain</p>}
      <span className={`mt-2  inline-block rounded-full px-3 py-1 text-xs font-bold ${typeColors[pokemon.type?.split(" / ")[0]] || "bg-gray-100 text-gray-800"}`}>
  {pokemon.type}
</span>

            <button
  type="button"
  aria-pressed={selected}
  disabled={locked}
  onClick={() => onTeamToggle(pokemon.id)}
  className="mt-4 w-full  rounded-lg bg-red-500 px-4 py-2 font-bold text-white hover:bg-red-600"
>
        {selected ? "Remove from team" : "Select for team"}
      </button>
      <p className="mt-2 text-center text-sm font-semibold text-gray-800">
        {selected ? "On your team" : "Not selected"}
      </p>
      <button
        type="button"
        aria-expanded={showDetails}
        onClick={() => setShowDetails(previous => !previous)}
        className="mt-3 w-full rounded-lg border border-red-400 bg-white px-4 py-2 font-semibold text-red-700 hover:bg-red-50"
      >
        {showDetails ? "Hide details" : "Show details"}
      </button>
      {showDetails && (
  <div className="pokemon-details-panel" bg-white dark:bg-slate-900>

    <PokemonDetails
      key={pokemon.id}
      id={pokemon.id}
    />

    <p className="font-semibold">
      Training level: {level} / 5
    </p>
          <p className="text-sm text-gray-600 dark:text-white">{pokemon.description}</p>
          <p className="font-semibold text-gray-600 dark:text-white">Training level: {level} / 5</p>
          <div className="flex flex-wrap gap-2 ">
            <button type="button" disabled={level === 0}
              onClick={() => setLevel(previous => Math.max(0, previous - 1))}
              className="rounded-lg bg-red-500 px-3 py-2 font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40">-1</button>
            <button type="button" disabled={level === 5}
              onClick={() => setLevel(previous => Math.min(5, previous + 1))}
              className="rounded-lg bg-red-500 px-3 py-2 font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40">+1</button>
            <button type="button" onClick={() => setLevel(0)}
              className="rounded-lg border border-red-400 bg-white px-3 py-2 font-semibold text-red-700 hover:bg-red-50">Reset level</button>
            

          </div>
        </div>
        
      )}
    </article>
  );
}
