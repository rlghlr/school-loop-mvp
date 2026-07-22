"use client";

import { useState } from "react";
import { useStore } from "@/contexts/StoreContext";
import { composableTopics } from "@/lib/data";
import Modal from "@/components/Modal";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ComposeModal() {
  const { composeOpen, closeCompose, addPost } = useStore();
  const [body, setBody] = useState("");
  const [topic, setTopic] = useState(composableTopics[0].id);
  const [image, setImage] = useState<string | undefined>();
  const [mediaType, setMediaType] = useState<"image" | "video">("image");

  function reset() {
    setBody("");
    setTopic(composableTopics[0].id);
    setImage(undefined);
    setMediaType("image");
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVid = file.type.startsWith("video/");
    setMediaType(isVid ? "video" : "image");
    setImage(await fileToDataUrl(file));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() && !image) return;
    addPost({ body, topic, image, mediaType });
    reset();
  }

  return (
    <Modal
      open={composeOpen}
      onClose={() => {
        closeCompose();
        reset();
      }}
      title="새 Loop 만들기"
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {composableTopics.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTopic(t.id)}
              className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
                topic === t.id
                  ? "border-transparent bg-lime text-navy"
                  : "border-border text-ink-soft hover:text-ink"
              }`}
            >
              #{t.label}
            </button>
          ))}
        </div>

        <textarea
          autoFocus
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          placeholder="지금 떠오른 순간을 적어보세요…"
          className="w-full resize-none rounded-2xl border border-border bg-surface-soft px-4 py-3 text-[15px] outline-none focus:border-purple/40"
        />

        {image && (
          <div className="relative overflow-hidden rounded-2xl border border-border">
            {mediaType === "video" ? (
              <video
                src={image}
                controls
                className="max-h-64 w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="미리보기" className="max-h-64 w-full object-cover" />
            )}
            <button
              type="button"
              onClick={() => {
                setImage(undefined);
                setMediaType("image");
              }}
              className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white"
            >
              ✕
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <label className="cursor-pointer rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-black/5">
            사진/영상 추가
            <input
              type="file"
              accept="image/*,video/*"
              onChange={onFile}
              className="hidden"
            />
          </label>
          <button
            type="submit"
            disabled={!body.trim() && !image}
            className="rounded-xl bg-navy px-6 py-3 text-[15px] font-bold text-white transition hover:opacity-90 disabled:opacity-40"
          >
            올리기
          </button>
        </div>
      </form>
    </Modal>
  );
}
