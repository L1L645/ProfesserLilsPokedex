export function filterRoster(roster, query, type) {
  const search = query.toLowerCase().trim();
  return roster.filter(pokemon => {
    const matchesSearch = pokemon.name.toLowerCase().includes(search);
    const matchesType = type === "All" || (pokemon.type || "").split("/").map(value => value.trim().toLowerCase()).includes(type.toLowerCase());
    return matchesSearch && matchesType;
  });
}
