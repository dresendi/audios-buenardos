import { NextResponse } from "next/server";
import { getAudios } from "@/lib/audios";

export async function GET() {
  const audios = await getAudios();
  return NextResponse.json({ audios });
}
