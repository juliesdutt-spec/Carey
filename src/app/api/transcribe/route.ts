import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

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
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio");

    if (!(audioFile instanceof Blob)) {
      return NextResponse.json(
        { error: "Missing audio file." },
        { status: 400 }
      );
    }

    const mimeType = normalizeMimeType(audioFile.type || "audio/wav");
    if (!ACCEPTED_AUDIO_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: `Unsupported audio MIME type: ${mimeType}` },
        { status: 400 }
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
    return NextResponse.json({ transcript });
  } catch {
    return NextResponse.json(
      { error: "Audio transcription failed. Please type or use Wispr Flow." },
      { status: 500 }
    );
  }
}
