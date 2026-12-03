"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";

type Format = "QUIZ" | "QUICK_FIRE" | "IMAGE_CHALLENGE" | "EMOJI_GUESS";
type Option = { text: string; isCorrect: boolean };
type Question = { prompt: string; options: Option[]; explanation: string; imageUrl: string };
type Game = {
  id: string; title: string; description: string; category: string; format: Format;
  status: "DRAFT" | "PUBLISHED"; questionCount: number; totalDurationSeconds: number;
  code: string | null; questions: Array<Question & { durationSeconds: number; options: Option[] }>;
};
const categories = ["Football", "Music", "Nollywood", "Tech", "Brain Games", "Campus", "Naija Culture", "Movies", "Trivia"];
const formats: Array<{ value: Format; label: string; description: string; icon: string }> = [
  { value: "QUIZ", label: "Quiz", description: "A multi-question knowledge challenge.", icon: "🧠" },
  { value: "QUICK_FIRE", label: "Quick Fire", description: "One question. Fastest correct answer wins.", icon: "⚡" },
  { value: "IMAGE_CHALLENGE", label: "Image Challenge", description: "Use a visual clue to challenge players.", icon: "🖼️" },
  { value: "EMOJI_GUESS", label: "Emoji Guess", description: "Turn emoji clues into a guessing game.", icon: "😎" },
];
const blankQuestion = (): Question => ({ prompt: "", options: [{ text: "", isCorrect: true }, { text: "", isCorrect: false }, { text: "", isCorrect: false }, { text: "", isCorrect: false }], explanation: "", imageUrl: "" });
const allocate = (count: number, total: number) => Array.from({ length: count }, (_, i) => Math.floor(total / count) + (i < total % count ? 1 : 0) );

