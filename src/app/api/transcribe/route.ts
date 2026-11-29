import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB upper limit for 90-second voice notes

const ACCEPTED_AUDIO_MIME_TYPES = new Set([
  "audio/wav",
  "audio/mp3",
  "audio/mpeg",
  "audio/webm",
  "audio/ogg",
  "audio/aac",
  "audio/flac",
  "audio/m4a",
  "audio/pcm",
  "audio/l16",
]);

function normalizeMimeType(raw: string): string {
  return raw.split(";")[0].trim().toLowerCase();
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";

  if (!apiKey) {
    return NextResponse.json(
      { error: "In-app audio transcription requires GEMINI_API_KEY." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio");

    if (!(audioFile instanceof Blob)) {
      return NextResponse.json(
        { error: "Missing audio file." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (audioFile.size === 0) {
      return NextResponse.json(
        { error: "Audio recording is empty." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (audioFile.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "Audio file exceeds the 15 MB size limit." },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }

    const mimeType = normalizeMimeType(audioFile.type || "audio/wav");
    if (!ACCEPTED_AUDIO_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: `Unsupported audio MIME type: ${mimeType}` },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          inlineData: {
            data: base64Audio,
            mimeType,
          },
        },
        "Transcribe this audio verbatim. Do not summarize or clean up. Keep all names and any Hindi or Telugu words as spoken. Mark any unclear or inaudible parts as [unclear].",
      ],
      config: {
        temperature: 0,
      },
    });

    const transcript = (response.text ?? "").trim();
    return NextResponse.json({ transcript }, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: "Audio transcription failed. Please type or use Wispr Flow." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
