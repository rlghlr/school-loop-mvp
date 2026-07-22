"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useStore } from "@/contexts/StoreContext";
import { MessageSquare, User, Shield, Send } from "@/components/icons";

export default function MessagesPage() {
  const { chats, currentUser, users, sendMessage, startChat } = useStore();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [typingSessionId, setTypingSessionId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Active chat session
  const activeSession = useMemo(() => {
    return chats.find((c) => c.id === activeSessionId) || null;
  }, [chats, activeSessionId]);

  // Opponent details
  const activeOpponent = useMemo(() => {
    if (!activeSession) return null;
    return users.find((u) => u.id === activeSession.participantId) || null;
  }, [users, activeSession]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages, typingSessionId]);

  // Handle send message
  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSessionId || !inputText.trim()) return;

    const textToSend = inputText.trim();
    sendMessage(activeSessionId, textToSend);
    setInputText("");

    // Simulate typing indicator
    setTypingSessionId(activeSessionId);
    setTimeout(() => {
      setTypingSessionId(null);
    }, 1500);
  };

  // Find users available to start a new chat (not current user and no active session)
  const availableUsers = useMemo(() => {
    if (!currentUser) return [];
    return users.filter(
      (u) =>
        u.id !== currentUser.id &&
        !chats.some((c) => c.participantId === u.id)
    );
  }, [users, currentUser, chats]);

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface px-6 py-16 text-center shadow-sm">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-lavender text-purple">
          <MessageSquare size={32} />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-navy">
          로그인이 필요합니다
        </h2>
        <p className="mt-2 max-w-sm text-sm text-ink-soft leading-relaxed">
          친구들과 1:1 비밀 메시지를 나누려면 로그인을 먼저 해주세요.
        </p>
      </div>
    );
  }

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const accentColorClass = (accent: string) => {
    switch (accent) {
      case "peach":
        return "bg-peach text-[#c2603f]";
      case "mint":
        return "bg-mint text-[#2f7d5b]";
      case "lime":
        return "bg-lime text-navy";
      default:
        return "bg-lavender text-purple";
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-3xl border border-border bg-surface shadow-sm h-[calc(100vh-140px)] overflow-hidden">
      {/* Sessions list (Left Pane) */}
      <div className="md:col-span-1 border-r border-border flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-lg font-extrabold text-navy">메시지</h2>
          <p className="text-xs text-ink-soft mt-0.5">학교 친구들과 나누는 1:1 대화</p>
        </div>

        {/* Sessions scrollable list */}
        <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
          {chats.length === 0 ? (
            <p className="p-4 text-center text-xs text-ink-soft">열린 대화가 없습니다.</p>
          ) : (
            chats
              .sort((a, b) => b.lastUpdated - a.lastUpdated)
              .map((session) => {
                const partner = users.find((u) => u.id === session.participantId);
                if (!partner) return null;
                const isSelected = activeSessionId === session.id;
                const lastMsg = session.messages[session.messages.length - 1];

                return (
                  <button
                    key={session.id}
                    onClick={() => {
                      setActiveSessionId(session.id);
                    }}
                    className={`flex items-center gap-3 rounded-2xl p-3 text-left w-full transition ${
                      isSelected ? "bg-lavender/50 border border-purple/10" : "hover:bg-surface-soft border border-transparent"
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${accentColorClass(
                        partner.accent
                      )}`}
                    >
                      {partner.name.slice(0, 2)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <strong className="block truncate text-sm text-navy font-bold">
                          {partner.name}
                        </strong>
                        {lastMsg && (
                          <span className="text-[10px] text-ink-soft">
                            {formatTime(lastMsg.createdAt)}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-ink-soft mt-0.5">
                        {lastMsg ? lastMsg.body : "새 대화를 시작해보세요!"}
                      </p>
                    </div>
                  </button>
                );
              })
          )}

          {/* Start New Chat List */}
          {availableUsers.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border/60">
              <span className="px-3 text-[11px] font-bold text-ink-soft uppercase tracking-wider block mb-2">
                대화 가능한 친구
              </span>
              {availableUsers.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    const sessId = startChat(u.id);
                    setActiveSessionId(sessId);
                  }}
                  className="flex items-center gap-3 rounded-2xl p-3 text-left w-full hover:bg-surface-soft transition border border-transparent"
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${accentColorClass(
                      u.accent
                    )}`}
                  >
                    {u.name.slice(0, 2)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm text-navy font-bold">{u.name}</strong>
                    <span className="block text-[10px] text-ink-soft">@{u.handle}</span>
                  </div>
                  <span className="text-xs font-semibold text-purple bg-lavender px-2.5 py-1 rounded-lg">
                    대화 시작
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat conversation area (Right Pane) */}
      <div className="md:col-span-2 flex flex-col h-full overflow-hidden bg-surface-soft/40">
        {activeSession && activeOpponent ? (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-3 p-4 border-b border-border bg-white shadow-sm z-10">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${accentColorClass(
                  activeOpponent.accent
                )}`}
              >
                {activeOpponent.name.slice(0, 2)}
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-navy text-sm leading-none">{activeOpponent.name}</h3>
                  {activeOpponent.verified && (
                    <Shield size={13} className="text-[#2f7d5b] fill-mint" />
                  )}
                </div>
                <p className="text-[11px] text-ink-soft mt-1">@{activeOpponent.handle}</p>
              </div>
            </div>

            {/* Messages stream */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {activeSession.messages.length === 0 ? (
                <div className="m-auto text-center py-8">
                  <p className="text-xs text-ink-soft leading-relaxed">
                    대화가 시작되었습니다.<br />안전하고 따뜻한 말을 먼저 건네보세요. 💬
                  </p>
                </div>
              ) : (
                activeSession.messages.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2 max-w-[80%] ${isMine ? "self-end flex-row-reverse" : "self-start"}`}
                    >
                      {!isMine && (
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[10px] font-bold ${accentColorClass(
                            activeOpponent.accent
                          )}`}
                        >
                          {activeOpponent.name.slice(0, 2)}
                        </span>
                      )}
                      <div className="flex flex-col">
                        <div
                          className={`rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                            isMine
                              ? "bg-navy text-white rounded-tr-none"
                              : "bg-surface text-navy border border-border/80 rounded-tl-none"
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.body}</p>
                        </div>
                        <span
                          className={`text-[9px] text-ink-soft mt-1 ${isMine ? "text-right" : "text-left"}`}
                        >
                          {formatTime(msg.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Typing indicator */}
              {typingSessionId === activeSessionId && (
                <div className="flex gap-2 self-start max-w-[80%]">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[10px] font-bold ${accentColorClass(
                      activeOpponent.accent
                    )}`}
                  >
                    {activeOpponent.name.slice(0, 2)}
                  </span>
                  <div className="flex flex-col">
                    <div className="bg-surface text-ink-soft border border-border/80 rounded-2xl rounded-tl-none px-4 py-2.5 shadow-sm text-sm">
                      <div className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-soft" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-soft [animation-delay:0.2s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-soft [animation-delay:0.4s]" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Message input */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-border flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="비밀 메시지 보내기…"
                className="flex-1 rounded-xl border border-border bg-surface-soft px-4 py-3 text-sm outline-none focus:border-purple/40"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-white transition hover:opacity-90 disabled:opacity-40"
              >
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="m-auto text-center p-6 flex flex-col items-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-lavender text-purple mb-4">
              <MessageSquare size={30} />
            </div>
            <strong className="text-base font-extrabold text-navy">메시지 상자</strong>
            <p className="text-xs text-ink-soft mt-1.5 max-w-xs leading-relaxed">
              대화할 친구를 왼쪽 목록에서 선택해 주세요. 학교 친구들과 일상 대화를 시작할 수 있습니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
