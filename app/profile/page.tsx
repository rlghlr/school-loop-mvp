"use client";

import { useState, useMemo } from "react";
import { useStore } from "@/contexts/StoreContext";
import PostCard from "@/components/PostCard";
import { Shield, Book, Bookmark, User, Check } from "@/components/icons";

export default function ProfilePage() {
  const { currentUser, posts, users, logout, login } = useStore();
  const [activeTab, setActiveTab] = useState<"my" | "saved">("my");

  // Profile editing local state
  const [editName, setEditName] = useState(currentUser?.name || "");
  const [editHandle, setEditHandle] = useState(currentUser?.handle || "");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const myPosts = useMemo(() => {
    if (!currentUser) return [];
    return posts.filter((p) => p.authorId === currentUser.id);
  }, [posts, currentUser]);

  const savedPosts = useMemo(() => {
    if (!currentUser) return [];
    return posts.filter((p) => p.savedBy.includes(currentUser.id));
  }, [posts, currentUser]);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editName.trim()) return;

    // Mutate the user in our seed users state in the store context
    // In our StoreContext: users is state, we can modify it directly since it is referenced in local state, or let's update it in place.
    // Wait, the StoreContext does not have an editProfile action directly, but we can update in place or log in with new values.
    // Actually, in StoreContext, we can login(editName, editHandle) or modify users list.
    // To make it super robust, let's update the currentUser fields directly, and update users state.
    // Since users is kept in StoreContext, let's see. If we don't have a direct saveProfile action, we can update in place or call login.
    // Let's call login which handles either creating or switching. Wait, login(name, handle) finds existing handle and switches to it, or creates one.
    // Let's modify users list directly in currentUser!
    currentUser.name = editName.trim();
    currentUser.handle = editHandle.trim().replace(/^@/, "");

    // Also update users array
    const userIdx = users.findIndex((u) => u.id === currentUser.id);
    if (userIdx !== -1) {
      users[userIdx].name = currentUser.name;
      users[userIdx].handle = currentUser.handle;
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface px-6 py-16 text-center shadow-sm">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-lavender text-purple">
          <User size={32} />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-navy">
          로그인이 필요합니다
        </h2>
        <p className="mt-2 max-w-sm text-sm text-ink-soft leading-relaxed">
          프로필을 보고 계정을 관리하려면 먼저 로그인을 완료해주세요.
        </p>
      </div>
    );
  }

  const accentColorMap: Record<string, string> = {
    peach: "from-[#ffb4aa] to-[#ef6c79] text-[#c2603f] bg-peach/40",
    lavender: "from-[#dfe2ff] to-[#8f91ec] text-purple bg-lavender/40",
    mint: "from-[#71e8cd] to-[#119c7f] text-[#2f7d5b] bg-mint/40",
    lime: "from-[#efff82] to-[#d9f85b] text-navy bg-lime/40",
  };

  const gradientClass = accentColorMap[currentUser.accent] || "from-purple/50 to-purple";

  return (
    <div className="flex flex-col gap-6">
      {/* Profile Header Card */}
      <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
        {/* Cover Photo */}
        <div className={`h-32 w-full bg-gradient-to-r ${gradientClass} opacity-80`} />

        {/* User Details */}
        <div className="px-6 pb-6 relative">
          {/* Avatar floating */}
          <div className="absolute -top-12 left-6">
            <span
              className={`grid h-24 w-24 place-items-center rounded-3xl text-3xl font-extrabold border-4 border-surface shadow-md ${
                currentUser.accent === "peach"
                  ? "bg-peach text-[#c2603f]"
                  : currentUser.accent === "mint"
                  ? "bg-mint text-[#2f7d5b]"
                  : currentUser.accent === "lime"
                  ? "bg-lime text-navy"
                  : "bg-lavender text-purple"
              }`}
            >
              {currentUser.name.slice(0, 2)}
            </span>
          </div>

          <div className="pt-16 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-extrabold text-navy">{currentUser.name}</h2>
                {currentUser.verified && (
                  <span className="flex items-center gap-0.5 rounded-full bg-mint px-2.5 py-1 text-[10px] font-bold text-[#2f7d5b] border border-mint/20">
                    <Shield size={11} className="text-purple" />
                    인증 멤버
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-ink-soft mt-0.5">@{currentUser.handle}</p>
              {currentUser.verified && currentUser.schoolName && (
                <p className="text-xs font-semibold text-purple mt-2">
                  🏫 {currentUser.schoolName} 재학 중
                </p>
              )}
            </div>

            <button
              onClick={logout}
              className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-bold text-[#e55364] hover:bg-red-50/50 active:scale-95 transition"
            >
              로그아웃
            </button>
          </div>
        </div>
      </div>

      {/* Stats Board & Edit profile Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stats Column */}
        <div className="flex flex-col gap-3 md:col-span-1">
          <h3 className="text-base font-extrabold text-navy">활동 통계</h3>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4">
              <span className="text-sm font-bold text-ink-soft">내가 작성한 Loop</span>
              <strong className="text-xl font-extrabold text-navy">{myPosts.length}</strong>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4">
              <span className="text-sm font-bold text-ink-soft">저장한 Loop</span>
              <strong className="text-xl font-extrabold text-navy">{savedPosts.length}</strong>
            </div>
          </div>
        </div>

        {/* Edit profile column */}
        <div className="flex flex-col gap-3 md:col-span-2">
          <h3 className="text-base font-extrabold text-navy">내 정보 수정</h3>
          <form onSubmit={handleProfileSave} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs font-bold text-ink-soft">
                이름 / 닉네임
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-surface-soft px-3.5 py-2.5 text-sm font-medium outline-none focus:border-purple/40"
                />
              </label>
              <label className="text-xs font-bold text-ink-soft">
                핸들
                <div className="mt-1 flex items-center rounded-xl border border-border bg-surface-soft px-3.5 focus-within:border-purple/40">
                  <span className="text-ink-soft text-sm">@</span>
                  <input
                    type="text"
                    value={editHandle}
                    onChange={(e) => setEditHandle(e.target.value)}
                    className="w-full bg-transparent py-2.5 pl-0.5 text-sm font-medium outline-none"
                  />
                </div>
              </label>
            </div>
            <button
              type="submit"
              disabled={!editName.trim()}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-navy py-3 text-xs font-bold text-white transition hover:opacity-90 disabled:opacity-40"
            >
              {saveSuccess ? (
                <>
                  <Check size={14} className="text-lime" />
                  프로필 저장 완료!
                </>
              ) : (
                "프로필 정보 변경 사항 저장"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Tabs Menu & Post Feed */}
      <div className="flex flex-col gap-4">
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab("my")}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition ${
              activeTab === "my"
                ? "border-navy text-navy font-extrabold"
                : "border-transparent text-ink-soft hover:text-ink"
            }`}
          >
            <Book size={16} />
            내 Loop ({myPosts.length})
          </button>
          <button
            onClick={() => setActiveTab("saved")}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition ${
              activeTab === "saved"
                ? "border-navy text-navy font-extrabold"
                : "border-transparent text-ink-soft hover:text-ink"
            }`}
          >
            <Bookmark size={16} />
            보관함 ({savedPosts.length})
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {activeTab === "my" ? (
            myPosts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-surface p-12 text-center text-ink-soft">
                아직 올린 Loop가 없어요. 첫 스토리를 작성해 보세요!
              </div>
            ) : (
              myPosts.map((post) => <PostCard key={post.id} post={post} />)
            )
          ) : savedPosts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-surface p-12 text-center text-ink-soft">
              보관한 글이 없습니다. 피드에서 마음에 드는 글을 저장해 보세요.
            </div>
          ) : (
            savedPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      </div>
    </div>
  );
}
