"use client";

import { useStore } from "@/contexts/StoreContext";
import { Film, Plus } from "@/components/icons";

export default function ComposePrompt() {
  const { openCompose } = useStore();

  return (
    <button
      onClick={openCompose}
      className="flex w-full items-center gap-4 rounded-3xl border border-border bg-surface px-5 py-4 text-left transition hover:border-purple/30"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-purple text-white">
        <Film size={22} />
      </span>
      <div className="flex-1">
        <p className="font-bold">지금 떠오른 걸 Loop로</p>
        <p className="text-sm text-ink-soft">
          영상 · 사진 · 텍스트를 한 화면에서 만들어요
        </p>
      </div>
      <span className="flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-purple">
        <Plus size={16} />
        만들기
      </span>
    </button>
  );
}
