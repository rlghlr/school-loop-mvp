"use client";

import { useStore } from "@/contexts/StoreContext";
import { accentClass } from "@/lib/data";
import { Search, Plus, Bell } from "@/components/icons";

export default function TopBar() {
  const { search, setSearch, openCompose, currentUser, logout, openLogin, setNav } =
    useStore();

  return (
    <header className="flex items-center gap-3 px-4 py-4 lg:px-8 lg:py-6">
      <div className="relative flex-1">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="게시물·작성자 검색"
          className="w-full rounded-2xl border border-border bg-surface py-3.5 pl-11 pr-4 text-[15px] outline-none placeholder:text-ink-soft focus:border-purple/40"
        />
      </div>

      <button
        onClick={openCompose}
        className="hidden sm:flex items-center gap-2 rounded-2xl bg-navy px-5 py-3.5 text-[15px] font-semibold text-white transition hover:opacity-90"
      >
        <Plus size={18} />
        Loop 올리기
      </button>

      <button
        onClick={() => setNav("alerts")}
        className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface text-ink transition hover:bg-black/5"
      >
        <Bell size={20} />
      </button>

      {currentUser ? (
        <div className="flex items-center gap-2">
          <span
            className={`grid h-11 w-11 place-items-center rounded-2xl text-[13px] font-bold ${accentClass[currentUser.accent]}`}
            title={`@${currentUser.handle}`}
          >
            {currentUser.name.slice(0, 2)}
          </span>
          <button
            onClick={logout}
            className="rounded-2xl border border-border bg-surface px-4 py-3.5 text-[15px] font-semibold text-ink-soft transition hover:bg-black/5"
          >
            로그아웃
          </button>
        </div>
      ) : (
        <button
          onClick={openLogin}
          className="rounded-2xl bg-purple px-5 py-3.5 text-[15px] font-semibold text-white transition hover:opacity-90"
        >
          로그인
        </button>
      )}
    </header>
  );
}
