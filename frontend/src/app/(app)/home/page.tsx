import Link from "next/link";
const feedTabs = ["For You", "Following", "Trending", "Live", "Upcoming"];
export default function HomeDashboardPage() {
  return <div>
    <section className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.2em] text-lime">YOUR GAME SPACE</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">The feed is warming up.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted">Discover challenges, play with your people and turn every idea into a game worth sharing.</p></div><Link href="/create" className="rounded-xl bg-lime px-5 py-3 text-sm font-bold text-ink">＋ Create a game</Link></section>
    <div className="mt-8 flex gap-2 overflow-x-auto border-b border-line pb-3">{feedTabs.map((tab,index)=><span key={tab} className={`shrink-0 rounded-full px-4 py-2 text-sm ${index===0?"bg-lime font-semibold text-ink":"border border-line text-muted"}`}>{tab}</span>)}</div>
    <section className="surface mt-7 overflow-hidden"><div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center"><div><div className="text-4xl" aria-hidden="true">🎮 ⚡ 🧠</div><h2 className="mt-5 text-2xl font-bold">Your next favourite game starts here.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted">Create a quiz, Quick Fire round, Image Challenge or Emoji Guess game. Build your questions, set the clock and publish when you are ready.</p></div><Link href="/create" className="rounded-xl border border-lime/40 px-5 py-3 text-center text-sm font-bold text-lime hover:bg-lime/5">Open Creator Studio →</Link></div></section>
    <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[
      {icon:"⚽",title:"Football",text:"Predictions, trivia and fan challenges."},{icon:"🎧",title:"Music",text:"Afrobeats, lyrics and artist battles."},{icon:"🎬",title:"Nollywood",text:"Movie moments and emoji guesses."},{icon:"🛰️",title:"Tech",text:"Tech culture, products and brain teasers."},{icon:"🧠",title:"Brain Games",text:"Quick thinking and friendly competition."},{icon:"🎓",title:"Campus",text:"Games built for campus communities."}
    ].map((category)=><article key={category.title} className="surface p-5"><span className="text-2xl" aria-hidden="true">{category.icon}</span><h3 className="mt-3 font-bold">{category.title}</h3><p className="mt-1 text-sm text-muted">{category.text}</p></article>)}</section>
    <p className="mt-8 text-center text-xs text-muted">Every game is social. Every challenge can become a community. Anyone can become a host.</p>
  </div>;
}
