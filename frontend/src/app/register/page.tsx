"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
export default function RegisterPage() {
  const { register,user,loading } = useAuth();
  const router = useRouter();
  const [form,setForm] = useState({displayName:"",username:"",email:"",password:""});
  const [error,setError] = useState(""); const [submitting,setSubmitting] = useState(false);
  useEffect(()=>{if(!loading&&user)router.replace("/home");},[loading,user,router]);
  async function handleSubmit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");setSubmitting(true);
    try{await register(form);router.replace("/home");}
    catch(cause){setError(cause instanceof Error?cause.message:"Unable to create your account.");}
    finally{setSubmitting(false);}
  }
  if(!loading&&user)return null;
  return <main className="grid min-h-screen place-items-center px-4 py-10"><div className="w-full max-w-md">
    <Link href="/" className="text-2xl font-black">WOWgAIm<span className="text-lime">.</span></Link>
    <div className="surface mt-8 p-6 sm:p-8"><p className="text-xs font-bold tracking-[0.2em] text-lime">JOIN THE GAME</p><h1 className="mt-3 text-3xl font-black">Create your account.</h1><p className="mt-2 text-sm text-muted">One account to play, host and connect.</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block text-sm font-medium">Display name<input required minLength={2} maxLength={50} value={form.displayName} onChange={(event)=>setForm({...form,displayName:event.target.value})} className="mt-2 w-full rounded-xl border border-line bg-black/30 px-4 py-3 outline-none focus:border-lime" placeholder="How people see you"/></label>
        <label className="block text-sm font-medium">Username<input required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" value={form.username} onChange={(event)=>setForm({...form,username:event.target.value})} className="mt-2 w-full rounded-xl border border-line bg-black/30 px-4 py-3 outline-none focus:border-lime" placeholder="your_handle"/><span className="mt-1 block text-xs text-muted">3–24 letters, numbers or underscores.</span></label>
        <label className="block text-sm font-medium">Email<input type="email" autoComplete="email" required value={form.email} onChange={(event)=>setForm({...form,email:event.target.value})} className="mt-2 w-full rounded-xl border border-line bg-black/30 px-4 py-3 outline-none focus:border-lime" placeholder="you@example.com"/></label>
        <label className="block text-sm font-medium">Password<input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.password} onChange={(event)=>setForm({...form,password:event.target.value})} className="mt-2 w-full rounded-xl border border-line bg-black/30 px-4 py-3 outline-none focus:border-lime" placeholder="At least 8 characters"/></label>
        {error&&<p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <button disabled={submitting} className="w-full rounded-xl bg-lime px-4 py-3 font-bold text-ink disabled:opacity-60">{submitting?"Creating account…":"Create account"}</button>
      </form><p className="mt-6 text-center text-sm text-muted">Already a member? <Link href="/login" className="font-semibold text-lime hover:underline">Sign in</Link></p>
    </div>
  </div></main>;
}
