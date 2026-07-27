"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faPause } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import type { Audio } from "@/lib/audios";

export default function AudioCard({
  audio,
  isPlaying,
  onTogglePlay,
  onShare,
}: {
  audio: Audio;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onShare: () => void;
}) {
  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-3xl border p-5 shadow-sm transition ${
        isPlaying
          ? "border-orange-400 bg-gradient-to-br from-orange-100 to-amber-50 shadow-orange-200/50 dark:border-orange-500/60 dark:from-orange-950/40 dark:to-amber-950/20"
          : "border-orange-100 bg-white/80 hover:border-orange-200 hover:shadow-md dark:border-white/10 dark:bg-white/5"
      }`}
    >
      <div>
        <h3 className="truncate text-lg font-bold text-amber-950 dark:text-amber-100">
          {audio.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-amber-800/70 dark:text-amber-200/60">
          {audio.description}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? "Pausar" : "Reproducir"}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md transition hover:scale-105 active:scale-95"
        >
          <FontAwesomeIcon
            icon={isPlaying ? faPause : faPlay}
            className={isPlaying ? "" : "translate-x-0.5"}
          />
        </button>

        <div className="flex h-6 flex-1 items-center justify-center gap-1">
          {isPlaying &&
            [0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="soundwave-bar w-1 rounded-full bg-orange-400"
                style={{ height: "100%", animationDelay: `${i * 0.12}s` }}
              />
            ))}
        </div>

        <button
          type="button"
          onClick={onShare}
          aria-label="Compartir por WhatsApp"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md transition hover:scale-105 active:scale-95"
        >
          <FontAwesomeIcon icon={faWhatsapp} className="text-xl" />
        </button>
      </div>
    </div>
  );
}
