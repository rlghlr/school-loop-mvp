"use client";

import LiveFeedBanner from "@/components/LiveFeedBanner";
import LoopNowCard from "@/components/LoopNowCard";
import BoardTabs from "@/components/BoardTabs";
import ComposePrompt from "@/components/ComposePrompt";
import PostCard from "@/components/PostCard";
import { useStore } from "@/contexts/StoreContext";

function EmptyFeed({ tab }: { tab: string }) {
  const msg =
    tab === "following"
      ? "아직 팔로우한 친구가 없어요. 피드에서 팔로우해보세요."
      : "조건에 맞는 Loop가 없어요.";
  return (
    <div className="rounded-3xl border border-dashed border-border bg-surface p-12 text-center text-ink-soft">
      {msg}
    </div>
  );
}

export default function Home() {
  const { visiblePosts, tab } = useStore();

  return (
    <>
      <LiveFeedBanner />
      <LoopNowCard />
      <BoardTabs />
      <ComposePrompt />

      {visiblePosts.length === 0 ? (
        <EmptyFeed tab={tab} />
      ) : (
        <div className="flex flex-col gap-4">
          {visiblePosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  );
}
