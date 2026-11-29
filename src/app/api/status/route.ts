import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  const hasKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const model = hasKey
    ? process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash"
    : null;

  return NextResponse.json({
    llm: hasKey,
    transcribe: hasKey,
    model,
    supabaseConfigured: isSupabaseConfigured(),
  });
}
