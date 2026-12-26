import { useState } from "react";
import Section from "./Section.jsx";
import Header from "./Header";
import PokemonCard from "./PokemonCard";
import Footer from "./Footer";
import Body from "./Body.jsx";
import "./App.css";
import TrainerNote from "./TrainerNote";
import TeamSummary from "./TeamSummary.jsx";
import { useTeamContext } from "./TeamContext.jsx";
import { Link } from "react-router";
import { roster } from "./pokemon.js";

// add pokemon stuff
const pokemonList = roster;

// add new types here, also change starters
const pokemonTypes = ["Bug", "Electric", "Fire", "Flying", "Ghost", "Grass", "Normal", "Rock", "Water", "Dark", "Poison", "Dragon",];
const starterIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 133];
const fieldClass = "w-full rounded-md border border-red-800 bg-white px-3 py-2 text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700";

// search stuff
export default function App() {
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [sortOrder, setSortOrder] = useState("number");

   const { teamIds, captainId, pendingId, toggleMember, replaceMember, cancelReplace, setCaptainId, clearTeam, randomTeam } = useTeamContext();
  const members = teamIds.map((id) => pokemonList.find((pokemon) => pokemon.id === id) || { id, name: `Pokemon #${id}`, type: "Normal", description: "" });
  const pending = pokemonList.find((pokemon) => pokemon.id === pendingId);

  // filter
  const searchText = search.trim().toLowerCase();
  const matchingPokemon = pokemonList.filter(pokemon => {
    const matchesSearch = pokemon.name.toLowerCase().includes(searchText);
    const matchesType = selectedType === "" || (pokemon.type || "").split(" / ").includes(selectedType);
    return matchesSearch && matchesType;
  });

  const sortedPokemon = [...matchingPokemon].sort((a, b) =>
    sortOrder === "name" ? a.name.localeCompare(b.name) : a.id - b.id
  );
  const starters = sortedPokemon.filter(pokemon => starterIds.includes(pokemon.id));
  const otherPokemon = sortedPokemon.filter(pokemon => !starterIds.includes(pokemon.id));

  function clearFilters() {
    setSearch("");
    setSelectedType("");
    setSortOrder("number");
  }

  // grid layout
  return (

    

    <div className="min-h-screen px-4 py-8">
     
<div class="mx-auto max-w-[1800px] bg-white dark:bg-slate-900 rounded-2xl shadow-xl px-6 py-8">
  

        <Header />

        {/* new session 51 test */}
        <nav aria-label="Main navigation" className="mt-4 flex flex-wrap gap-4">
  {/* <Link to="/pokemon" className="rounded-lg bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700">
    Browse Pokémon
  </Link>

  <Link to="/about" className="rounded-lg bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700">
    About
  </Link> */}
</nav>
        
        <main id="roster" className="mt-6 space-y-8">
          <Section title="Poke Search">
          
          </Section>

          <div className="grid gap-3 rounded-xl border border-red-800 bg-red-50 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
            <label className="grid gap-1 text-sm font-medium text-gray-800">
              Search by name
              <input type="search" className={fieldClass} value={search}
                onChange={event => setSearch(event.target.value)} placeholder="Search Pokémon..." />
            </label>
            <label className="grid gap-1 text-sm font-medium text-gray-800">
              Pokémon type
              <select className={fieldClass} value={selectedType}
                onChange={event => setSelectedType(event.target.value)}>
                <option value="">All Types</option>
                {pokemonTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium text-gray-800">
              Sort by
              <select className={fieldClass} value={sortOrder}
                onChange={event => setSortOrder(event.target.value)}>
                <option value="number">Pokédex number</option>
                <option value="name">Name A-Z</option>
              </select>
            </label>
            <button type="button" className={`${fieldClass} text-sm font-medium hover:bg-red-100`}
              onClick={clearFilters}>Clear Filters</button>
          </div>

                   <TeamSummary members={members} captainId={captainId} pending={pending}
            onRemove={toggleMember} onClear={clearTeam} onCaptain={setCaptainId}
            onReplace={replaceMember} onCancel={cancelReplace} onRandom={randomTeam}/>

          <p role="status" className="font-semibold text-gray-700">
            Showing {matchingPokemon.length} of {pokemonList.length} Pokémon
          </p>
          {matchingPokemon.length === 0 ? (
            <p className="rounded-xl border border-red-800 bg-red-50 p-4 text-red-700">
              No Pokémon match these filters.
            </p>
          ) : (
            <>
              {starters.length > 0 && (
                <Section title=" Starters">
                  <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                    {starters.map(pokemon => (
  <PokemonCard key={pokemon.id} pokemon={pokemon}
    selected={teamIds.includes(pokemon.id)} onTeamToggle={toggleMember}
    isCaptain={captainId === pokemon.id} locked={pendingId !== null} />
))}
                  </div>
                </Section>
              )}
              {otherPokemon.length > 0 && (
                <Section title="Other Pokemon">
                 <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                  {otherPokemon.map(pokemon => (
  <PokemonCard key={pokemon.id} pokemon={pokemon}
    selected={teamIds.includes(pokemon.id)} onTeamToggle={toggleMember}
    isCaptain={captainId === pokemon.id} locked={pendingId !== null} />
))}
                  </div>
                </Section>
              )}
            </>
          )}
          <Section title="Field Notebook">
  <TrainerNote pokemonList={pokemonList} />
</Section>
        </main>
        <Footer />
        <Body />
      </div>
    </div>
  );
}

