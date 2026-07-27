"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCloudArrowUp,
  faTrash,
  faRightFromBracket,
  faMusic,
} from "@fortawesome/free-solid-svg-icons";
import type { Audio } from "@/lib/audios";

export default function AdminDashboard({
  initialAudios,
  maxAudios,
}: {
  initialAudios: Audio[];
  maxAudios: number;
}) {
  const router = useRouter();
  const [audios, setAudios] = useState(initialAudios);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const atLimit = audios.length >= maxAudios;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Selecciona un archivo MP3.");
      return;
    }

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("file", file);

    const res = await fetch("/api/admin/audios", {
      method: "POST",
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    setUploading(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo subir el audio.");
      return;
    }

    setAudios((prev) => [data.audio, ...prev]);
    setName("");
    setDescription("");
    setFile(null);
    const fileInput = document.getElementById("audio-file") as HTMLInputElement | null;
    if (fileInput) fileInput.value = "";
  }

  async function handleDelete(id: string, audioName: string) {
    if (!confirm(`¿Eliminar "${audioName}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setDeletingId(id);
    const res = await fetch(`/api/admin/audios/${id}`, { method: "DELETE" });
    setDeletingId(null);

    if (res.ok) {
      setAudios((prev) => prev.filter((a) => a.id !== id));
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-10 sm:px-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-amber-950 dark:text-amber-100">
            Administrador
          </h1>
          <p className="text-sm text-amber-800/70 dark:text-amber-200/60">
            {audios.length}/{maxAudios} audios guardados
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-full bg-amber-950/5 px-4 py-2 text-sm font-medium text-amber-800/70 transition hover:bg-amber-950/10 dark:text-amber-200/60 dark:hover:bg-white/5"
        >
          <FontAwesomeIcon icon={faRightFromBracket} />
          Salir
        </button>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-3xl border border-orange-100 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-white/5"
      >
        <h2 className="flex items-center gap-2 text-lg font-bold text-amber-950 dark:text-amber-100">
          <FontAwesomeIcon icon={faCloudArrowUp} className="text-orange-500" />
          Subir nuevo audio
        </h2>

        {atLimit ? (
          <p className="rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            Alcanzaste el límite de {maxAudios} audios. Elimina alguno para subir uno nuevo.
          </p>
        ) : (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium text-amber-900 dark:text-amber-200">
                Nombre
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={60}
                placeholder="Ej. Risa maliciosa"
                className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-amber-950 outline-none focus:border-orange-400 dark:border-white/10 dark:bg-black/20 dark:text-amber-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-amber-900 dark:text-amber-200">
                Descripción
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                maxLength={140}
                rows={2}
                placeholder="Ej. Para cuando alguien cuenta un chiste malo"
                className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-amber-950 outline-none focus:border-orange-400 dark:border-white/10 dark:bg-black/20 dark:text-amber-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-amber-900 dark:text-amber-200">
                Archivo MP3
              </label>
              <input
                id="audio-file"
                type="file"
                accept="audio/mpeg,.mp3"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
                className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-amber-950 outline-none file:mr-3 file:rounded-full file:border-0 file:bg-orange-500 file:px-3 file:py-1 file:text-white dark:border-white/10 dark:bg-black/20 dark:text-amber-100"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={uploading}
              className="rounded-full bg-gradient-to-br from-orange-500 to-amber-600 py-2.5 font-semibold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
            >
              {uploading ? "Subiendo..." : "Subir audio"}
            </button>
          </>
        )}
      </form>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold text-amber-950 dark:text-amber-100">
          Audios guardados
        </h2>

        {audios.length === 0 ? (
          <p className="text-sm text-amber-800/70 dark:text-amber-200/60">
            Todavía no hay audios subidos.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {audios.map((audio) => (
              <li
                key={audio.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FontAwesomeIcon icon={faMusic} className="shrink-0 text-orange-400" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-amber-950 dark:text-amber-100">
                      {audio.name}
                    </p>
                    <p className="truncate text-sm text-amber-800/60 dark:text-amber-200/50">
                      {audio.description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(audio.id, audio.name)}
                  disabled={deletingId === audio.id}
                  aria-label={`Eliminar ${audio.name}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/30"
                >
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
