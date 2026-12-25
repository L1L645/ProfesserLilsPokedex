import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import useCatalog from "./useCatalog.js";
import { types } from "./typeChart.js";
import { useTeamContext } from "./TeamContext.jsx";

export default function Roster() {
  const { items, loading, notice, source, setSource, retry } = useCatalog();
  const { teamIds, toggleMember } = useTeamContext();
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const type = params.get("type") || "all";
  const sort = params.get("sort") || "number";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const view = params.get("view") === "list" ? "list" : "grid";
  const [draft, setDraft] = useState(search);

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

  useEffect(() => setDraft(search), [search]);
  useEffect(() => {
    const timer = setTimeout(() => { if (draft !== search) update({ search: draft, page: "1" }); }, 250);
    return () => clearTimeout(timer);
  },
  
  [draft, search]);
  function update(changes) { setParams(old => { const next = new URLSearchParams(old);
     Object.entries(changes).forEach(([key, value]) => { if (!value || value === "all" || value === "1" || value === "number" || value === "grid") next.delete(key); else next.set(key, value); }); 
     return next; }); }
  const filtered = items.filter(p => (p.name.toLowerCase().includes(search.toLowerCase().trim()) || String(p.id).includes(search.trim())) && (type === "all" || (p.type || "").toLowerCase().split(" / ").includes(type)));
  const sorted = [...filtered].sort((a,b) => sort === "name" ? a.name.localeCompare(b.name) : a.id - b.id);
  const totalPages = Math.max(1, Math.ceil(sorted.length / 12));
  const currentPage = Math.min(page, totalPages);
  const visible = sorted.slice((currentPage - 1) * 12, currentPage * 12);
  const input = "w-full rounded-lg border-2 border-red-800 bg-white px-3 py-2 text-gray-900";
  return <main className="mx-auto max-w-6xl px-4 py-8">
    <div className="rounded-2xl border-4 border-red-900 bg-red-50 p-5 shadow-xl sm:p-8">
      <h1 className="text-3xl font-extrabold text-red-900">Pokémon Field Guide</h1>
      <p className="mt-2 text-gray-700">Browse the National Pokédex, find a Pokémon and build your team.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1 font-semibold">Search by name or number
          <input className={input} type="search" value={draft} onChange={e => setDraft(e.target.value)} />
          </label>
        <label className="grid gap-1 font-semibold">Type
          <select className={input} value={type} onChange={e => update({ type: e.target.value, page: "1" })}>
            <option value="all">All types
              </option>{types.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              </label>
        <label className="grid gap-1 font-semibold">Sort by
          <select className={input} value={sort} onChange={e => update({ sort: e.target.value, page: "1" })}>
            <option value="number">Pokédex number
              </option>
              <option value="name">Name A-Z</option>
              </select>
              </label>
        <label className="grid gap-1 font-semibold">View
          <select className={input} value={view} onChange={e => update({ view: e.target.value })}>
            <option value="grid">Grid
              </option>
              <option value="list">List
                </option>
                </select>
                </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="rounded-lg border-2 border-red-800 bg-white px-4 py-2 font-bold" onClick={() => { setDraft(""); setParams({}); }}>Clear filters</button>
        <button type="button" className="rounded-lg border-2 border-red-800 bg-white px-4 py-2 font-bold" onClick={() => setSource(source === "sample" ? "live" : "sample")}>Use {source === "sample" ? "live" : "classroom sample"} data</button>
        <p role="status" className="font-semibold">Showing {visible.length} of {filtered.length} Pokémon{loading ? " · Loading more Pokémon…" : ""}</p>
      </div>
      {notice && <p role="alert" className="mt-3 rounded-lg bg-yellow-100 p-3 text-gray-900">{notice} 
        <button onClick={retry} className="underline">Try live data again</button>
        </p>}
      {loading && items.length === 0 && <div role="status" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({length:12},(_,i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-slate-200" />)}</div>}
      {!loading && filtered.length === 0 && <p className="mt-5 rounded-lg bg-white p-5">No Pokémon match your filters.</p>}
      <ul className={`mt-5 grid gap-4 ${view === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}>
        {visible.map(p => <li key={p.id} className={`rounded-xl border-2 border-red-800 bg-white p-3 shadow-sm ${view === "list" ? "flex flex-wrap items-center gap-4" : ""}`}>
          <Link to={`/pokemon/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-4 focus-visible:outline-sky-500">
            <img className="h-20 w-20 shrink-0 object-contain" src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${p.id}.gif`} alt={p.name} loading="lazy" />
            <span className="min-w-0"><strong className="block text-gray-900">No. {p.id} · {p.name}</strong>
            <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${typeColors[p.type?.split(" / ")[0]] || "bg-gray-100 text-gray-800"}`}>
  {p.type}
</span>
            <span className="block text-sm text-gray-600">{p.total == null ? "Sample data" : `Base stats: ${p.total}`}</span></span>
          </Link>
          <button type="button" aria-pressed={teamIds.includes(p.id)} disabled={!teamIds.includes(p.id) && teamIds.length >= 6} onClick={() => toggleMember(p.id)} className="mt-2 rounded-lg bg-red-600 px-3 py-2 font-bold text-white disabled:opacity-50">{teamIds.includes(p.id) ? "Remove" : "Add to team"}</button>
        </li>)}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button className="rounded-lg border-2 border-red-800 bg-white px-4 py-2 font-bold disabled:opacity-40" disabled={currentPage === 1} onClick={() => update({ page: String(currentPage - 1) })}>Previous</button>
        <span role="status">Page {currentPage} of {totalPages}</span>
        <button className="rounded-lg border-2 border-red-800 bg-white px-4 py-2 font-bold disabled:opacity-40" disabled={currentPage >= totalPages} onClick={() => update({ page: String(currentPage + 1) })}>Next</button>
      </div>
    </div>
  </main>;
}

