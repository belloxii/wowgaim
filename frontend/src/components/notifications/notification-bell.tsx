"use client";
import Link from "next/link";
import {useCallback,useEffect,useState} from "react";
import {useAuth} from "@/components/auth/auth-provider";
export function NotificationBell(){const{request}=useAuth();const[count,setCount]=useState(0);const load=useCallback(async()=>{try{const result=await request<{unreadCount:number}>("/notifications");setCount(result.unreadCount);}catch{/* session may be refreshing */}},[request]);useEffect(()=>{const id=window.setTimeout(()=>{void load();},0);return()=>window.clearTimeout(id);},[load]);return <Link href="/notifications" aria-label={count?count+" unread notifications":"Notifications"} className="relative grid h-9 w-9 place-items-center rounded-full border border-line bg-panel text-lg text-muted hover:text-lime">♧{count>0&&<span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-lime px-1 text-[9px] font-black text-ink">{count>99?"99+":count}</span>}</Link>}
