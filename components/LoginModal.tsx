"use client";

import { useState } from "react";
import { useStore } from "@/contexts/StoreContext";
import Modal from "@/components/Modal";
import { Shield } from "@/components/icons";

export default function LoginModal() {
  const { loginOpen, closeLogin, login } = useStore();
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    login(name, handle);
    setName("");
    setHandle("");
  }

  return (
    <Modal open={loginOpen} onClose={closeLogin} title="로그인 / 시작하기">
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-mint px-4 py-3 text-[13px] text-[#2f7d5b]">
        <Shield size={18} className="shrink-0" />
        <p>
          지금은 로컬 데모예요. 닉네임만 넣으면 바로 시작됩니다. (Firebase 연결
          시 실제 로그인으로 교체)
        </p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="text-sm font-semibold">
          닉네임
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: 김하린"
            className="mt-1.5 w-full rounded-xl border border-border bg-surface-soft px-4 py-3 text-[15px] font-normal outline-none focus:border-purple/40"
          />
        </label>
        <label className="text-sm font-semibold">
          핸들 <span className="text-ink-soft">(선택)</span>
          <div className="mt-1.5 flex items-center rounded-xl border border-border bg-surface-soft px-4 focus-within:border-purple/40">
            <span className="text-ink-soft">@</span>
            <input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="harin_loop"
              className="w-full bg-transparent py-3 pl-1 text-[15px] font-normal outline-none"
            />
          </div>
        </label>
        <button
          type="submit"
          disabled={!name.trim()}
          className="mt-1 rounded-xl bg-purple py-3.5 text-[15px] font-bold text-white transition hover:opacity-90 disabled:opacity-40"
        >
          시작하기
        </button>
      </form>
    </Modal>
  );
}
