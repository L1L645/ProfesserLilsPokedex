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
    <header className="bg-red-600 dark:bg-red-900 rounded-xl p-8 shadow-lg text-white">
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
        PC Box
      </h1>

      <p className="mt-2 text-red-100">
      
      </p>
      <button className="bg-white dark:bg-[#C5CDD0]" type="button" onClick={showTeamHelp}>
  Team help
</button>
<button className="bg-white dark:bg-[#C5CDD0]" type="button" onClick={showRosterHelp}>
  Roster help
</button>


    

    </header>
  );
}