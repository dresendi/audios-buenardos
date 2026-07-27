import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { put, list } from "@vercel/blob";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_DIR = path.join(__dirname, "..", "seed-audios");
const METADATA_PATHNAME = "data/metadata.json";
const MAX_AUDIOS = 20;

async function loadManifest() {
  try {
    const raw = await readFile(path.join(SEED_DIR, "manifest.json"), "utf-8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function getExistingAudios() {
  const { blobs } = await list({ prefix: METADATA_PATHNAME, limit: 1 });
  const match = blobs.find((b) => b.pathname === METADATA_PATHNAME);
  if (!match) return [];

  const res = await fetch(match.url, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

async function saveAudios(audios) {
  await del(METADATA_PATHNAME).catch(() => {});

  await put(METADATA_PATHNAME, JSON.stringify(audios, null, 2), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

function titleCaseFromFilename(filename) {
  const base = filename.replace(/\.mp3$/i, "");
  return base.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error(
      "Falta la variable BLOB_READ_WRITE_TOKEN.\n" +
        "Corre el script así: node --env-file=.env.local scripts/seed-audios.mjs"
    );
    process.exit(1);
  }

  const manifest = await loadManifest();
  const entries = await readdir(SEED_DIR, { withFileTypes: true });
  const mp3Files = entries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".mp3"))
    .map((e) => e.name);

  if (mp3Files.length === 0) {
    console.log(
      `No hay archivos .mp3 en ${SEED_DIR}. Coloca tus audios ahí y vuelve a correr el script.`
    );
    return;
  }

  const audios = await getExistingAudios();
  const existingNames = new Set(audios.map((a) => a.name.toLowerCase()));

  let uploaded = 0;
  for (const filename of mp3Files) {
    if (audios.length + uploaded >= MAX_AUDIOS) {
      console.warn(`Límite de ${MAX_AUDIOS} audios alcanzado, se omite "${filename}".`);
      continue;
    }

    const entry = manifest[filename] ?? {};
    const name = entry.name ?? titleCaseFromFilename(filename);
    const description = entry.description ?? "";

    if (existingNames.has(name.toLowerCase())) {
      console.log(`Ya existe un audio llamado "${name}", se omite "${filename}".`);
      continue;
    }

    const filePath = path.join(SEED_DIR, filename);
    const buffer = await readFile(filePath);
    const id = crypto.randomUUID();
    const pathname = `audios/${id}.mp3`;

    const blob = await put(pathname, buffer, {
      access: "public",
      addRandomSuffix: false,
      contentType: "audio/mpeg",
    });

    audios.unshift({
      id,
      name,
      description,
      url: blob.url,
      pathname: blob.pathname,
      createdAt: new Date().toISOString(),
    });

    existingNames.add(name.toLowerCase());
    uploaded++;
    console.log(`Subido: "${name}" (${filename})`);
  }

  if (uploaded > 0) {
    await saveAudios(audios);
    console.log(`Listo. Se subieron ${uploaded} audio(s).`);
  } else {
    console.log("No se subió ningún audio nuevo.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
