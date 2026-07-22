"use client";

import Link from "next/link";
import { useStore } from "@/contexts/StoreContext";
import { navItems, accentClass } from "@/lib/data";
import { Plus, Shield } from "@/components/icons";

export default function Sidebar() {
  const { nav, openCompose, currentUser, openLogin } = useStore();

  return (
    <aside className="hidden lg:flex w-[248px] shrink-0 flex-col gap-6 px-6 py-7">
      <div className="px-2 text-2xl font-extrabold tracking-tight">
        SCHOOL <span className="text-purple">LOOP</span>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map(({ id, href, label, icon: Icon }) => (
          <Link
            key={id}
            href={href}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold transition ${
              nav === id
                ? "bg-lime text-navy"
                : "text-ink-soft hover:bg-black/5 hover:text-ink"
            }`}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
      </nav>

      <button
        onClick={openCompose}
        className="flex items-center justify-center gap-2 rounded-xl bg-navy px-4 py-3.5 text-[15px] font-semibold text-white transition hover:opacity-90"
      >
        <Plus size={18} />새 Loop
      </button>

      {currentUser ? (
        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-left hover:bg-surface-soft transition"
        >
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[13px] font-bold ${accentClass[currentUser.accent]}`}
          >
            {currentUser.name.slice(0, 2)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-navy">
              {currentUser.name}
            </span>
            <span className="block truncate text-[12px] text-ink-soft">
              @{currentUser.handle}
            </span>
          </span>
        </Link>
      ) : (
        <button
          onClick={openLogin}
          className="rounded-2xl border border-dashed border-border px-4 py-3 text-sm font-semibold text-ink-soft transition hover:bg-black/5"
        >
          로그인하고 시작하기
        </button>
      )}

      <div className="mt-auto flex gap-3 rounded-2xl bg-mint px-4 py-4 text-[13px] leading-relaxed">
        <Shield size={18} className="mt-0.5 shrink-0 text-[#2f7d5b]" />
        <div>
          <p className="font-bold text-[#2f7d5b]">학교명은 인증 안에서</p>
          <p className="text-ink-soft">
            공개 피드에서는 정확한 학교명을 숨깁니다.
          </p>
        </div>
      </div>
    </aside>
  );
}
