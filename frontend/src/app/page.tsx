const categories = ["Football", "Music", "Nollywood", "Tech", "Brain Games", "Campus"];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-5 sm:px-8">
      <header className="flex items-center justify-between border-b border-line pb-5">
        <a href="/" className="focus-ring rounded-lg text-xl font-black tracking-tight">
          WOWgAIm<span className="text-lime">.</span>
        </a>
        <nav className="hidden items-center gap-7 text-sm text-muted md:flex" aria-label="Main navigation">
          <a className="hover:text-white" href="#discover">Discover</a>
          <a className="hover:text-white" href="#how-it-works">How it works</a>
          <a className="hover:text-white" href="#communities">Communities</a>
        </nav>
        <div className="flex items-center gap-2">
          <a href="/join" className="focus-ring rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-lime/60">
            Join game
          </a>
          <a href="/create" className="focus-ring rounded-full bg-lime px-4 py-2 text-sm font-bold text-ink hover:bg-white">
            Create a game
          </a>
        </div>
      </header>

      <section className="grid flex-1 items-center gap-12 py-20 md:grid-cols-[1.15fr_0.85fr] md:py-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-lime/20 bg-lime/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-lime">
            <span className="h-2 w-2 rounded-full bg-lime shadow-glow" />
            WHERE GAMES BECOME SOCIAL
          </div>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
            Create. Play.
            <span className="block text-lime">Compete.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-muted">
            Turn your ideas into games, challenge your people and climb the leaderboard.
            Every game is a chance to connect.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="/create" className="focus-ring rounded-full bg-lime px-6 py-3.5 font-bold text-ink transition hover:-translate-y-0.5 hover:bg-white">
              Create your first game <span aria-hidden="true">↗</span>
            </a>
            <a href="/join" className="focus-ring rounded-full border border-line px-6 py-3.5 font-semibold hover:border-lime/60">
              Join with a game code
            </a>
          </div>
          <p className="mt-5 text-xs text-muted">Build a challenge. Share a link or QR. See who comes out on top.</p>
        </div>

        <div className="surface relative overflow-hidden p-5 shadow-glow sm:p-7">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <span className="text-sm font-semibold">Your next challenge</span>
            <span className="rounded-full border border-lime/20 bg-lime/10 px-3 py-1 text-xs text-lime">READY TO PLAY</span>
          </div>
          <div className="relative mt-8 rounded-2xl border border-line bg-black/20 p-5">
            <div className="text-4xl" aria-hidden="true">🧠 ⚡ 🎮</div>
            <h2 className="mt-5 text-2xl font-bold">Make it a competition.</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Host a quick quiz, an emoji challenge or a game your community will talk about.</p>
            <div className="mt-7 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
              <span>Questions · Timer · Leaderboard</span>
              <span className="font-semibold text-lime">LET'S PLAY</span>
            </div>
          </div>
          <div className="relative mt-4 grid grid-cols-3 gap-3 text-center">
            {["CREATE", "CHALLENGE", "CLIMB"].map((item, index) => (
              <div className="rounded-xl border border-line p-3" key={item}>
                <div className="text-lg font-black text-lime">0{index + 1}</div>
                <div className="mt-1 text-[10px] font-bold tracking-widest text-muted">{item}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="discover" className="border-t border-line py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-lime">FIND YOUR GAME</p>
            <h2 className="mt-2 text-2xl font-bold">Play what you love.</h2>
          </div>
          <span className="text-sm text-muted">Game discovery is coming in the next build phase.</span>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((category) => (
            <span key={category} className="rounded-full border border-line px-4 py-2 text-sm text-muted">{category}</span>
          ))}
        </div>
      </section>

      <footer className="flex flex-wrap justify-between gap-3 border-t border-line py-6 text-xs text-muted">
        <span>© {new Date().getFullYear()} WOWgAIm</span>
        <span>Create. Play. Compete.</span>
      </footer>
    </main>
  );
}
