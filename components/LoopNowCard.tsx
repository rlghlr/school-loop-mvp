"use client";

import { useStore } from "@/contexts/StoreContext";
import { Bolt, Clock, EyeOff, Camera } from "@/components/icons";

export default function LoopNowCard() {
  const { openLoop, hasPostedLoopToday, todaysOtherLoops, currentUser } =
    useStore();

  const now = new Date();
  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  return (
    <div
      id="loop-now"
      className="relative overflow-hidden rounded-3xl bg-navy p-7 text-white scroll-mt-20"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-purple/30 blur-3xl" />

      <div className="relative flex items-start justify-between">
        <span className="flex items-center gap-2 text-sm font-bold tracking-wide text-lime">
          <Bolt size={16} />
          LOOP NOW
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/80">
          <Clock size={13} />
          {hasPostedLoopToday ? "오늘 완료" : "지금 남기기"}
        </span>
      </div>

      <div className="relative mt-5 flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">
            지금 네 앞에 있는 진짜 풍경
          </h2>
          <p className="mt-2 text-white/70">
            하루 한 번, 후면과 전면을 꾸밈없이 남겨요.
          </p>
        </div>
        <span className="hidden select-none text-5xl font-extrabold text-white/10 sm:block">
          {clock}
        </span>
      </div>

      {hasPostedLoopToday ? (
        <div className="relative mt-7 rounded-2xl bg-white/[0.06] p-5">
          {todaysOtherLoops.length > 0 ? (
            <>
              <p className="mb-3 text-sm font-semibold text-white/70">
                오늘의 친구 Loop {todaysOtherLoops.length}
              </p>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {todaysOtherLoops.map((l) => (
                  <div key={l.id} className="relative shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={l.back}
                      alt={`${l.authorName}의 Loop`}
                      className="h-32 w-24 rounded-xl object-cover"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={l.front}
                      alt=""
                      className="absolute left-1.5 top-1.5 h-10 w-8 rounded-md border-2 border-navy object-cover"
                    />
                    <span className="absolute bottom-1 left-1.5 text-[11px] font-semibold drop-shadow">
                      @{l.handle}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-white/70">
              오늘의 두 장을 남겼어요! 친구들이 올리면 여기 잠금이 풀립니다. 🔓
            </p>
          )}
        </div>
      ) : (
        <div className="relative mt-7 flex flex-col gap-5 rounded-2xl bg-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/10 text-lime">
              <EyeOff size={24} />
            </span>
            <div>
              <p className="font-bold">내 순간을 올리기 전에는 친구 사진이 잠겨요</p>
              <p className="text-sm text-white/60">
                {currentUser
                  ? "오늘의 두 장을 먼저 남겨보세요."
                  : "로그인하고 오늘의 두 장을 먼저 남겨보세요."}
              </p>
            </div>
          </div>
          <button
            onClick={openLoop}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3.5 text-[15px] font-bold text-navy transition hover:bg-lime-bright"
          >
            <Camera size={18} />
            {currentUser ? "지금 촬영" : "로그인하고 촬영"}
          </button>
        </div>
      )}
    </div>
  );
}
