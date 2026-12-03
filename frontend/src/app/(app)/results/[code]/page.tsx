"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";

type ResultPayload = {
  game: { id: string; title: string; code: string; format: string; creator: { displayName: string; username: string } };
  participantCount: number;
  leaderboard: { rank: number; score: number; correctCount: number; responseTimeMs: number; xpAwarded: number; isWinner: boolean; user: { id: string; username: string; displayName: string; avatarUrl: string | null } }[];
  me: { rank: number; score: number; correctCount: number; responseTimeMs: number; xpAwarded: number; isWinner: boolean } | null;
  review: { questionNumber: number; prompt: string; imageUrl: string | null; correctAnswer: string | null; selectedAnswer: string | null; isCorrect: boolean; pointsEarned: number; responseTimeMs: number | null; explanation: string | null }[];
  totalXp: number | null;
  achievements: { achievementKey: string; title: string; description: string; icon: string; earnedAt: string }[];
};
type PublicGame = { id: string; title: string };
export default function GameResultsPage() {
  const params = useParams<{ code: string }>();
  const code = (params.code ?? "").toUpperCase();
  const { request } = useAuth();
  const [result, setResult] = useState<ResultPayload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const game = await request<PublicGame>("/games/code/" + encodeURIComponent(code));
        const payload = await request<ResultPayload>("/games/" + game.id + "/results");
        if (active) { setResult(payload); setError(""); }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Unable to load game results.");
      } finally { if (active) setLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, [code, request]);
  if (loading) return <div className="surface mx-auto max-w-4xl p-8 text-center text-muted">Loading final results…</div>;
  if (error || !result) return <div className="surface mx-auto max-w-3xl p-8 text-center"><h1 className="text-2xl font-black">Results unavailable</h1><p className="mt-3 text-sm text-muted">{error || "The results could not be loaded."}</p><Link href={"/play/"+code} className="mt-6 inline-block text-lime">Return to game</Link></div>;
  return <div className="mx-auto max-w-5xl space-y-6">
    <div className="flex items-center justify-between"><Link href={"/play/"+code} className="text-sm text-muted hover:text-lime">← Game</Link><span className="text-xs font-bold tracking-widest text-lime">{code}</span></div>
    <section className="surface overflow-hidden p-6 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-widest text-lime">Final results</p>
      <h1 className="mt-2 text-3xl font-black">{result.game.title}</h1>
      <p className="mt-2 text-sm text-muted">Hosted by {result.game.creator.displayName} · {result.participantCount} players</p>
      {result.me && <div className="mt-6 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-black/20 p-4"><p className="text-xs text-muted">Your position</p><p className="mt-1 text-3xl font-black text-lime">#{result.me.rank}</p></div>
        <div className="rounded-xl border border-line bg-black/20 p-4"><p className="text-xs text-muted">Final score</p><p className="mt-1 text-3xl font-black">{result.me.score.toLocaleString()}</p></div>
        <div className="rounded-xl border border-line bg-black/20 p-4"><p className="text-xs text-muted">Correct answers</p><p className="mt-1 text-3xl font-black">{result.me.correctCount}</p></div>
        <div className="rounded-xl border border-line bg-black/20 p-4"><p className="text-xs text-muted">XP earned</p><p className="mt-1 text-3xl font-black text-lime">+{result.me.xpAwarded}</p></div>
      </div>}
      {result.me?.isWinner && <div className="mt-5 rounded-xl border border-lime/30 bg-lime/10 p-4 font-bold text-lime">🏆 You won this game. Congratulations!</div>}
      {result.totalXp !== null && <p className="mt-4 text-sm text-muted">Your lifetime XP: <strong className="text-white">{result.totalXp.toLocaleString()} XP</strong></p>}
    </section>
    <section className="surface p-6 sm:p-8">
      <div className="flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-lime">Competition</p><h2 className="mt-1 text-2xl font-black">Leaderboard</h2></div><span className="text-xs text-muted">{result.leaderboard.length} ranked players</span></div>
      <div className="mt-5 space-y-2">
        {result.leaderboard.map((item) => <div key={item.user.id} className={"flex items-center gap-3 rounded-xl border p-3 "+(item.isWinner?"border-lime/40 bg-lime/10":"border-line bg-black/10")}>
          <span className="w-9 text-center text-lg font-black">{item.rank===1&&item.isWinner?"🏆":"#"+item.rank}</span>
          <div className="min-w-0 flex-1"><p className="truncate font-semibold">{item.user.displayName}</p><p className="text-xs text-muted">@{item.user.username} · {item.correctCount} correct · {(item.responseTimeMs/1000).toFixed(1)}s</p></div>
          <div className="text-right"><p className="font-black tabular-nums">{item.score.toLocaleString()}</p><p className="text-xs text-lime">+{item.xpAwarded} XP</p></div>
        </div>)}
      </div>
      <p className="mt-4 text-xs leading-5 text-muted">Rankings use total score, then fastest cumulative response time. Remaining ties are resolved by join order.</p>
    </section>
    {result.review.length>0 && <section className="surface p-6 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-widest text-lime">Your performance</p><h2 className="mt-1 text-2xl font-black">Question review</h2>
      <div className="mt-5 space-y-4">{result.review.map((item) => <article key={item.questionNumber} className="rounded-xl border border-line p-4">
        <div className="flex items-start justify-between gap-3"><h3 className="font-semibold">{item.questionNumber}. {item.prompt}</h3><span className={"shrink-0 rounded-full px-2 py-1 text-xs font-bold "+(item.isCorrect?"bg-lime/10 text-lime":"bg-white/5 text-muted")}>{item.isCorrect?"Correct":"Incorrect / skipped"}</span></div>
        {item.imageUrl&&<img src={item.imageUrl} alt="" className="mt-3 max-h-56 rounded-lg object-contain"/>}
        <div className="mt-3 grid gap-2 sm:grid-cols-2"><p className="text-sm text-muted">Your answer: <strong className="text-white">{item.selectedAnswer??"Not answered"}</strong></p><p className="text-sm text-muted">Correct answer: <strong className="text-lime">{item.correctAnswer??"Unavailable"}</strong></p></div>
        <p className="mt-2 text-xs text-muted">+{item.pointsEarned} points{item.responseTimeMs!==null?" · "+(item.responseTimeMs/1000).toFixed(1)+"s":""}</p>
        {item.explanation&&<p className="mt-3 border-t border-line pt-3 text-sm leading-6 text-muted">{item.explanation}</p>}
      </article>)}</div>
    </section>}
    {result.achievements.length>0&&<section className="surface p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-lime">Milestones</p><h2 className="mt-1 text-2xl font-black">Achievements</h2><div className="mt-4 grid gap-3 sm:grid-cols-3">{result.achievements.map((item)=><div key={item.achievementKey} className="rounded-xl border border-line p-4"><span className="text-2xl">{item.icon}</span><p className="mt-2 font-bold">{item.title}</p><p className="mt-1 text-xs text-muted">{item.description}</p></div>)}</div></section>}
    <div className="flex flex-wrap gap-3"><Link href="/home" className="rounded-xl bg-lime px-5 py-3 font-bold text-ink">Back to discovery</Link><Link href="/create" className="rounded-xl border border-line px-5 py-3 font-semibold">Create a game</Link></div>
  </div>;
}
