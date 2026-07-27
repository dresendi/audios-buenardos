"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock, faKey } from "@fortawesome/free-solid-svg-icons";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo iniciar sesión.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl border border-orange-100 bg-white/80 p-8 shadow-sm dark:border-white/10 dark:bg-white/5"
      >
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-600 text-white">
            <FontAwesomeIcon icon={faLock} className="text-xl" />
          </div>
          <h1 className="text-xl font-bold text-amber-950 dark:text-amber-100">
            Administrador
          </h1>
          <p className="text-sm text-amber-800/70 dark:text-amber-200/60">
            Ingresa la contraseña para subir nuevos audios.
          </p>
        </div>

        <label className="mb-2 block text-sm font-medium text-amber-900 dark:text-amber-200">
          Contraseña
        </label>
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-3 py-2 focus-within:border-orange-400 dark:border-white/10 dark:bg-black/20">
          <FontAwesomeIcon icon={faKey} className="text-orange-400" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
            className="w-full bg-transparent text-amber-950 outline-none dark:text-amber-100"
          />
        </div>

        {error && (
          <p className="mb-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-gradient-to-br from-orange-500 to-amber-600 py-2.5 font-semibold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}
