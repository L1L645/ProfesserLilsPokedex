import { useEffect, useRef, useState } from "react";

export default function PokemonSearch({ label, value, options, onSelect, inputClass }) {
  const selected = options.find(p => String(p.id) === String(value));
  const [query, setQuery] = useState(selected?.name || "");
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const fieldId = `compare-${label.toLowerCase().replace(/\s/g, "-")}`;

  useEffect(() => {
    setQuery(selected?.name || "");
    setOpen(false);
  }, [value, selected?.name]);

  useEffect(() => {
    function close(event) { if (!root.current?.contains(event.target)) setOpen(false); }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const matches = options.filter(p => `${p.name} ${p.id}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 12);
  function choose(pokemon) { onSelect(String(pokemon.id)); setQuery(pokemon.name); setOpen(false); }

  return <div ref={root} className="relative grid gap-2 font-bold">
    <label htmlFor={fieldId}>{label}</label>
    <input id={fieldId} className={inputClass} type="search" value={query} placeholder="Type a Pokémon name or number" autoComplete="off" aria-expanded={open} aria-controls={`${fieldId}-options`}
      onFocus={() => setOpen(true)} onChange={event => { setQuery(event.target.value); setOpen(true); }}
      onKeyDown={event => {
        if (event.key === "Escape") setOpen(false);
        if (event.key === "Enter" && open && matches.length) { event.preventDefault(); choose(matches[0]); }
      }} />
    {open && <ul id={`${fieldId}-options`} className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border-2 border-red-800 bg-white text-gray-900 shadow-lg">
      {matches.length ? matches.map(p => <li key={p.id}><button type="button" className="w-full px-3 py-2 text-left font-normal hover:bg-red-100 focus:bg-red-100" onClick={() => choose(p)}>{p.name} #{p.id}</button></li>) : <li className="p-3 font-normal">No matching Pokémon</li>}
    </ul>}
  </div>;
}
