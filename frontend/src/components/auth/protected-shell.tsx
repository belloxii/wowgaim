"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "./auth-provider";

const primary = [
  { label: "Home", href: "/home", icon: "⌂", enabled: true },
  { label: "Live", href: "/live", icon: "◉", enabled: false },
  { label: "Leaderboards", href: "/leaderboard", icon: "♜", enabled: false },
  { label: "Communities", href: "/communities", icon: "◎", enabled: false },
  { label: "Search", href: "/search", icon: "⌕", enabled: false },
];
const account = [
  { label: "Create a game", href: "/create", icon: "＋" },
  { label: "Profile", href: "/profile", icon: "◌" },
  { label: "Notifications", href: "/notifications", icon: "♧" },
];

export function ProtectedShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => { if (!loading && !user) router.replace("/login"); }, [loading, user, router]);
  if (loading || !user) return <main className="grid min-h-screen place-items-center text-sm text-muted">Loading your WOWgAIm space…</main>;

  return <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
    <aside className="hidden border-r border-line bg-panel/80 px-5 py-7 lg:flex lg:flex-col">
      <Link href="/home" className="text-2xl font-black tracking-tight">WOWgAIm<span className="text-lime">.</span></Link>
      <p className="mt-1 text-[10px] font-bold tracking-[0.2em] text-muted">CREATE. PLAY. COMPETE.</p>
      <div className="mt-10 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Discover</div>
      <nav className="mt-3 space-y-1" aria-label="Main navigation">
        {primary.map((link) => link.enabled ? <Link key={link.href} href={link.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${pathname === link.href ? "bg-lime/10 font-semibold text-lime" : "text-muted hover:bg-white/5 hover:text-white"}`}><span className="w-5 text-center text-lg">{link.icon}</span>{link.label}</Link> :
          <span key={link.href} aria-disabled="true" title="Coming in a later phase" className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted/50"><span className="w-5 text-center text-lg">{link.icon}</span>{link.label}<span className="ml-auto text-[9px] uppercase tracking-wider">Soon</span></span>)}
      </nav>
      <div className="mt-8 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Your space</div>
      <nav className="mt-3 space-y-1" aria-label="Your account">
        {account.map((link) => <Link key={link.href} href={link.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${pathname === link.href ? "bg-lime/10 font-semibold text-lime" : "text-muted hover:bg-white/5 hover:text-white"}`}><span className="w-5 text-center text-lg">{link.icon}</span>{link.label}</Link>)}
      </nav>
      <div className="mt-auto rounded-2xl border border-line bg-black/20 p-3">
        <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-lime/15 font-bold text-lime">{user.displayName.slice(0,1).toUpperCase()}</div><div className="min-w-0"><p className="truncate text-sm font-semibold">{user.displayName}</p><p className="truncate text-xs text-muted">@{user.username}</p></div></div>
        <button onClick={() => void logout().then(() => router.replace("/"))} className="mt-3 w-full rounded-lg border border-line px-3 py-2 text-left text-xs text-muted hover:text-white">Sign out</button>
      </div>
    </aside>
    <div className="min-w-0">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-ink/90 px-4 py-4 backdrop-blur sm:px-7">
        <Link href="/home" className="text-xl font-black lg:hidden">WOWgAIm<span className="text-lime">.</span></Link>
        <div className="hidden text-sm text-muted lg:block">Where games become social.</div>
        <div className="ml-auto flex items-center gap-3"><span className="hidden text-sm text-muted sm:inline">Welcome, {user.displayName}</span><Link href="/profile" aria-label="Your profile" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-panel text-sm font-bold text-lime">{user.displayName.slice(0,1).toUpperCase()}</Link></div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-7 pb-24 sm:px-7 lg:py-9 lg:pb-10">{children}</main>
    </div>
    <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-panel/95 px-2 py-2 backdrop-blur lg:hidden" aria-label="Mobile navigation">
      {[{label:"Home",href:"/home",icon:"⌂",enabled:true},{label:"Live",href:"/live",icon:"◉",enabled:false},{label:"Create",href:"/create",icon:"＋",enabled:false},{label:"Spaces",href:"/communities",icon:"◎",enabled:false},{label:"You",href:"/profile",icon:"◌",enabled:true}].map((link) => link.enabled ? <Link key={link.href} href={link.href} className={`flex flex-col items-center gap-1 py-1 text-[10px] ${pathname === link.href ? "text-lime" : "text-muted"}`}><span className="text-xl">{link.icon}</span>{link.label}</Link> : <span key={link.href} aria-disabled="true" className="flex cursor-not-allowed flex-col items-center gap-1 py-1 text-[10px] text-muted/40"><span className="text-xl">{link.icon}</span>{link.label}</span>)}
    </nav>
  </div>;
}
