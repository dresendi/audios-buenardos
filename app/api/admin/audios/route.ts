import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { addAudio } from "@/lib/audios";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const form = await req.formData();
  const name = form.get("name");
  const description = form.get("description");
  const file = form.get("file");

  if (typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "El nombre es obligatorio." }, { status: 400 });
  }
  if (typeof description !== "string" || !description.trim()) {
    return NextResponse.json(
      { error: "La descripción es obligatoria." },
      { status: 400 }
    );
  }
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Debes subir un archivo de audio." },
      { status: 400 }
    );
  }
  const isMp3 =
    file.type === "audio/mpeg" || file.name.toLowerCase().endsWith(".mp3");
  if (!isMp3) {
    return NextResponse.json(
      { error: "Por ahora solo se aceptan archivos MP3." },
      { status: 400 }
    );
  }

  try {
    const audio = await addAudio({
      name: name.trim(),
      description: description.trim(),
      file,
    });
    return NextResponse.json({ audio }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al subir el audio.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
