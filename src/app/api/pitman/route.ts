import { NextResponse } from "next/server";
import { convert, type Version } from "@/features/pitman";

// Runs entirely on this server: no database and no external service.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.slice(0, 2000) : "";
  if (!text.trim()) return NextResponse.json({ error: "Text is required." }, { status: 400 });
  const version: Version = body.version === "2000" ? "2000" : "new-era";
  return NextResponse.json(convert(text, version, body.phrasing !== false));
}
