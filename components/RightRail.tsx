"use client";

import Link from "next/link";
import { useStore } from "@/contexts/StoreContext";
import { boardTopics, accentClass } from "@/lib/data";
import { Lock, Shield } from "@/components/icons";

export default function RightRail() {
  const { currentUser, openLogin, setTopic, topic } = useStore();

  return (
    <aside className="hidden xl:flex w-[320px] shrink-0 flex-col gap-5 px-6 py-6">
      {/* 내 계정 / 둘러보기 */}
      <div className="flex items-center gap-3 rounded-3xl border border-border bg-surface px-5 py-4">
        {currentUser ? (
          <>
            <span
              className={`grid h-11 w-11 place-items-center rounded-full text-sm font-bold ${accentClass[currentUser.accent]}`}
            >
              {currentUser.name.slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 truncate font-bold">
                {currentUser.name}
                {currentUser.verified && (
                  <Shield size={14} className="text-purple" />
                )}
              </p>
              <p className="truncate text-[13px] text-ink-soft">
                {currentUser.verified ? "인증된 학생" : "인증 전"}
              </p>
            </div>
          </>
        ) : (
          <>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-lavender text-sm font-bold text-purple">
              둘러
            </span>
            <div className="flex-1">
              <p className="font-bold">둘러보기</p>
              <p className="text-[13px] text-ink-soft">로그인 전</p>
            </div>
            <button
              onClick={openLogin}
              className="text-[13px] font-semibold text-purple"
            >
              로그인
            </button>
          </>
        )}
      </div>

      {/* NEIS 인증 카드 */}
      <div className="rounded-3xl bg-navy p-6 text-white">
        <span className="flex items-center gap-2 text-xs font-bold tracking-wide text-lime">
          <Lock size={14} />
          NEIS SCHOOL VERIFY
        </span>
        <h3 className="mt-4 text-xl font-extrabold leading-snug">
          학교 교표가
          <br />
          나의 인증 배지
        </h3>
        <p className="mt-3 text-[13px] leading-relaxed text-white/60">
          {currentUser?.verified
            ? "인증이 완료되어 교표 배지가 표시됩니다."
            : "교육부 학교 DB 확인과 재학 검토를 통과하면 학교별 교표 배지를 받습니다."}
        </p>
        {currentUser?.verified ? (
          <button
            disabled
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-lime py-3.5 text-[15px] font-bold text-navy opacity-60 cursor-not-allowed"
          >
            <Shield size={18} />
            인증 완료
          </button>
        ) : (
          <Link
            href="/badge"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-lime py-3.5 text-[15px] font-bold text-navy transition hover:bg-lime-bright text-center"
          >
            <Shield size={18} />
            학교 인증 시작
          </Link>
        )}
      </div>

      {/* 주제 보드 */}
      <div className="rounded-3xl border border-border bg-surface p-5">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-bold">주제 보드</p>
          <button
            onClick={() => setTopic("all")}
            className="text-[13px] font-semibold text-purple"
          >
            전체 보기
          </button>
        </div>
        <ul>
          {boardTopics.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                onClick={() => setTopic(id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-2 py-3 text-left transition hover:bg-black/5 ${
                  topic === id ? "bg-black/5" : ""
                }`}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface-soft text-ink">
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-[13px] text-ink-soft">
                    Loop 모아보기
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
