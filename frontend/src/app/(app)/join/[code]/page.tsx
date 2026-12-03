"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "@/components/auth/auth-provider";
type Participant = { id: string; user: { username: string; displayName: string } };
type PublicGame = { id: string; code: string; title: string; description: string; category: string; format: string; questionCount: number; totalDurationSeconds: number; creator: { username: string; displayName: string }; participants: Participant[]; participantCount: number };
export default function JoinGamePage() {
  const params = useParams<{ code: string }>();
  const code = (params.code ?? "").toUpperCase();
  const router = useRouter();
  const { request, user, accessToken } = useAuth();
  const [game, setGame] = useState<PublicGame | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(false);
  const isHost = !!user && user.username === game?.creator.username;
  const isParticipant = !!user && !!game?.participants.some((p) => p.user.username === user.username);
  const load = useCallback(async () => {
    try { setGame(await request<PublicGame>("/games/code/" + encodeURIComponent(code))); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "This game could not be found."); }
  }, [code, request]);
  useEffect(() => {
    let active = true;
    const fetchGame = async () => {
      try { const result = await request<PublicGame>("/games/code/" + encodeURIComponent(code)); if (active) { setGame(result); setError(""); } }
      catch (e) { if (active) setError(e instanceof Error ? e.message : "This game could not be found."); }
    };
    if (code) void fetchGame();
    const apiOrigin = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1").replace("/api/v1", "");
    const socket = accessToken ? io(apiOrigin + "/live", { auth: { token: accessToken }, transports: ["websocket", "polling"] }) : null;
    socket?.on("connect", () => socket.emit("room:join", { code }));
    socket?.on("game:updated", () => { void fetchGame(); });
    const timer = window.setInterval(() => { void fetchGame(); }, 5000);
    return () => { active = false; window.clearInterval(timer); socket?.disconnect(); };
  }, [code, request, accessToken]);
  const join = async () => {
    setBusy(true); setError("");
    try { await request("/games/code/" + encodeURIComponent(code) + "/join", { method: "POST" }); setJoined(true); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to join this game."); }
    finally { setBusy(false); }
  };
  const start = async () => {
    if (!game) return;
    setBusy(true); setError("");
    try { await request("/games/" + game.id + "/start", { method: "POST" }); router.push("/play/" + game.code); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to start this game."); }
    finally { setBusy(false); }
  };
  if (!game && !error) return <p className="py-16 text-center text-sm text-muted">Finding your game…</p>;
  if (!game) return <section className="surface mx-auto max-w-xl p-7 text-center"><h1 className="text-2xl font-black">Game not found</h1><p className="mt-2 text-sm text-muted">{error}</p><Link href="/home" className="mt-5 inline-block rounded-xl bg-lime px-5 py-3 font-bold text-ink">Back to discovery</Link></section>;
  return <div className="mx-auto max-w-3xl"><Link href="/home" className="text-sm text-muted hover:text-lime">← Back to discovery</Link><section className="surface mt-5 p-6 sm:p-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><span className="rounded-full bg-lime/10 px-3 py-1 text-xs font-bold text-lime">{game.category}</span><span className="text-xs text-muted">{game.format.replaceAll("_", " ")}</span></div>
    <h1 className="mt-4 text-3xl font-black">{game.title}</h1><p className="mt-3 text-sm leading-6 text-muted">{game.description}</p>
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{label:"Host",value:game.creator.displayName},{label:"Questions",value:String(game.questionCount)},{label:"Duration",value:game.totalDurationSeconds+"s"},{label:"Players",value:String(game.participantCount)}].map(x=><div key={x.label} className="rounded-xl border border-line bg-black/20 p-3"><p className="text-[10px] uppercase tracking-widest text-muted">{x.label}</p><p className="mt-2 font-bold">{x.value}</p></div>)}</div>
    <div className="mt-6 rounded-xl border border-line p-4"><div className="flex items-center justify-between"><h2 className="font-bold">Waiting room</h2><span className="text-xs text-muted">{game.participantCount} joined</span></div><p className="mt-1 text-xs text-muted">The roster updates live. Players who join appear here.</p>
      {game.participants.length ? <div className="mt-4 flex flex-wrap gap-2">{game.participants.map(p=><span key={p.id} className="rounded-full bg-white/5 px-3 py-2 text-xs">{p.user.displayName} <span className="text-muted">@{p.user.username}</span></span>)}</div> : <p className="mt-4 text-sm text-muted">Be the first player to join.</p>}
    </div>
    {error&&<p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
    {isHost ? <div className="mt-6 grid gap-3"><Link href={"/live/"+game.code} className="w-full rounded-xl border border-lime/40 px-5 py-3.5 text-center font-bold text-lime">Open big-screen host view</Link><button onClick={()=>void start()} disabled={busy||game.participantCount===0} className="w-full rounded-xl bg-lime px-5 py-3.5 font-bold text-ink disabled:opacity-50">{busy?"Starting…":"Start game"}</button></div> : isParticipant||joined ? <div className="mt-6 grid gap-3"><p role="status" className="rounded-xl bg-lime/10 p-4 text-center text-sm font-semibold text-lime">You’re in the waiting room.</p><button onClick={()=>router.push("/play/"+game.code)} className="w-full rounded-xl border border-lime/40 px-5 py-3 font-bold text-lime">Open game screen</button></div> : user ? <button onClick={()=>void join()} disabled={busy} className="mt-6 w-full rounded-xl bg-lime px-5 py-3.5 font-bold text-ink disabled:opacity-50">{busy?"Joining…":"Join this game"}</button> : <p className="mt-5 text-center text-xs text-muted"><Link href="/login" className="text-lime underline">Sign in</Link> or <Link href="/register" className="text-lime underline">create an account</Link> to join.</p>}
    <p className="mt-4 text-center text-[11px] text-muted">Game code: <span className="font-bold tracking-widest text-lime">{game.code}</span></p>
  </section></div>;
}
