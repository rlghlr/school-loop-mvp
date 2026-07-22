"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Plus, Users, MessageSquare } from "@/components/icons";
import { useStore } from "@/contexts/StoreContext";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { openCompose, currentUser } = useStore();

  return (
    <nav className="fixed bottom-4 left-4 right-4 z-50 grid min-h-[66px] grid-cols-5 items-center rounded-3xl border border-border/80 bg-surface/90 px-2 py-1 shadow-lg backdrop-blur-md lg:hidden">
      <Link
        href="/"
        className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-bold transition ${
          pathname === "/" ? "bg-lavender text-purple" : "text-ink-soft hover:text-ink"
        }`}
      >
        <Home size={22} />
        <span>홈</span>
      </Link>
      <Link
        href="/explore"
        className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-bold transition ${
          pathname === "/explore" ? "bg-lavender text-purple" : "text-ink-soft hover:text-ink"
        }`}
      >
        <Compass size={22} />
        <span>탐색</span>
      </Link>
      <button
        onClick={openCompose}
        className="mx-auto flex h-[48px] w-[48px] items-center justify-center rounded-2xl bg-purple text-white shadow-md active:scale-95 transition"
      >
        <Plus size={24} />
      </button>
      <Link
        href="/school-space"
        className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-bold transition ${
          pathname === "/school-space" ? "bg-lavender text-purple" : "text-ink-soft hover:text-ink"
        }`}
      >
        <Users size={22} />
        <span>학교</span>
      </Link>
      <Link
        href="/messages"
        className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-bold transition ${
          pathname === "/messages" ? "bg-lavender text-purple" : "text-ink-soft hover:text-ink"
        }`}
      >
        <MessageSquare size={22} />
        <span>메시지</span>
      </Link>
    </nav>
  );
}
