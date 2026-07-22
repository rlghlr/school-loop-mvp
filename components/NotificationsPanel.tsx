"use client";

import { useMemo } from "react";
import { useStore } from "@/contexts/StoreContext";
import { Heart, Comment, Bell } from "@/components/icons";

type Note = {
  id: string;
  kind: "like" | "comment";
  who: string;
  postBody: string;
  body?: string;
  at: number;
};

export default function NotificationsPanel() {
  const { posts, users, currentUser } = useStore();

  const notes = useMemo<Note[]>(() => {
    if (!currentUser) return [];
    const nameOf = (id: string) =>
      users.find((u) => u.id === id)?.name ?? "알 수 없음";
    const list: Note[] = [];
    for (const p of posts) {
      if (p.authorId !== currentUser.id) continue;
      for (const uid of p.likedBy) {
        if (uid === currentUser.id) continue;
        list.push({
          id: `${p.id}-like-${uid}`,
          kind: "like",
          who: nameOf(uid),
          postBody: p.body,
          at: p.createdAt,
        });
      }
      for (const c of p.comments) {
        if (c.authorId === currentUser.id) continue;
        list.push({
          id: c.id,
          kind: "comment",
          who: c.authorName,
          postBody: p.body,
          body: c.body,
          at: c.createdAt,
        });
      }
    }
    return list.sort((a, b) => b.at - a.at);
  }, [posts, users, currentUser]);

  if (!currentUser) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-10 text-center">
        <Bell size={28} className="mx-auto mb-3 text-ink-soft" />
        <p className="font-bold">로그인하면 알림을 볼 수 있어요</p>
        <p className="text-sm text-ink-soft">
          내 Loop에 달린 공감과 댓글이 여기 모여요.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border bg-surface p-2">
      <h2 className="px-4 py-3 text-lg font-extrabold">알림</h2>
      {notes.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-ink-soft">
          아직 알림이 없어요. 글을 올리면 반응이 여기 쌓입니다.
        </p>
      ) : (
        <ul className="flex flex-col">
          {notes.map((n) => (
            <li
              key={n.id}
              className="flex items-start gap-3 rounded-2xl px-4 py-3 transition hover:bg-black/5"
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                  n.kind === "like"
                    ? "bg-[#ffe1e7] text-[#e05a72]"
                    : "bg-lavender text-purple"
                }`}
              >
                {n.kind === "like" ? <Heart size={16} /> : <Comment size={16} />}
              </span>
              <div className="min-w-0">
                <p className="text-sm">
                  <b>{n.who}</b>
                  {n.kind === "like"
                    ? "님이 공감했어요"
                    : "님이 댓글을 남겼어요"}
                </p>
                {n.body && (
                  <p className="truncate text-sm text-ink-soft">“{n.body}”</p>
                )}
                <p className="truncate text-[12px] text-ink-soft">
                  내 글: {n.postBody}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
