import { useEffect, useState } from "react";
const NOTE_KEY = "pokedex-notes";


const field = "w-full rounded-xl border-[3px] border-gray-800 bg-white px-3 py-2 font-normal text-gray-900";
const label = "grid gap-1 font-bold text-white";

export default function TrainerNote({ pokemonList }) {
  const [draft, setDraft] = useState({ pokemonId: "", title: "", text: "" });
  const [notes, setNotes] = useState(() => {
  try {
    const savedNotes = localStorage.getItem(NOTE_KEY);
    const parsed = savedNotes ? JSON.parse(savedNotes) : [];
    return Array.isArray(parsed) && parsed.every(note => note && typeof note.id === "number" && typeof note.pokemonId === "number" && typeof note.title === "string" && typeof note.text === "string") ? parsed : [];
  } catch {
    return [];
  }
});
const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [noteFilter, setNoteFilter] = useState("");
  useEffect(() => {
  localStorage.setItem(NOTE_KEY, JSON.stringify(notes));
}, [notes]);

  function startEdit(note) {
    setEditingId(note.id);
    setDraft({ pokemonId: String(note.pokemonId), title: note.title, text: note.text });
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft({ pokemonId: "", title: "", text: "" });
    setError("");
  }

  function deleteNote(id) {
    setNotes(previous => previous.filter(note => note.id !== id));
    if (editingId === id) cancelEdit();
  }

  function updateDraft(event) {
    const { name, value } = event.target;
    setDraft({ ...draft, [name]: value });
  }

  // rules for submission
  function handleSubmit(event) {
    event.preventDefault();
    const title = draft.title.trim();
    const text = draft.text.trim();

    if (draft.pokemonId === "") return setError("Choose a Pokémon.");
    if (title.length < 3 || title.length > 30) return setError("Title must be 3 to 30 characters.");
    if (text.length < 5) return setError("Enter at least 5 characters.");
    if (text.length > 80) return setError("Use 80 characters or fewer.");

    setError("");
    if (editingId !== null) {
      setNotes(previous => previous.map(note => note.id === editingId ? { ...note, pokemonId: Number(draft.pokemonId), title, text } : note));
      setEditingId(null);
    } else {
      const newNote = { id: Date.now(), pokemonId: Number(draft.pokemonId), title: title, text: text };
      setNotes(previous => [newNote, ...previous]);
    }
    setDraft({ pokemonId: "", title: "", text: "" });
  }


//   this for submitting and form style
  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="grid gap-4 dark:bg-red-900 rounded-2xl border-4 border-red-900 bg-red-600 p-6 shadow-[0_6px_0_#800018] md:grid-cols-2">
        <label className={label}>
          Pokémon
          <select name="pokemonId" className={field} value={draft.pokemonId} onChange={updateDraft}>
            <option value="">Choose a Pokémon</option>
            {pokemonList.map(pokemon => (
              <option key={pokemon.id} value={pokemon.id}>{pokemon.name}</option>
            ))}
          </select>
        </label>

        <label className={label}>
          Title
          <input name="title" className={field} value={draft.title} onChange={updateDraft} />
        </label>

        <label className={`${label} md:col-span-2`}>
          Note
          <textarea name="text" rows="3" className={field} value={draft.text} onChange={updateDraft} />
        </label>

        {error && (
          <p role="alert" className="rounded-xl border-[3px] border-gray-800 bg-yellow-300 px-3 py-2 font-bold md:col-span-2">
            {error}
          </p>
        )}

        <button type="submit" className="justify-self-start rounded-xl border-[3px] border-gray-800 bg-sky-500 px-8 py-3 font-bold text-white shadow-[0_4px_0_#99001b] hover:bg-sky-600 md:col-span-2">
          {editingId === null ? "Save note" : "Save changes"}
        </button>
        {editingId !== null && <button type="button" onClick={cancelEdit} className="rounded-xl border-[3px] border-gray-800 bg-white px-8 py-3 font-bold text-gray-900">Cancel edit</button>}
      </form>

      <label className="grid max-w-sm gap-1 font-bold text-gray-800">
        Filter notes by Pokémon
        <select className={field} value={noteFilter} onChange={event => setNoteFilter(event.target.value)}>
          <option value="">All Pokémon</option>
          {pokemonList.map(pokemon => <option key={pokemon.id} value={pokemon.id}>{pokemon.name}</option>)}
        </select>
      </label>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {notes.filter(note => noteFilter === "" || note.pokemonId === Number(noteFilter)).map(note => (
          <li key={note.id} className="break-words dark:bg-slate-900 rounded-2xl border-[3px] border-red-900 bg-red-50 p-4 shadow-[0_5px_0_#99001b]">
            <p className="font-bold text-red-600">
              {pokemonList.find(pokemon => pokemon.id === note.pokemonId)?.name}
            </p>
            <h3 className="text-xl font-extrabold text-gray-800">{note.title}</h3>
            <p className="mt-2 dark:bg-slate-900 rounded-xl border-[3px] border-gray-600 bg-slate-300 p-3">{note.text}</p>

            {/* assignment stuff/ edit and delete notes */}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => startEdit(note)} className="rounded-lg bg-sky-500 px-3 py-2 font-bold text-white">Edit</button>
              <button type="button" onClick={() => deleteNote(note.id)} className="rounded-lg bg-red-600 px-3 py-2 font-bold text-white">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}