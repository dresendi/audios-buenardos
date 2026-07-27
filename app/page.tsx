import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMusic, faGear } from "@fortawesome/free-solid-svg-icons";
import { getAudios } from "@/lib/audios";
import AudioGrid from "@/components/AudioGrid";

export const dynamic = "force-dynamic";

export default async function Home() {
  const audios = await getAudios();

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-10 sm:px-8">
      <header className="mb-10 flex w-full max-w-5xl flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-3 text-orange-600 dark:text-orange-400">
          <FontAwesomeIcon icon={faMusic} className="text-3xl" />
          <h1 className="text-4xl font-black tracking-tight text-amber-950 dark:text-amber-100">
            Audios Buenardos
          </h1>
        </div>
        <p className="max-w-lg text-amber-800/80 dark:text-amber-200/70">
          Escucha y comparte tus audios favoritos directo a WhatsApp.
        </p>
      </header>

      <main className="w-full max-w-5xl flex-1">
        {audios.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-orange-200 bg-white/50 py-20 text-center text-amber-700 dark:border-orange-900/50 dark:bg-black/10 dark:text-amber-300">
            <FontAwesomeIcon icon={faMusic} className="text-4xl opacity-50" />
            <p className="text-lg font-medium">Todavía no hay audios.</p>
            <p className="text-sm opacity-70">
              Entra al administrador para subir el primero.
            </p>
          </div>
        ) : (
          <AudioGrid audios={audios} />
        )}
      </main>

      <footer className="mt-12 pb-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-full bg-amber-950/5 px-4 py-2 text-sm font-medium text-amber-800/70 transition hover:bg-amber-950/10 dark:text-amber-200/60 dark:hover:bg-white/5"
        >
          <FontAwesomeIcon icon={faGear} />
          Administrar audios
        </Link>
      </footer>
    </div>
  );
}
