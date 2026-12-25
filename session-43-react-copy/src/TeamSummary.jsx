const button = "rounded-lg border-2 border-red-800 bg-white px-3 py-1 font-semibold text-red-800 disabled:opacity-40";

export default function TeamSummary({ members, captainId, pending, onRemove, onClear, onCaptain, onReplace, onCancel, onRandom }) {
  const choosing = Boolean(pending);

  return (
    <section className="space-y-3 rounded-xl border-2 border-red-800 bg-red-50 p-4" aria-label="Your team">
      <h2 className="text-xl font-extrabold">Your team</h2>
      <p role="status">Team count: {members.length} / 6</p>
      {members.length === 0 && <p>Your team is empty.</p>}
      
{/* makes one of them special */}

      <ul className="space-y-2">
        {members.map((pokemon) => (
          <li key={pokemon.id} className="flex flex-wrap items-center gap-2">
            {/* testing icons */}
            <img
  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
  alt=""
  className="h-12 w-12"
/>
            <span className="font-bold">{pokemon.name} {captainId === pokemon.id && "⭐ Captain"}</span>
            <button type="button" className={button} disabled={choosing} onClick={() => onCaptain(pokemon.id)}>Make captain</button>
            <button type="button" className={button} disabled={choosing} onClick={() => onRemove(pokemon.id)}>Remove</button>
          </li>
        ))}
      </ul>
{/* this is to replace your bois */}
      {pending && (
        <div className="space-y-2 rounded-lg bg-yellow-100 p-3">
          <p>{pending.name} is waiting to join. Who should it replace?</p>
          <div className="flex flex-wrap gap-2">
            {members.map((pokemon) => (
              <button key={pokemon.id} type="button" className={button} onClick={() => onReplace(pokemon.id)}>Replace {pokemon.name}</button>
            ))}
            <button type="button" className={button} onClick={onCancel}>Cancel</button>
          </div>
        </div>
      )}
      <button type="button" className={`${button} rainbow`} disabled={choosing} onClick={onRandom}>
         Random team
      </button>
      <button type="button" className={button} disabled={choosing || members.length === 0} onClick={onClear}>Clear team</button>
    </section>
  );
}