"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { if (!loading && user) router.replace("/home"); }, [loading,user,router]);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSubmitting(true);
    try { await login(identifier,password); router.replace("/home"); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to sign in."); }
    finally { setSubmitting(false); }
  }
  if (!loading && user) return null;
  return <main className="grid min-h-screen place-items-center px-4 py-10"><div className="w-full max-w-md">
    <Link href="/" className="text-2xl font-black">WOWgAIm<span className="text-lime">.</span></Link>
    <div className="surface mt-8 p-6 sm:p-8"><p className="text-xs font-bold tracking-[0.2em] text-lime">WELCOME BACK</p><h1 className="mt-3 text-3xl font-black">Your next game awaits.</h1><p className="mt-2 text-sm text-muted">Sign in to play, create and compete.</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <label className="block text-sm font-medium">Email or username<input autoComplete="username" required value={identifier} onChange={(event)=>setIdentifier(event.target.value)} className="mt-2 w-full rounded-xl border border-line bg-black/30 px-4 py-3 outline-none focus:border-lime" placeholder="you@example.com"/></label>
        <label className="block text-sm font-medium">Password<input type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(event)=>setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-line bg-black/30 px-4 py-3 outline-none focus:border-lime" placeholder="Your password"/></label>
        {error&&<p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <button disabled={submitting} className="w-full rounded-xl bg-lime px-4 py-3 font-bold text-ink disabled:opacity-60">{submitting?"Signing in…":"Sign in"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">New to WOWgAIm? <Link href="/register" className="font-semibold text-lime hover:underline">Create an account</Link></p>
    </div><p className="mt-6 text-center text-xs text-muted">Create. Play. Compete.</p>
  </div></main>;
}
