"use client";

import { useState } from "react";
import { useStore } from "@/contexts/StoreContext";
import Modal from "@/components/Modal";
import { Camera, EyeOff } from "@/components/icons";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function Slot({
  label,
  hint,
  value,
  onPick,
}: {
  label: string;
  hint: string;
  value?: string;
  onPick: (dataUrl: string) => void;
}) {
  return (
    <label className="relative flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-border bg-surface-soft text-center transition hover:border-purple/40">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt={label} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <>
          <Camera size={26} className="text-ink-soft" />
          <span className="text-sm font-bold">{label}</span>
          <span className="px-3 text-xs text-ink-soft">{hint}</span>
        </>
      )}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onPick(await fileToDataUrl(f));
        }}
      />
    </label>
  );
}

export default function LoopModal() {
  const { loopOpen, closeLoop, addLoop } = useStore();
  const [back, setBack] = useState<string>();
  const [front, setFront] = useState<string>();

  function reset() {
    setBack(undefined);
    setFront(undefined);
  }

  function submit() {
    if (!back || !front) return;
    addLoop(front, back);
    reset();
  }

  return (
    <Modal
      open={loopOpen}
      onClose={() => {
        closeLoop();
        reset();
      }}
      title="오늘의 Loop"
    >
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-[13px] text-white/80">
        <EyeOff size={18} className="shrink-0 text-lime" />
        <p>두 장을 남기면 친구들의 오늘 Loop 잠금이 풀려요.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Slot
          label="후면 · 풍경"
          hint="지금 네 앞의 풍경"
          value={back}
          onPick={setBack}
        />
        <Slot
          label="전면 · 셀피"
          hint="지금 너의 표정"
          value={front}
          onPick={setFront}
        />
      </div>

      <button
        onClick={submit}
        disabled={!back || !front}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-lime py-3.5 text-[15px] font-bold text-navy transition hover:bg-lime-bright disabled:opacity-40"
      >
        <Camera size={18} />
        오늘의 Loop 남기기
      </button>
    </Modal>
  );
}