export default function CreateGamePage() {
  const { request } = useAuth();
  const [games, setGames] = useState<Game[]>([]);
  const [step, setStep] = useState(0);
  const [gameId, setGameId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Trivia");
  const [format, setFormat] = useState<Format>("QUIZ");
  const [questionCount, setQuestionCount] = useState(5);
  const [duration, setDuration] = useState(150);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [published, setPublished] = useState<Game | null>(null);
  const durations = useMemo(() => allocate(questionCount, duration), [questionCount, duration]);

  useEffect(() => {
    let active = true;
    const loadGames = async () => {
      try {
        const result = await request<Game[]>("/games/mine");
        if (active) setGames(result);
      } catch { /* handled by request/auth shell */ }
    };
    void loadGames();
    return () => { active = false; };
  }, [request]);

  const reset = () => {
    setGameId(null); setStep(0); setTitle(""); setDescription(""); setCategory("Trivia");
    setFormat("QUIZ"); setQuestionCount(5); setDuration(150); setQuestions([]); setError(""); setNotice(""); setPublished(null);
  };
  const startNew = () => { reset(); setNotice(""); };
  const openDraft = async (id: string) => {
    setBusy(true); setError("");
    try {
      const game = await request<Game>(`/games/${id}`);
      setGameId(game.id); setTitle(game.title); setDescription(game.description); setCategory(game.category);
      setFormat(game.format); setQuestionCount(game.questionCount); setDuration(game.totalDurationSeconds);
      setQuestions(game.questions.map((q) => ({ prompt: q.prompt, imageUrl: q.imageUrl ?? "", explanation: q.explanation ?? "",
        options: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })) })));
      setStep(0); setPublished(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to open this draft."); }
    finally { setBusy(false); }
  };
  const saveDraft = async (nextStep = step) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const payload = { title, description, category, format, questionCount, totalDurationSeconds: duration,
        questions: questions.map((q) => ({ prompt: q.prompt, options: q.options, explanation: q.explanation || undefined, ...(q.imageUrl.trim() ? { imageUrl: q.imageUrl.trim() } : {}) })) };
      const saved = gameId
        ? await request<Game>(`/games/${gameId}`, { method: "PATCH", body: JSON.stringify(payload) })
        : await request<Game>("/games", { method: "POST", body: JSON.stringify(payload) });
      setGameId(saved.id); setQuestions(saved.questions.map((q) => ({ prompt: q.prompt, explanation: q.explanation ?? "", imageUrl: q.imageUrl ?? "",
        options: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })) })));
      setStep(nextStep); setNotice("Draft saved."); setGames(await request<Game[]>("/games/mine")); return true;
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save your draft."); return false; }
    finally { setBusy(false); }
  };
  const publishGame = async () => {
    if (!gameId) return;
    setBusy(true); setError("");
    try {
      const result = await request<Game>(`/games/${gameId}/publish`, { method: "POST" });
      setPublished(result); setNotice("Your game is published."); setGames(await request<Game[]>("/games/mine"));
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to publish this game."); }
    finally { setBusy(false); }
  };
  const updateQuestion = (index: number, patch: Partial<Question>) =>
    setQuestions((current) => current.map((q, i) => i === index ? { ...q, ...patch } : q));
  const updateOption = (qi: number, oi: number, text: string) =>
    setQuestions((current) => current.map((q, i) => i === qi ? { ...q, options: q.options.map((o, j) => ({ ...o, ...(j === oi ? { text } : {}) })) } : q));
  const setCorrect = (qi: number, oi: number) =>
    setQuestions((current) => current.map((q, i) => i === qi ? { ...q, options: q.options.map((o, j) => ({ ...o, isCorrect: j === oi })) } : q));
  const moveQuestion = (index: number, direction: -1 | 1) => setQuestions((current) => {
    const target = index + direction; if (target < 0 || target >= current.length) return current;
    const copy = [...current]; [copy[index], copy[target]] = [copy[target], copy[index]]; return copy;
  });
  const addQuestion = () => setQuestions((current) => current.length < questionCount ? [...current, blankQuestion()] : current);
  const canContinue = title.trim().length >= 3 && description.trim().length > 0 && category.length > 0 && duration >= questionCount && (format !== "QUICK_FIRE" || questionCount === 1);
  const completeQuestions = questions.length === questionCount && questions.every((q) =>
    q.prompt.trim() && (format !== "IMAGE_CHALLENGE" || q.imageUrl.trim()) && q.options.length === 4 && q.options.every((o) => o.text.trim()) && q.options.filter((o) => o.isCorrect).length === 1);

  if (published) return <div className="mx-auto max-w-2xl py-10 text-center">
    <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-lime/10 text-4xl text-lime">✓</div>
    <p className="mt-6 text-xs font-bold tracking-[0.2em] text-lime">GAME PUBLISHED</p>
    <h1 className="mt-2 text-3xl font-black">Your game is out there.</h1>
    <p className="mt-3 text-sm text-muted">Share this code or direct link with players. They can join your waiting room now; live gameplay will arrive in a later phase.</p>
    <div className="surface mt-7 p-6"><p className="text-xs uppercase tracking-widest text-muted">Game code</p><p className="mt-2 text-4xl font-black tracking-[0.25em] text-lime">{published.code}</p><p className="mt-3 font-semibold">{published.title}</p></div>
    <div className="mt-6 flex flex-wrap justify-center gap-3"><button onClick={() => void navigator.clipboard?.writeText(published.code ?? "")} className="rounded-xl border border-line px-5 py-3 text-sm font-semibold">Copy code</button><button onClick={() => void navigator.clipboard?.writeText(window.location.origin + "/join/" + published.code)} className="rounded-xl border border-line px-5 py-3 text-sm font-semibold">Copy invite link</button><Link href={"/join/" + published.code} className="rounded-xl bg-lime px-5 py-3 text-sm font-bold text-ink">Open waiting room</Link><button onClick={startNew} className="rounded-xl border border-line px-5 py-3 text-sm">Create another game</button><Link href="/home" className="rounded-xl border border-line px-5 py-3 text-sm">Back home</Link></div>
  </div>;

  return <div className="mx-auto max-w-4xl">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.2em] text-lime">CREATOR STUDIO</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">Build a game.</h1><p className="mt-2 text-sm text-muted">Turn an idea into a challenge people can play together.</p></div><button onClick={startNew} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold hover:border-lime/50">＋ New game</button></div>
    {!gameId && games.length > 0 && <section className="surface mt-7 p-5"><div className="flex items-center justify-between"><h2 className="font-bold">Your games</h2><span className="text-xs text-muted">{games.length} created</span></div><div className="mt-3 grid gap-2">{games.slice(0,5).map((game) => <div key={game.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3"><div><p className="font-semibold">{game.title}</p><p className="mt-1 text-xs text-muted">{game.category} · {game.questionCount} questions · {game.status.toLowerCase()}</p></div>{game.status === "DRAFT" ? <button onClick={() => void openDraft(game.id)} disabled={busy} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold">Continue editing</button> : <span className="text-xs font-semibold text-lime">Code: {game.code}</span>}</div>)}</div></section>}
    <div className="mt-8 grid grid-cols-3 gap-2">{["Details", "Questions", "Publish"].map((label, i) => <div key={label} className={`rounded-xl border p-3 text-center ${step === i ? "border-lime bg-lime/10 text-lime" : "border-line text-muted"}`}><span className="text-[10px] font-bold uppercase tracking-widest">Step 0{i + 1}</span><p className="mt-1 text-sm font-semibold">{label}</p></div>)}</div>
    {error && <div role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>}
    {notice && <p role="status" className="mt-4 text-sm text-lime">{notice}</p>}

    {step === 0 && <section className="surface mt-5 space-y-5 p-5 sm:p-7">
      <div><h2 className="text-xl font-bold">Game details</h2><p className="mt-1 text-sm text-muted">Set up the challenge before adding questions.</p></div>
      <label className="block text-sm font-semibold">Game title<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="e.g. The Ultimate Afrobeats Challenge" className="mt-2 w-full rounded-xl border border-line bg-black/20 px-4 py-3 font-normal outline-none focus:border-lime" /></label>
      <label className="block text-sm font-semibold">Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={3} placeholder="Tell players what this game is about..." className="mt-2 w-full rounded-xl border border-line bg-black/20 px-4 py-3 font-normal outline-none focus:border-lime" /></label>
      <div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-semibold">Category<select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 w-full rounded-xl border border-line bg-panel px-4 py-3">{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="block text-sm font-semibold">Number of questions<input type="number" min={1} max={100} value={questionCount} onChange={(e) => { const n = Math.min(100, Math.max(1, Number(e.target.value) || 1)); setQuestionCount(format === "QUICK_FIRE" ? 1 : n); setDuration((current) => Math.max(current, format === "QUICK_FIRE" ? 1 : n)); setQuestions((current) => current.slice(0, format === "QUICK_FIRE" ? 1 : n)); }} className="mt-2 w-full rounded-xl border border-line bg-black/20 px-4 py-3" /></label></div>
      <div><p className="text-sm font-semibold">Game format</p><div className="mt-3 grid gap-3 sm:grid-cols-2">{formats.map((item) => <button type="button" key={item.value} onClick={() => { setFormat(item.value); if (item.value === "QUICK_FIRE") { setQuestionCount(1); setQuestions((current) => current.slice(0,1)); } }} className={`rounded-xl border p-4 text-left ${format === item.value ? "border-lime bg-lime/10" : "border-line hover:border-white/20"}`}><span className="text-2xl">{item.icon}</span><p className="mt-2 font-bold">{item.label}</p><p className="mt-1 text-xs text-muted">{item.description}</p></button>)}</div></div>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold">Total game duration (seconds)<input type="number" min={questionCount} max={7200} value={duration} onChange={(e) => setDuration(Math.min(7200, Math.max(questionCount, Number(e.target.value) || questionCount)))} className="mt-2 w-full rounded-xl border border-line bg-black/20 px-4 py-3" /><span className="mt-1 block text-xs font-normal text-muted">At least one second per question.</span></label><div className="rounded-xl border border-line bg-black/20 p-4"><p className="text-xs font-bold uppercase tracking-widest text-muted">Timing preview</p><p className="mt-2 text-2xl font-black text-lime">{Math.floor(duration / questionCount)}s <span className="text-sm font-medium text-muted">per question avg.</span></p><p className="mt-1 text-xs text-muted">Remainder seconds go to the earliest questions.</p><div className="mt-3 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">{durations.map((seconds, index) => <span key={index} className="rounded-md bg-lime/10 px-2 py-1 text-[10px] font-semibold text-lime">Q{index + 1}: {seconds}s</span>)}</div></div></div>
      <button disabled={!canContinue || busy} onClick={() => void saveDraft(1)} className="w-full rounded-xl bg-lime px-5 py-3.5 font-bold text-ink disabled:cursor-not-allowed disabled:opacity-40">{busy ? "Saving…" : "Save & add questions →"}</button>
    </section>}

    {step === 1 && <section className="mt-5 space-y-4">
      <div className="surface flex flex-wrap items-center justify-between gap-3 p-5"><div><h2 className="text-xl font-bold">Build your questions</h2><p className="mt-1 text-sm text-muted">{questions.length} of {questionCount} questions added · {duration}s total</p></div><div className="rounded-xl bg-lime/10 px-3 py-2 text-xs font-bold text-lime">{durations.slice(0,3).map((d,i) => `Q${i+1}: ${d}s`).join(" · ")}{questionCount > 3 ? " …" : ""}</div></div>
      {questions.map((question, index) => <article key={index} className="surface p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><h3 className="font-bold">Question {index + 1} <span className="ml-2 text-xs font-normal text-lime">{durations[index]} seconds</span></h3><div className="flex items-center gap-1"><button aria-label="Move question up" disabled={index === 0} onClick={() => moveQuestion(index,-1)} className="rounded-lg border border-line px-2 py-1 disabled:opacity-30">↑</button><button aria-label="Move question down" disabled={index === questions.length - 1} onClick={() => moveQuestion(index,1)} className="rounded-lg border border-line px-2 py-1 disabled:opacity-30">↓</button><button onClick={() => setQuestions((current) => current.filter((_,i) => i !== index))} className="rounded-lg border border-red-500/30 px-2 py-1 text-xs text-red-300">Remove</button></div></div>
        <textarea value={question.prompt} onChange={(e) => updateQuestion(index,{prompt:e.target.value})} maxLength={500} rows={2} placeholder="Write your question..." className="mt-4 w-full rounded-xl border border-line bg-black/20 px-4 py-3 outline-none focus:border-lime" />
        {format === "IMAGE_CHALLENGE" && <label className="mt-3 block text-xs font-semibold text-muted">Image URL (required)<input value={question.imageUrl} onChange={(e) => updateQuestion(index,{imageUrl:e.target.value})} placeholder="https://…" className="mt-2 w-full rounded-xl border border-line bg-black/20 px-3 py-2 text-sm" /></label>}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{question.options.map((option, oi) => <div key={oi} className={`flex items-center gap-2 rounded-xl border p-2 ${option.isCorrect ? "border-lime/50 bg-lime/5" : "border-line"}`}><button type="button" aria-label={`Mark option ${oi+1} as correct`} onClick={() => setCorrect(index,oi)} className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs ${option.isCorrect ? "border-lime bg-lime text-ink" : "border-line text-muted"}`}>{option.isCorrect ? "✓" : String.fromCharCode(65+oi)}</button><input value={option.text} onChange={(e) => updateOption(index,oi,e.target.value)} maxLength={200} placeholder={`Option ${String.fromCharCode(65+oi)}`} className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none" /></div>)}</div>
        <label className="mt-4 block text-xs font-semibold text-muted">Explanation (optional)<input value={question.explanation} onChange={(e) => updateQuestion(index,{explanation:e.target.value})} maxLength={500} placeholder="Explain why the answer is correct..." className="mt-2 w-full rounded-xl border border-line bg-black/20 px-3 py-2.5 text-sm font-normal" /></label>
      </article>)}
      {questions.length < questionCount && <button onClick={addQuestion} className="w-full rounded-xl border border-dashed border-lime/40 px-5 py-4 text-sm font-semibold text-lime hover:bg-lime/5">＋ Add question ({questions.length}/{questionCount})</button>}
      <div className="flex flex-wrap justify-between gap-3"><button onClick={() => setStep(0)} className="rounded-xl border border-line px-5 py-3 text-sm">← Back to details</button><button disabled={busy || !completeQuestions} onClick={() => void saveDraft(2)} className="rounded-xl bg-lime px-5 py-3 font-bold text-ink disabled:opacity-40">{busy ? "Saving…" : "Save & review →"}</button></div>
      {!completeQuestions && <p className="text-xs text-muted">Add all {questionCount} questions, fill in all four options and mark exactly one correct answer for each.</p>}
    </section>}

    {step === 2 && <section className="surface mt-5 p-5 sm:p-7"><p className="text-xs font-bold tracking-[0.2em] text-lime">FINAL REVIEW</p><h2 className="mt-2 text-2xl font-black">{title}</h2><p className="mt-2 text-sm text-muted">{description}</p><div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{label:"Category",value:category},{label:"Format",value:formats.find((f) => f.value === format)?.label ?? format},{label:"Questions",value:String(questionCount)},{label:"Duration",value:`${duration}s`}].map((item) => <div key={item.label} className="rounded-xl border border-line bg-black/20 p-3"><p className="text-[10px] font-bold uppercase tracking-widest text-muted">{item.label}</p><p className="mt-2 font-bold">{item.value}</p></div>)}</div><div className="mt-5 rounded-xl border border-line p-4"><h3 className="font-bold">Question timing</h3><div className="mt-3 flex flex-wrap gap-2">{durations.map((d,i) => <span key={i} className="rounded-lg bg-lime/10 px-2.5 py-1.5 text-xs font-semibold text-lime">Q{i+1}: {d}s</span>)}</div><p className="mt-3 text-xs text-muted">Winner rule: {format === "QUICK_FIRE" ? "fastest correct answer" : "highest correct score, then fastest total answer time"}.</p></div><div className="mt-5 space-y-2">{questions.map((q,i) => <div key={i} className="rounded-xl border border-line p-3"><p className="text-xs text-lime">QUESTION {i+1}</p><p className="mt-1 text-sm font-semibold">{q.prompt}</p><p className="mt-1 text-xs text-muted">{q.options.length} answer options · {q.options.find((o) => o.isCorrect)?.text ? "Correct answer configured" : "Missing correct answer"}</p></div>)}</div><div className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-100">Publishing makes this game’s questions and rules read-only. Players can join the waiting room using the game code or invite link.</div><div className="mt-6 flex flex-wrap justify-between gap-3"><button onClick={() => setStep(1)} className="rounded-xl border border-line px-5 py-3 text-sm">← Edit questions</button><button disabled={busy || !completeQuestions || !gameId} onClick={() => void publishGame()} className="rounded-xl bg-lime px-6 py-3 font-bold text-ink disabled:opacity-40">{busy ? "Publishing…" : "Publish game"}</button></div></section>}
    <p className="mt-6 text-center text-xs text-muted">Publishing is final for this version. You can still save a draft and return to it later.</p>
  </div>;
}
