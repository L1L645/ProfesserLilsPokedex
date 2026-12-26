import { useEffect, useState } from "react";
import { pokemonList } from "./pokemon.js";
const pool = pokemonList.slice(0,25);
function shuffle(items) { const copy=[...items]; for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy; }
function makeRounds() { return shuffle(pool).slice(0,8).map(p => ({pokemon:p,choices:shuffle([p,...shuffle(pool.filter(x=>x.id!==p.id)).slice(0,3)])})); }

export default function QuizPage() {
  const [rounds,setRounds] = useState(makeRounds);
  const [index,setIndex] = useState(0);
  const [answer,setAnswer] = useState(null);
  const [score,setScore] = useState(0);
  const [streak,setStreak] = useState(0);
  const [bestStreak,setBestStreak] = useState(0);
  const [bestScore,setBestScore] = useState(() => { try { return Number(localStorage.getItem("pokedex-quiz-best")) || 0; } catch { return 0; } });
  const [notice,setNotice] = useState("");
  const done = index >= rounds.length;
  const current = rounds[index];

  function choose(choice) {
    if(answer !== null) return;
    setAnswer(choice);
    const correct = choice === current.pokemon.id;
    const nextScore = score + Number(correct);
    const nextStreak = correct ? streak + 1 : 0;
    setScore(nextScore);setStreak(nextStreak);setBestStreak(v => Math.max(v,nextStreak));
    if(nextScore>bestScore){setBestScore(nextScore);try{localStorage.setItem("pokedex-quiz-best",String(nextScore));}catch{}}
    setNotice(correct ? "Correct!" : `Not quite. It was ${current.pokemon.name}.`);
  }

  function next(){setIndex(v=>v+1);setAnswer(null);setNotice("");}
  function restart(){setRounds(makeRounds());setIndex(0);setAnswer(null);setScore(0);setStreak(0);setBestStreak(0);setNotice("");}

  useEffect(() => {function handle(event){if(done || ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName))return;if(answer===null && ["1","2","3","4"].includes(event.key)){choose(current.choices[Number(event.key)-1].id);}else if(answer!==null && event.key==="Enter"){next();}}window.addEventListener("keydown",handle);return()=>window.removeEventListener("keydown",handle);},[answer,index,rounds]);
  return <main className="mx-auto max-w-3xl p-5">
    <section className="rounded-2xl border-4 border-red-900 bg-red-50 p-6">
      <h1 className="text-3xl font-extrabold text-red-900">Who's that Pokémon?</h1>
    {done ? 
    <div className="mt-5 space-y-3">
      <h2 className="text-2xl font-bold">Quiz complete!
        </h2>
        <p>Score: {score}/8 · Accuracy: {Math.round(score/8*100)}%</p>
        <p>Best streak this game: {bestStreak} · Best score: {bestScore}</p>
        <button className="rounded-lg bg-red-600 px-4 py-3 font-bold text-white" onClick={restart}>Play again
          </button>
          </div> : <>
          <p className="mt-4">Round {index+1} of 8 · Score {score} · Streak {streak} · Best {bestScore}</p>
          <div className="mt-4 rounded-xl bg-slate-200 p-5">
            <img className="mx-auto h-56 w-56 object-contain [image-rendering:pixelated]" src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${current.pokemon.id}.png`} alt={answer===null?"Mystery Pokémon silhouette":current.pokemon.name} style={{filter:answer===null?"brightness(0)":"none"}} /></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">{current.choices.map((p,i)=><button key={p.id} disabled={answer!==null} onClick={()=>choose(p.id)} className={`rounded-lg border-2 p-3 font-bold disabled:opacity-100 ${answer!==null&&p.id===current.pokemon.id?"border-green-800 bg-green-200":answer===p.id?"border-red-800 bg-red-200":"border-red-800 bg-white"}`}>{i+1}. {p.name}{answer!==null&&p.id===current.pokemon.id?" · Correct":answer===p.id?" · Wrong":""}</button>)}</div>
            <p role="status" className="mt-4 font-semibold">{notice}</p>{answer!==null&&<button className="mt-3 rounded-lg bg-red-600 px-4 py-3 font-bold text-white" onClick={next}>Continue (Enter)</button>}</>}
  </section>
  </main>;
}
