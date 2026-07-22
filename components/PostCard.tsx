"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/contexts/StoreContext";
import type { Post } from "@/lib/types";
import { accentClass } from "@/lib/data";
import { Heart, Comment, Bookmark, Share, Shield, Play, VolumeX, Volume2, MessageSquare } from "@/components/icons";

function LoopVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.62) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.62, 1] }
    );

    observer.observe(video);
    return () => {
      observer.unobserve(video);
      observer.disconnect();
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  return (
    <div className="relative aspect-[4/5] sm:aspect-[16/9] w-full bg-black overflow-hidden">
      <video
        ref={videoRef}
        src={src}
        loop
        muted={muted}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="w-full h-full object-contain cursor-pointer"
      />
      <span className="absolute left-3 top-3 bg-black/60 backdrop-blur-sm text-lime text-[10px] font-bold tracking-widest px-2.5 py-1.5 rounded-full flex items-center gap-1 leading-none shadow-sm select-none">
        <span className="h-2 w-2 rounded-full bg-lime animate-pulse" />
        LOOP VIDEO
      </span>
      {!playing && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/60 hover:bg-black/80 text-white transition active:scale-95"
          aria-label="재생"
        >
          <Play size={20} />
        </button>
      )}
      <button
        onClick={() => setMuted((m) => !m)}
        className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-xl bg-black/60 hover:bg-black/80 text-white transition"
        aria-label={muted ? "소리 켜기" : "소리 끄기"}
      >
        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>
    </div>
  );
}

export default function PostCard({ post }: { post: Post }) {
  const router = useRouter();
  const {
    currentUser,
    isFollowing,
    toggleFollow,
    toggleLike,
    toggleSave,
    addComment,
    startChat,
    setNav,
  } = useStore();

  const [showComments, setShowComments] = useState(false);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const meId = currentUser?.id;
  const liked = !!meId && post.likedBy.includes(meId);
  const saved = !!meId && post.savedBy.includes(meId);
  const following = isFollowing(post.authorId);
  const isMine = meId === post.authorId;

  function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    addComment(post.id, draft);
    setDraft("");
    setShowComments(true);
  }

  function share() {
    const text = `${post.authorName}: ${post.body}`;
    if (navigator.share) {
      navigator.share({ text }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  return (
    <article className="rounded-3xl border border-border bg-surface p-5">
      <header className="flex items-center gap-3">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-[13px] font-bold ${accentClass[post.accent]}`}
        >
          {post.authorName.slice(0, 2)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate font-bold">{post.authorName}</p>
            {post.verified && <Shield size={15} className="shrink-0 text-purple" />}
          </div>
          <p className="truncate text-[13px] text-ink-soft">
            @{post.handle} · {post.date}
          </p>
        </div>
        {!isMine && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const sessId = startChat(post.authorId);
                setNav("messages");
                router.push("/messages");
              }}
              className="grid h-8 w-8 place-items-center rounded-full border border-border bg-surface text-ink-soft hover:bg-surface-soft transition active:scale-95"
              title="1:1 대화하기"
            >
              <MessageSquare size={14} />
            </button>
            <button
              onClick={() => toggleFollow(post.authorId)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                following
                  ? "bg-black/5 text-ink-soft"
                  : "bg-lime text-navy hover:bg-lime-bright"
              }`}
            >
              {following ? "팔로잉" : "팔로우"}
            </button>
          </div>
        )}
      </header>

      <div className="mt-3">
        <span className="inline-block rounded-full bg-lavender px-2.5 py-1 text-xs font-semibold text-purple">
          #{post.topic}
        </span>
        {post.body && (
          <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">
            {post.body}
          </p>
        )}
        {post.image && (
          <div className="mt-3 overflow-hidden rounded-2xl border border-border">
            {post.mediaType === "video" ? (
              <LoopVideo src={post.image} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.image} alt="첨부 이미지" className="w-full object-cover" />
            )}
          </div>
        )}
      </div>

      <footer className="mt-4 flex items-center gap-1 text-ink-soft">
        <button
          onClick={() => toggleLike(post.id)}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition hover:bg-black/5 ${
            liked ? "text-[#e05a72]" : ""
          }`}
        >
          <Heart size={18} className={liked ? "fill-[#e05a72]" : ""} />
          공감 {post.likedBy.length}
        </button>
        <button
          onClick={() => setShowComments((v) => !v)}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition hover:bg-black/5 ${
            showComments ? "text-ink" : ""
          }`}
        >
          <Comment size={18} />
          댓글 {post.comments.length}
        </button>
        <button
          onClick={() => toggleSave(post.id)}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition hover:bg-black/5 ${
            saved ? "text-purple" : ""
          }`}
        >
          <Bookmark size={18} className={saved ? "fill-purple" : ""} />
          저장
        </button>
        <button
          onClick={share}
          className="ml-auto flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition hover:bg-black/5"
        >
          <Share size={18} />
          {copied ? "복사됨" : "공유"}
        </button>
      </footer>

      {showComments && (
        <div className="mt-4 border-t border-border pt-4">
          {post.comments.length > 0 && (
            <ul className="mb-3 flex flex-col gap-3">
              {post.comments.map((c) => (
                <li key={c.id} className="flex gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface-soft text-[11px] font-bold text-ink-soft">
                    {c.authorName.slice(0, 2)}
                  </span>
                  <div className="rounded-2xl bg-surface-soft px-3 py-2">
                    <p className="text-[13px] font-bold">{c.authorName}</p>
                    <p className="text-[14px] leading-snug">{c.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={submitComment} className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={currentUser ? "댓글 달기…" : "로그인 후 댓글을 달 수 있어요"}
              className="flex-1 rounded-xl border border-border bg-surface-soft px-3.5 py-2.5 text-sm outline-none focus:border-purple/40"
            />
            <button
              type="submit"
              className="rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
              disabled={!draft.trim()}
            >
              등록
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
