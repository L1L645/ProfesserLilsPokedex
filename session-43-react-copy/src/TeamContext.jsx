import { createContext, useContext } from "react";
import useTeam from "./useTeam.js";
import { pokemonList } from "./pokemon.js";

const TeamContext = createContext(null);

export function TeamProvider({ children }) {
  const team = useTeam(pokemonList);
  return <TeamContext.Provider value={team}>{children}</TeamContext.Provider>;
}
export function useTeamContext() { return useContext(TeamContext); }
