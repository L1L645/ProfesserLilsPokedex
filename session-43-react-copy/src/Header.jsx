import { Link } from "react-router";
export default function Header() {

  function showTeamHelp() {
  alert("Select the Pokemon you want on your team.");
}

function showRosterHelp() {
  alert("Browse the Pokémon roster, search by name or type, and open a Pokémon to see its details.");
}
// For the pokedex light
  return (
    <header className="bg-red-600 rounded-xl p-8 shadow-lg text-white">
      {/* Pokedex Lights */}
<div className="pokedex-lights" aria-hidden="true">
  <div className="pokedex-main-light"></div>

  <div className="pokedex-small-lights">
    <span className="light-red"></span>
    <span className="light-yellow"></span>
    <span className="light-green"></span>
  </div>
</div>
{/* header viseals */}

      <h1 className="text-4xl font-extrabold">
        POKEDEX
      </h1>

      <p className="mt-2 text-red-100">
      
      </p>
      <button type="button" onClick={showTeamHelp}>
  Team help
</button>
<button type="button" onClick={showRosterHelp}>
  Roster help
</button>


      <Link
        to="/pokemon"
        className="mt-5 inline-block rounded-lg bg-white px-5 py-2 font-bold text-red-600 hover:bg-red-100 transition"
      >
        Browse Pokemon
      </Link>

    </header>
  );
}