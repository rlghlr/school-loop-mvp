"use client";

import { useState } from "react";
import { useStore } from "@/contexts/StoreContext";
import PostCard from "@/components/PostCard";
import {
  Search,
  Compass,
  Flame,
  Utensils,
  Music,
  Book,
  Question,
  Hash,
} from "@/components/icons";

export default function ExplorePage() {
  const { posts } = useStore();
  const [activeTopic, setActiveTopic] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const topicsList = [
    { id: "학교밈", label: "학교밈", icon: Flame, colorClass: "from-[#efefff] to-[#dfe2ff] text-purple border-purple/10" },
    { id: "급식", label: "급식", icon: Utensils, colorClass: "from-[#e3faf4] to-[#c7eee6] text-[#2f7d5b] border-mint/20" },
    { id: "동아리", label: "동아리", icon: Music, colorClass: "from-[#fff0e8] to-[#ffdcd0] text-[#c2603f] border-peach/20" },
    { id: "공부·시험", label: "공부·시험", icon: Book, colorClass: "from-[#ebf6ff] to-[#d6ecff] text-[#3a82ba] border-blue-200" },
    { id: "질문", label: "질문", icon: Question, colorClass: "from-[#fff0f3] to-[#ffdcdb] text-[#e05a72] border-pink-200" },
    { id: "일상", label: "일상", icon: Hash, colorClass: "from-[#f1f4fb] to-[#dbe1f0] text-ink-soft border-gray-200" },
  ];

  // Search logic
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Filter posts
  const filteredPosts = posts.filter((post) => {
    // Topic match
    const topicMatch = activeTopic === "all" || post.topic === activeTopic;
    // Search query match
    const query = searchQuery.trim().toLowerCase();
    const searchMatch =
      !query ||
      post.body.toLowerCase().includes(query) ||
      post.authorName.toLowerCase().includes(query) ||
      post.handle.toLowerCase().includes(query) ||
      post.topic.toLowerCase().includes(query);

    return topicMatch && searchMatch;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Explore Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple via-navy to-navy p-6 lg:p-8 text-white border border-border/10 shadow-md">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime/20 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-lime">
              <Compass size={14} />
              EXPLORE
            </span>
            <h2 className="mt-1 text-2xl lg:text-3xl font-extrabold tracking-tight">
              주제별 관심사 탐색
            </h2>
            <p className="mt-1 text-sm text-white/60">
              학교밈부터 시험 정보까지, 키워드로 모아보세요.
            </p>
          </div>
          <div className="relative w-full max-w-sm shrink-0">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="게시물·작성자 검색…"
              className="w-full rounded-2xl border border-white/10 bg-white/10 py-3 pl-11 pr-4 text-sm outline-none placeholder:text-white/40 focus:border-lime/40 focus:bg-white/15 transition"
            />
          </div>
        </div>
      </div>

      {/* Grid of Topics */}
      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-extrabold text-navy">주제별 보드</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            onClick={() => setActiveTopic("all")}
            className={`flex flex-col justify-end p-4 h-28 rounded-2xl border text-left cursor-pointer transition active:scale-95 ${
              activeTopic === "all"
                ? "bg-navy border-navy text-white shadow-md"
                : "bg-surface border-border hover:bg-surface-soft"
            }`}
          >
            <span className="text-xs font-bold opacity-60">BOARD</span>
            <strong className="mt-auto text-base font-extrabold">전체 피드</strong>
            <span className="text-[10px] opacity-60 mt-0.5">
              {posts.length} loaded
            </span>
          </button>

          {topicsList.map((topic) => {
            const count = posts.filter((p) => p.topic === topic.id).length;
            const active = activeTopic === topic.id;
            const Icon = topic.icon;

            return (
              <button
                key={topic.id}
                onClick={() => setActiveTopic(topic.id)}
                className={`flex flex-col justify-end p-4 h-28 rounded-2xl border text-left cursor-pointer transition active:scale-95 ${
                  active
                    ? "bg-navy border-navy text-white shadow-md"
                    : `bg-gradient-to-br ${topic.colorClass} border-transparent`
                }`}
              >
                <Icon size={22} className={active ? "text-lime" : ""} />
                <strong className={`mt-auto text-base font-extrabold ${active ? "text-white" : "text-navy"}`}>
                  {topic.label}
                </strong>
                <span className={`text-[10px] mt-0.5 ${active ? "text-white/60" : "text-ink-soft"}`}>
                  {count} Loops
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Search & Filtering Indicator */}
      {(activeTopic !== "all" || searchQuery) && (
        <div className="flex items-center justify-between rounded-2xl bg-surface border border-border px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-ink-soft">
            <Compass size={16} className="text-purple" />
            <span>
              {activeTopic !== "all" && <b className="text-navy">#{activeTopic} </b>}
              {searchQuery && (
                <>
                  <b className="text-navy">"{searchQuery}"</b> 검색 결과
                </>
              )}
              {` (${filteredPosts.length}개 발견)`}
            </span>
          </div>
          <button
            onClick={() => {
              setActiveTopic("all");
              setSearchQuery("");
            }}
            className="text-xs font-semibold text-purple hover:underline"
          >
            필터 해제
          </button>
        </div>
      )}

      {/* Post List */}
      <div className="flex flex-col gap-4">
        {filteredPosts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-surface p-12 text-center text-ink-soft">
            조건에 맞는 Loop가 없어요.
          </div>
        ) : (
          filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
