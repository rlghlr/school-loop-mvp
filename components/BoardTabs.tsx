"use client";

import { useStore } from "@/contexts/StoreContext";
import { topicChips } from "@/lib/data";
import type { FeedTab } from "@/lib/types";
import { Lock } from "@/components/icons";

const tabs: { id: FeedTab; label: string; locked: boolean }[] = [
  { id: "recommend", label: "추천 보드", locked: false },
  { id: "following", label: "팔로잉", locked: false },
  { id: "school", label: "우리 학교", locked: true },
];

export default function BoardTabs() {
  const { tab, setTab, topic, setTopic } = useStore();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center rounded-2xl border border-border bg-surface p-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-3 text-[15px] font-semibold transition ${
              tab === t.id ? "bg-navy text-white" : "text-ink-soft hover:text-ink"
            }`}
          >
            {t.locked && <Lock size={15} />}
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {topicChips.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTopic(id)}
            className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
              topic === id
                ? "border-transparent bg-lime text-navy"
                : "border-border bg-surface text-ink-soft hover:text-ink"
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
