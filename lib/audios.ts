import { put, del, list } from "@vercel/blob";

export interface Audio {
  id: string;
  name: string;
  description: string;
  url: string;
  pathname: string;
  createdAt: string;
}

const METADATA_PATHNAME = "data/metadata.json";
export const MAX_AUDIOS = 20;

async function readMetadataBlobUrl(): Promise<string | null> {
  const { blobs } = await list({ prefix: METADATA_PATHNAME, limit: 1 });
  const match = blobs.find((b) => b.pathname === METADATA_PATHNAME);
  return match?.url ?? null;
}

export async function getAudios(): Promise<Audio[]> {
  const url = await readMetadataBlobUrl();
  if (!url) return [];

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return [];

  const data = (await res.json()) as Audio[];
  return data.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

async function saveAudios(audios: Audio[]): Promise<void> {
  // Sobrescribir el mismo pathname no actualiza su Cache-Control en el edge:
  // hay que borrar el blob anterior para que el nuevo cacheControlMaxAge aplique.
  await del(METADATA_PATHNAME).catch(() => {});

  await put(METADATA_PATHNAME, JSON.stringify(audios, null, 2), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    // Vercel Blob cachea 1 mes por defecto; esta lista cambia seguido
    // (subidas/borrados), así que usamos el mínimo permitido (1 minuto).
    cacheControlMaxAge: 60,
  });
}

export async function addAudio(params: {
  name: string;
  description: string;
  file: Blob;
}): Promise<Audio> {
  const audios = await getAudios();
  if (audios.length >= MAX_AUDIOS) {
    throw new Error(`Límite de ${MAX_AUDIOS} audios alcanzado.`);
  }

  const id = crypto.randomUUID();
  const pathname = `audios/${id}.mp3`;

  const blob = await put(pathname, params.file, {
    access: "public",
    addRandomSuffix: false,
    contentType: "audio/mpeg",
  });

  const audio: Audio = {
    id,
    name: params.name,
    description: params.description,
    url: blob.url,
    pathname: blob.pathname,
    createdAt: new Date().toISOString(),
  };

  await saveAudios([audio, ...audios]);
  return audio;
}

export async function deleteAudio(id: string): Promise<void> {
  const audios = await getAudios();
  const target = audios.find((a) => a.id === id);
  if (!target) return;

  await del(target.pathname);
  await saveAudios(audios.filter((a) => a.id !== id));
}
