export const types = ["normal","fire","water","electric","grass","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"];

export async function typeProfile(defending, signal) {
  const incoming = {};
  for (const name of defending) {
    const response = await fetch(`https://pokeapi.co/api/v2/type/${name.toLowerCase()}/`, { signal });
    if (!response.ok) throw new Error("Could not load type chart");
    const relations = (await response.json()).damage_relations;
    for (const item of relations.double_damage_from) incoming[item.name] = (incoming[item.name] || 1) * 2;
    for (const item of relations.half_damage_from) incoming[item.name] = (incoming[item.name] || 1) * .5;
    for (const item of relations.no_damage_from) incoming[item.name] = 0;
  }
  return types.map(type => ({ type, multiplier: incoming[type] ?? 1 }));
}

export function weaknesses(profiles) {
  const count = {};
  profiles.forEach(profile => profile?.filter(item => item.multiplier > 1).forEach(item => { count[item.type] = (count[item.type] || 0) + 1; }));
  return Object.entries(count).filter(([, number]) => number >= 2).sort((a,b) => b[1]-a[1]);
}
