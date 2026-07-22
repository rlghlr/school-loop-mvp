"use client";

import Link from "next/link";
import { useStore } from "@/contexts/StoreContext";
import PostCard from "@/components/PostCard";
import { Lock, Shield, Users } from "@/components/icons";

export default function SchoolSpacePage() {
  const { currentUser, posts } = useStore();

  const verified = currentUser?.verified;
  const schoolName = currentUser?.schoolName || "우리 학교";

  // Filter posts that are verified
  const schoolPosts = posts.filter((p) => p.verified);

  if (!verified) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface px-6 py-16 text-center shadow-sm">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-mint text-[#2f7d5b]">
          <Lock size={32} />
        </div>
        <span className="mt-4 text-xs font-bold tracking-widest text-purple uppercase">
          NEIS SCHOOL VERIFY
        </span>
        <h2 className="mt-2 text-2xl font-extrabold text-navy">
          우리 학교 공간 잠김
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
          인증된 학생만 볼 수 있는 전용 소셜 공간입니다. 교육부 학교 DB 확인과 재학 검토를 통과하면 학교별 배지를 획득하고 공간에 입장할 수 있습니다.
        </p>
        <Link
          href="/badge"
          className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-purple px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-purple/90 active:scale-95 transition"
        >
          <Shield size={18} />
          학교 인증 시작하기
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-[#eeedf5] via-white to-[#eff5f1] p-6 lg:p-8 border border-border shadow-sm">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple/10 blur-3xl" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="flex items-center gap-1 text-[11px] font-bold text-purple uppercase tracking-wider">
              <Users size={12} />
              인증 멤버 전용
            </span>
            <h2 className="mt-1 text-2xl lg:text-3xl font-extrabold text-navy tracking-tight">
              {schoolName} 소셜 보드
            </h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              우리 학교 인증된 친구들끼리 나누는 진짜 일상과 소통
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shrink-0 self-start sm:self-center">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-[#2f7d5b]">
              <Shield size={20} />
            </span>
            <div>
              <p className="text-xs font-bold text-ink-soft">인증 학교</p>
              <p className="text-sm font-extrabold text-navy">{schoolName}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {schoolPosts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-surface p-12 text-center text-ink-soft">
            우리 학교 보드에 작성된 첫 Loop를 기다리고 있어요.
          </div>
        ) : (
          schoolPosts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
