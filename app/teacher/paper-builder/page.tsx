"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function PaperBuilderPage() {
  const [institute, setInstitute] = useState("Punjab Group of Colleges");
  const [track, setTrack] = useState("ICS");
  const [grade, setGrade] = useState("11");
  const [chapters, setChapters] = useState("1, 2, 3");
  const [difficulty, setDifficulty] = useState("BOARD_STANDARD");
  const [mcqCount, setMcqCount] = useState(10);
  const [shortCount, setShortCount] = useState(5);
  const [longCount, setLongCount] = useState(2);
  const [paperText, setPaperText] = useState("");
  const [answerKey, setAnswerKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  function generateDraft() {
    const totalMarks = mcqCount * 1 + shortCount * 2 + longCount * 5;
    const paper = [
      `${institute} — ${track} (Grade ${grade})`,
      `Chapters: ${chapters} | Difficulty: ${difficulty} | Total Marks: ${totalMarks}`,
      "",
      `SECTION A — MCQs (${mcqCount} × 1 = ${mcqCount} Marks)`,
      ...Array.from({ length: mcqCount }, (_, i) => `${i + 1}. [MCQ Prompt]`),
      "",
      `SECTION B — Short Questions (${shortCount} × 2 = ${shortCount * 2} Marks)`,
      ...Array.from(
        { length: shortCount },
        (_, i) => `Q${i + 1}. Define / differentiate key concept from Ch. ${chapters}.`
      ),
      "",
      `SECTION C — Long Questions (${longCount} × 5 = ${longCount * 5} Marks)`,
      ...Array.from(
        { length: longCount },
        (_, i) => `Q${i + 1}. Explain with diagram/example (board pattern).`
      ),
    ].join("\n");

    const key = [
      `ANSWER KEY — ${track} (Grade ${grade})`,
      `MCQs: 1-A, 2-B, 3-C (replace with AI-generated key)`,
      `Short/Long Rubrics: Award marks for definitions, syntax/diagrams, and examples.`,
    ].join("\n");

    setPaperText(paper);
    setAnswerKey(key);
    setStatus("Draft generated. Ready to save or print.");
  }

  async function savePaper() {
    setSaving(true);
    setStatus("");
    const { error } = await supabase.from("generated_papers").insert({
      institute_name: institute,
      program_track: track,
      grade,
      chapters,
      difficulty,
      paper_content: paperText,
      answer_key: answerKey,
    });
    setSaving(false);
    setStatus(
      error
        ? `Save note: ${error.message}`
        : "Saved to generated_papers in Supabase."
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Teacher Paper Builder
          </h1>
          <p className="text-sm text-slate-400">
            Create printable test papers &amp; answer keys for NaveedX
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={generateDraft}
            className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-teal-400"
          >
            Generate Draft
          </button>
          <button
            type="button"
            onClick={savePaper}
            disabled={saving || !paperText}
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Paper"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-teal-500/50 px-4 py-2 text-sm font-semibold text-teal-300"
          >
            Print / PDF
          </button>
        </div>
      </div>

      <div className="no-print mt-6 grid gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:grid-cols-3">
        <input
          value={institute}
          onChange={(e) => setInstitute(e.target.value)}
          placeholder="Institute Name"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <select
          value={track}
          onChange={(e) => setTrack(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="ICS">ICS</option>
          <option value="FA_IT">FA-IT</option>
          <option value="DIT">DIT</option>
        </select>
        <input
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          placeholder="Grade (11, 12, DIT-1)"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <input
          value={chapters}
          onChange={(e) => setChapters(e.target.value)}
          placeholder="Chapters (e.g. 1, 2, 3)"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="PASS_TRACK">Pass Track</option>
          <option value="BOARD_STANDARD">Board Standard</option>
          <option value="DISTINCTION_TRACK">Distinction Track</option>
        </select>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            min={0}
            value={mcqCount}
            onChange={(e) => setMcqCount(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
            title="MCQs"
          />
          <input
            type="number"
            min={0}
            value={shortCount}
            onChange={(e) => setShortCount(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
            title="Short Qs"
          />
          <input
            type="number"
            min={0}
            value={longCount}
            onChange={(e) => setLongCount(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
            title="Long Qs"
          />
        </div>
      </div>

      {status && (
        <p className="no-print mt-3 text-sm text-teal-300">{status}</p>
      )}

      <div className="mt-6 space-y-6 rounded-xl border border-slate-800 bg-white p-6 text-slate-950">
        <pre className="whitespace-pre-wrap font-sans text-sm">
          {paperText || 'Click "Generate Draft" to build the exam paper.'}
        </pre>
        {answerKey && (
          <div className="border-t border-slate-300 pt-4">
            <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700">
              {answerKey}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
