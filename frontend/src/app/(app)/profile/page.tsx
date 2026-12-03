"use client";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [displayName,setDisplayName]=useState(user?.displayName??"");
  const [bio,setBio]=useState(user?.bio??"");
  const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [saving,setSaving]=useState(false);
  async function handleSubmit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setMessage("");setError("");setSaving(true);
    try{await updateProfile({displayName,bio});setMessage("Your profile has been updated.");}
    catch(cause){setError(cause instanceof Error?cause.message:"Could not update your profile.");}
    finally{setSaving(false);}
  }
  return <div className="mx-auto max-w-2xl"><p className="text-xs font-bold tracking-[0.2em] text-lime">YOUR IDENTITY</p><h1 className="mt-2 text-3xl font-black">Profile settings</h1><p className="mt-2 text-sm text-muted">This is how other players will recognise you around WOWgAIm.</p>
    <section className="surface mt-7 p-6 sm:p-8"><div className="flex items-center gap-4 border-b border-line pb-6"><div className="grid h-16 w-16 place-items-center rounded-full bg-lime/15 text-2xl font-black text-lime">{user?.displayName.slice(0,1).toUpperCase()}</div><div><h2 className="text-lg font-bold">{user?.displayName}</h2><p className="text-sm text-muted">@{user?.username}</p><p className="mt-1 text-xs text-muted">{user?.email}</p></div></div>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5"><label className="block text-sm font-medium">Display name<input required minLength={2} maxLength={50} value={displayName} onChange={(event)=>setDisplayName(event.target.value)} className="mt-2 w-full rounded-xl border border-line bg-black/30 px-4 py-3 outline-none focus:border-lime"/></label>
        <label className="block text-sm font-medium">Bio<textarea maxLength={160} rows={4} value={bio} onChange={(event)=>setBio(event.target.value)} className="mt-2 w-full resize-y rounded-xl border border-line bg-black/30 px-4 py-3 outline-none focus:border-lime" placeholder="Tell the community a little about yourself."/><span className="mt-1 block text-right text-xs text-muted">{bio.length}/160</span></label>
        {message&&<p role="status" className="text-sm text-lime">{message}</p>}{error&&<p role="alert" className="text-sm text-red-300">{error}</p>}
        <button disabled={saving} className="rounded-xl bg-lime px-5 py-3 text-sm font-bold text-ink disabled:opacity-60">{saving?"Saving…":"Save profile"}</button>
      </form>
    </section>
  </div>;
}
