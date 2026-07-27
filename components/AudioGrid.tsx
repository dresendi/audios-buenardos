"use client";

import { useRef, useState } from "react";
import type { Audio } from "@/lib/audios";
import AudioCard from "@/components/AudioCard";

export default function AudioGrid({ audios }: { audios: Audio[] }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  function ensureAudioElement() {
    if (!audioRef.current) {
      const el = new Audio();
      el.addEventListener("ended", () => setPlayingId(null));
      audioRef.current = el;
    }
    return audioRef.current;
  }

  function handleTogglePlay(audio: Audio) {
    const el = ensureAudioElement();

    if (playingId === audio.id && !el.paused) {
      el.pause();
      setPlayingId(null);
      return;
    }

    if (el.src !== audio.url) {
      el.src = audio.url;
      el.currentTime = 0;
    }

    el.play().catch(() => setPlayingId(null));
    setPlayingId(audio.id);
  }

  async function handleShare(audio: Audio) {
    const shareText = `${audio.name} - ${audio.description}`;

    try {
      if (typeof navigator.canShare === "function") {
        const response = await fetch(audio.url);
        const blob = await response.blob();
        const file = new File([blob], `${audio.name}.mp3`, {
          type: "audio/mpeg",
        });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: audio.name,
            text: audio.description,
          });
          return;
        }
      }

      if (typeof navigator.share === "function") {
        await navigator.share({ title: audio.name, text: shareText, url: audio.url });
        return;
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
    }

    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${audio.url}`)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {audios.map((audio) => (
        <AudioCard
          key={audio.id}
          audio={audio}
          isPlaying={playingId === audio.id}
          onTogglePlay={() => handleTogglePlay(audio)}
          onShare={() => handleShare(audio)}
        />
      ))}
    </div>
  );
}
