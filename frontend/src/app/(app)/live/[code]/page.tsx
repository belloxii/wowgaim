"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "@/components/auth/auth-provider";

type Player = { id: string; user: { username: string; displayName: string } };
type PublicGame = { id: string; code: string; title: string; description: string; category: string; format: string; questionCount: number; totalDurationSeconds: number; creator: { username: string; displayName: string }; participants: Player[]; participantCount: number };
type Snapshot = { gameId: string; gameTitle: string; format: string; isHost: boolean; status: "COUNTDOWN" | "QUESTION" | "REVEAL" | "COMPLETED"; startedAt: string; questionNumber: number | null; questionCount: number; question: { id: string; prompt: string; imageUrl: string | null; options: { id: string; text: string }[] } | null; questionEndsAt: string | null; remainingMs: number; reveal: { correctAnswer: string | null; explanation: string | null } | null };
type Board = { participantCount: number; leaderboard: { rank: number; score: number; correctCount: number; responseTimeMs: number; user: { id: string; displayName: string; username: string } }[] };

export default function LiveHostPage() {
  const params = useParams<{ code: string }>();
  const code = (params.code ?? "").toUpperCase();
  const { request, user, accessToken } = useAuth();
  const username = user?.username;
  const [game, setGame] = useState<PublicGame | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [scheduledAt, setScheduledAt] = useState("");

  const load = useCallback(async () => {
    try {
      const found = await request<PublicGame>("/games/code/" + encodeURIComponent(code));
      setGame(found); setError("");
      if (username !== found.creator.username) { setSnapshot(null); setBoard(null); return; }
      try {
        const state = await request<Snapshot>("/games/" + found.id + "/session");
        setSnapshot(state); setRemaining(state.remainingMs);
        const liveBoard = await request<Board>("/games/" + found.id + "/live-leaderboard");
        setBoard(liveBoard);
      } catch (e) {
        const message = e instanceof Error ? e.message : "";
        if (message.toLowerCase().includes("not started")) { setSnapshot(null); setBoard(null); }
        else { setError(message || "Unable to load the live session."); }
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load the host display."); }
  }, [code, request, username]);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => { void load(); }, 0);
    const timer = window.setInterval(() => { void load(); }, 2000);
    const apiOrigin = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1").replace("/api/v1", "");
    const socket = accessToken ? io(apiOrigin + "/live", { auth: { token: accessToken }, transports: ["websocket", "polling"] }) : null;
    socket?.on("connect", () => socket.emit("room:join", { code }));
    socket?.on("game:updated", () => { void load(); });
    return () => { window.clearTimeout(initialTimer); window.clearInterval(timer); socket?.disconnect(); };
  }, [accessToken, code, load]);

  useEffect(() => {
    if (!snapshot) return;
    if (snapshot.status === "COUNTDOWN") {
      const tick = () => setRemaining(Math.max(0, new Date(snapshot.startedAt).getTime() - Date.now()));
      tick(); const timer = window.setInterval(tick, 100); return () => window.clearInterval(timer);
    }
    if (!snapshot.questionEndsAt || snapshot.status !== "QUESTION") return;
    const tick = () => setRemaining(Math.max(0, new Date(snapshot.questionEndsAt as string).getTime() - Date.now()));
    tick();
    const timer = window.setInterval(tick, 100);
    return () => window.clearInterval(timer);
  }, [snapshot?.questionEndsAt, snapshot?.status]);

  const start = async () => {
    if (!game || busy) return;
    if (!window.confirm("Start this game immediately? Players will move from the waiting room into the live game.")) return;
    setBusy(true); setError("");
    try { await request("/games/" + game.id + "/start", { method: "POST" }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to start the game."); }
    finally { setBusy(false); }
  };
  const schedule = async () => {
    if (!game || !scheduledAt || busy) return;
    const date = new Date(scheduledAt);
    if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) { setError("Choose a future start time."); return; }
    if (!window.confirm("Schedule this game to start at " + date.toLocaleString() + "?")) return;
    setBusy(true); setError("");
    try { await request("/games/" + game.id + "/start", { method: "POST", body: JSON.stringify({ scheduledStartAt: date.toISOString() }) }); setScheduledAt(""); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to schedule the game."); }
    finally { setBusy(false); }
  };
  const startNow = async () => {
    if (!game || !snapshot || busy) return;
    if (!window.confirm("Ignore the remaining countdown and start the game immediately?")) return;
    setBusy(true); setError("");
    try { await request("/games/" + game.id + "/start-now", { method: "POST" }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to start the game now."); }
    finally { setBusy(false); }
  };
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) void document.documentElement.requestFullscreen();
    else void document.exitFullscreen();
  };
  const joinUrl = typeof window !== "undefined" ? window.location.origin + "/join/" + code : "";

  if (!game && !error) return <div className="py-20 text-center text-muted">Loading host display…</div>;
  if (!game) return <section className="surface mx-auto max-w-2xl p-8 text-center"><h1 className="text-2xl font-black">Host display unavailable</h1><p className="mt-3 text-muted">{error}</p><Link href="/home" className="mt-5 inline-block text-lime">Back to WOWgAIm</Link></section>;
  const isHost = user?.username === game.creator.username;
  if (!isHost) return <section className="surface mx-auto max-w-xl p-8 text-center"><h1 className="text-2xl font-black">Host access only</h1><p className="mt-3 text-muted">The big-screen display is available to the game creator.</p><Link href={"/join/" + code} className="mt-5 inline-block text-lime">Open waiting room</Link></section>;

  return <main className="min-h-[80vh] space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.25em] text-lime">WOWgAIm · Live event</p><h1 className="mt-1 text-2xl font-black sm:text-3xl">{game.title}</h1><p className="mt-1 text-sm text-muted">Host: {game.creator.displayName} · Code {code}</p></div><div className="flex gap-2"><button onClick={toggleFullscreen} className="rounded-xl border border-line px-4 py-2 text-sm font-semibold">Toggle fullscreen</button><Link href={"/join/" + code} className="rounded-xl border border-line px-4 py-2 text-sm font-semibold">Waiting room</Link></div></header>

    {!snapshot ? <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
      <section className="surface flex min-h-[420px] flex-col items-center justify-center p-8 text-center"><p className="text-xs font-bold uppercase tracking-[.25em] text-lime">Waiting for players</p><h2 className="mt-4 max-w-2xl text-4xl font-black sm:text-5xl">{game.title}</h2><p className="mt-4 text-muted">{game.participantCount} players joined · {game.questionCount} questions · {game.totalDurationSeconds}s</p><div className="mt-8 rounded-2xl bg-white p-4"><QRCodeSVG value={joinUrl} size={220} level="H" includeMargin /></div><p className="mt-4 text-sm text-muted">Scan to join or enter the game code</p><p className="mt-2 text-4xl font-black tracking-[.3em] text-lime">{code}</p><button onClick={() => void start()} disabled={busy || game.participantCount === 0} className="mt-8 rounded-xl bg-lime px-8 py-4 text-lg font-black text-ink disabled:opacity-50">{busy ? "Starting…" : "Start immediately"}</button><div className="mt-5 flex w-full max-w-sm flex-col gap-2"><label htmlFor="scheduled-start" className="text-xs font-semibold text-muted">Or schedule a start (within 24 hours)</label><input id="scheduled-start" type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} className="rounded-xl border border-line bg-black/30 px-3 py-3 text-sm text-white" /><button onClick={() => void schedule()} disabled={busy || !scheduledAt || game.participantCount === 0} className="rounded-xl border border-lime/40 px-5 py-3 font-bold text-lime disabled:opacity-50">Schedule game</button></div></section>
      <section className="surface p-6"><div className="flex items-center justify-between"><h2 className="text-xl font-black">Players in the room</h2><span className="rounded-full bg-lime/10 px-3 py-1 text-sm font-bold text-lime">{game.participantCount}</span></div><div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">{game.participants.map((player, index) => <div key={player.id} className="flex items-center gap-3 rounded-xl border border-line p-3"><span className="grid size-9 place-items-center rounded-full bg-lime/10 font-bold text-lime">{index + 1}</span><div><p className="font-semibold">{player.user.displayName}</p><p className="text-xs text-muted">@{player.user.username}</p></div></div>)}</div>{!game.participantCount && <p className="mt-5 text-sm text-muted">Share the QR code or game code to invite players.</p>}</section>
    </div> : <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <section className="surface flex min-h-[520px] flex-col justify-center p-7 text-center sm:p-12"><div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-lime"><span>{snapshot.status === "COMPLETED" ? "Game complete" : snapshot.status === "REVEAL" ? "Answer reveal" : "Live question"}</span><span>{snapshot.questionNumber ?? snapshot.questionCount} / {snapshot.questionCount}</span></div>
        {snapshot.status === "COMPLETED" ? <><div className="mt-12 text-7xl">🏁</div><h2 className="mt-6 text-5xl font-black">Game complete!</h2><p className="mt-4 text-lg text-muted">Final leaderboard</p><Link href={"/results/" + code} className="mx-auto mt-8 rounded-xl bg-lime px-6 py-3 font-bold text-ink">Open full results</Link></> : snapshot.status === "COUNTDOWN" ? <><div className="mt-12 text-7xl">⏳</div><h2 className="mt-6 text-5xl font-black">Game starting soon</h2><p className="mt-5 text-7xl font-black tabular-nums text-lime">{Math.ceil(remaining / 1000)}s</p><p className="mt-3 text-muted">The game will begin automatically at its scheduled time.</p><button onClick={() => void startNow()} disabled={busy} className="mx-auto mt-8 rounded-xl bg-lime px-6 py-3 font-bold text-ink disabled:opacity-50">Start now · Ignore countdown</button></> :
          <><h2 className="mt-14 text-4xl font-black leading-tight sm:text-6xl">{snapshot.question?.prompt}</h2>{snapshot.question?.imageUrl && <img src={snapshot.question.imageUrl} alt="Question visual" className="mx-auto mt-6 max-h-72 rounded-xl object-contain" />}
            {snapshot.status === "QUESTION" ? <><div className="mx-auto mt-10 rounded-2xl border border-lime/30 bg-lime/10 px-10 py-5"><p className="text-xs uppercase tracking-widest text-muted">Time remaining</p><p className="mt-2 text-6xl font-black tabular-nums text-lime">{(remaining / 1000).toFixed(1)}s</p></div><div className="mt-8 grid gap-3 sm:grid-cols-2">{snapshot.question?.options.map((option, index) => <div key={option.id} className="rounded-xl border border-line p-4 text-left text-lg font-semibold"><span className="mr-3 text-sm text-muted">{String.fromCharCode(65 + index)}</span>{option.text}</div>)}</div></> :
              <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-lime/30 bg-lime/10 p-8"><p className="text-xs uppercase tracking-widest text-muted">Correct answer</p><p className="mt-3 text-3xl font-black text-lime">{snapshot.reveal?.correctAnswer ?? "—"}</p>{snapshot.reveal?.explanation && <p className="mt-4 text-base text-muted">{snapshot.reveal.explanation}</p>}</div>}
          </>}
      </section>
      <aside className="surface p-5"><div className="flex items-center justify-between"><h2 className="text-xl font-black">Live leaderboard</h2><span className="text-xs text-lime">LIVE</span></div><p className="mt-1 text-xs text-muted">{board?.participantCount ?? game.participantCount} players</p><div className="mt-5 space-y-2">{board?.leaderboard.map((row) => <div key={row.user.id} className={"flex items-center gap-2 rounded-xl border p-3 " + (row.rank === 1 ? "border-lime/40 bg-lime/10" : "border-line")}><span className="w-7 text-center font-black">{row.rank === 1 ? "🏆" : row.rank}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{row.user.displayName}</p><p className="text-[10px] text-muted">{row.correctCount} correct</p></div><p className="font-black tabular-nums">{row.score.toLocaleString()}</p></div>)}</div>{!board?.leaderboard.length && <p className="mt-4 text-sm text-muted">Scores appear as players answer.</p>}<p className="mt-5 border-t border-line pt-4 text-[11px] leading-5 text-muted">Ranked by score, then fastest cumulative response time. Updates are server-recorded.</p></aside>
    </div>}
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
  </main>;
}
