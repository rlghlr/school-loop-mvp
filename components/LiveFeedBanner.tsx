"use client";

import { useStore } from "@/contexts/StoreContext";
import { Bolt } from "@/components/icons";

export default function LiveFeedBanner() {
  const { visiblePosts } = useStore();

  return (
    <div className="flex items-center gap-5 rounded-3xl border border-border bg-surface px-6 py-5">
      <span className="flex items-center gap-2 rounded-full bg-navy px-3.5 py-2 text-xs font-bold tracking-wide text-lime">
        <Bolt size={13} />
        LIVE FEED
      </span>
      <div className="flex-1">
        <p className="text-[17px] font-bold">영상도 게시글도, 그냥 계속 스크롤</p>
        <p className="text-sm text-ink-soft">
          릴스·사진·텍스트를 나누지 않고 하나의 흐름에서 봅니다.
        </p>
      </div>
      <div className="text-right leading-none">
        <p className="text-2xl font-extrabold">{visiblePosts.length}</p>
        <p className="text-xs text-ink-soft">loaded</p>
      </div>
    </div>
  );
}
