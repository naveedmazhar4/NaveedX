"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

type TopicRow = {
  id: string;
  title: string;
  chapter_number?: number | null;
  chapter_title?: string | null;
  program_track?: string | null;
  grade?: string | null;
  is_in_smart_syllabus?: boolean | null;
  is_active?: boolean | null;
};

export default function DashboardPage() {
  const [topics, setTopics] = useState<TopicRow[]>([]);
  const [avgScore, setAvgScore] = useState<number | null>(null);
  const [track, setTrack] = useState<string>("ALL");
  const [grade, setGrade] = useState<string>("ALL");
  const [smartOnly, setSmartOnly] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      let query = supabase.from("topics").select("*");
      if (smartOnly) {
        query = query.eq("is_in_smart_syllabus", true);
      }
      const { data } = await query;
      const rows = (data ?? []).filter((r) => r.is_active !== false);
      setTopics(rows);

      const { data: attempts } = await supabase
        .from("quiz_attempts")
        .select("score, total_questions");
      if (attempts && attempts.length > 0) {
        const valid = attempts.filter(
          (a) => typeof a.score === "number" && a.total_questions
        );
        if (valid.length > 0) {
          const pct =
            valid.reduce(
              (acc, a) => acc + (a.score / a.total_questions) * 100,
              0
            ) / valid.length;
          setAvgScore(Math.round(pct));
        }
      }
      setLoading(false);
    }
    loadData();
  }, [smartOnly]);

  const filtered = useMemo(() => {
    return topics.filter((t) => {
      const matchTrack = track === "ALL" || t.program_track === track;
      const matchGrade = grade === "ALL" || String(t.grade) === grade;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.chapter_title ?? "").toLowerCase().includes(q);
      return matchTrack && matchGrade && matchSearch;
    });
  }, [topics, track, grade, search]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            NaveedX Student Dashboard
          </h1>
          <p className="text-sm text-slate-400">
            Smart Syllabus 2026–27 · BISE Lahore &amp; PBTE
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-right">
            <div className="text-xs text-slate-400">Avg Quiz Score</div>
            <div className="text-lg font-bold text-teal-400">
              {avgScore !== null ? `${avgScore}%` : "—"}
            </div>
          </div>
          <Link
            href="/teacher/paper-builder"
            className="rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400"
          >
            Paper Builder
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:grid-cols-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search chapter or topic..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-teal-500"
        />
        <select
          value={track}
          onChange={(e) => setTrack(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="ALL">All Tracks</option>
          <option value="ICS">ICS</option>
          <option value="FA_IT">FA-IT</option>
          <option value="DIT">DIT</option>
        </select>
        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          <option value="ALL">All Grades</option>
          <option value="11">1st Year (11)</option>
          <option value="12">2nd Year (12)</option>
          <option value="DIT-1">DIT Part 1</option>
          <option value="DIT-2">DIT Part 2</option>
        </select>
        <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={smartOnly}
            onChange={(e) => setSmartOnly(e.target.checked)}
          />
          Smart Syllabus Only
        </label>
      </div>

      {loading ? (
        <p className="mt-8 text-slate-400">Loading syllabus topics...</p>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
          No matching topics found. Add topics in Supabase or toggle off Smart
          Syllabus Only.
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {filtered.map((topic) => (
            <Link
              key={topic.id}
              href={`/topic/${topic.id}`}
              className="rounded-xl border border-slate-800 bg-slate-900 p-4 transition hover:border-teal-500/60"
            >
              <div className="text-xs font-medium text-teal-400">
                {topic.program_track ?? "CS"} ·{" "}
                {topic.chapter_title ?? `Chapter ${topic.chapter_number ?? 1}`}
              </div>
              <div className="mt-1 text-base font-semibold text-white">
                {topic.title}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
