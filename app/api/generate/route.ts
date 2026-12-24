import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

async function callGemini(prompt: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );

  if (res.status === 429) return null;
  if (!res.ok) throw new Error(`Gemini error: ${res.status}`);

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ? JSON.parse(text) : null;
}

async function callGroq(prompt: string) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) throw new Error(`Groq error: ${res.status}`);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  return text ? JSON.parse(text) : null;
}

export async function POST(req: NextRequest) {
  try {
    const {
      topicId,
      topicTitle,
      programTrack = "ICS",
      difficultyTier = "PASS_TRACK",
      contentVersion = 1,
      forceRefresh = false,
    } = await req.json();

    if (!topicId || !topicTitle) {
      return NextResponse.json(
        { error: "topicId and topicTitle are required" },
        { status: 400 }
      );
    }

    if (!forceRefresh) {
      const { data: cached } = await supabase
        .from("generated_content")
        .select("*")
        .eq("topic_id", topicId)
        .eq("program_track", programTrack)
        .eq("difficulty_tier", difficultyTier)
        .eq("content_version", contentVersion)
        .maybeSingle();

      if (cached) {
        return NextResponse.json({ source: "cache", content: cached });
      }
    }

    const prompt = `Create board-aligned Computer Science study material for "${topicTitle}" (track: ${programTrack}, tier: ${difficultyTier}).
Return strict JSON with keys:
- mcqs: array of { question, options: [string,string,string,string], answer, explanation_roman_urdu }
- short_qs: array of { question, key_points }
- long_qs: array of { question, outline }
- flashcards: array of { front, back }`;

    const payload = (await callGemini(prompt)) ?? (await callGroq(prompt));
    if (!payload) {
      return NextResponse.json(
        { error: "Both Gemini and Groq are unavailable or rate-limited" },
        { status: 503 }
      );
    }

    const { data: saved, error } = await supabase
      .from("generated_content")
      .upsert(
        {
          topic_id: topicId,
          program_track: programTrack,
          difficulty_tier: difficultyTier,
          content_version: contentVersion,
          mcqs_json: payload.mcqs ?? [],
          short_qs_json: payload.short_qs ?? [],
          long_qs_json: payload.long_qs ?? [],
          flashcards_json: payload.flashcards ?? [],
        },
        {
          onConflict:
            "topic_id,program_track,difficulty_tier,content_version",
        }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ source: "generated", content: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
