import { Outlet, NavLink, useLocation } from "react-router";
import { useEffect, useState } from "react";
import { useTeamContext } from "./TeamContext.jsx";

const links = [["/","PC Box"],["/team"," Team Overview"],["/pokemon","Browse Pokemon"],["/compare","Compare"],["/quiz","Quiz"],["/about","About"]];

export default function Shell() {
  const { teamIds } = useTeamContext();
  const [dark, setDark] = useState(() => { try { const saved = localStorage.getItem("pokedex-theme"); return saved === null ? matchMedia("(prefers-color-scheme: dark)").matches : saved === "dark"; } catch { return false; } });
  const location = useLocation();
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); try { localStorage.setItem("pokedex-theme", dark ? "dark" : "light"); } catch {} }, [dark]);
  useEffect(() => { const titles = {"/":"Field guide","/team":"Team builder","/compare":"Compare","/quiz":"Quiz","/about":"About","/pokemon":"Pokémon roster"}; document.title = `${titles[location.pathname] || "Pokémon detail"} | Professor Lil's Pokédex`; }, [location.pathname]);
  
  return <div className="pokedex-shell">
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <div className="mx-auto max-w-[1800px] px-3 py-4 pt-4">

      <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-2 dark:bg-red-900 rounded-xl border-4 border-red-900 bg-red-600 p-3 text-white">
        <strong className="mr-3 text-xl">POKÉDEX</strong>
        {links.map(([url,label]) => 
        <NavLink key={url} to={url} end={url === "/"} className={({isActive}) => `rounded-lg px-3 py-2 font-semibold ${isActive 
          ? "bg-white text-red-900 dark:bg-[#C5CDD0] dark:text-black" 
          : "bg-red-800 text-white hover:bg-red-700 dark:bg-red-800 dark:text-white"}`}>
        
        {label}{url === "/team" ? ` (${teamIds.length}/6)` : ""}</NavLink>)}
        <button type="button" aria-pressed={dark} className="ml-auto  rounded-lg border-2 border-white px-3 py-2 font-semibold" onClick={() => setDark(value => !value)}>{dark ? "Light mode" : "Dark mode"}</button>
      </nav>
    </div>
    <div id="main-content"><Outlet /></div>
  </div>
  
}
