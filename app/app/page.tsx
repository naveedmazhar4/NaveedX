import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-teal-500/40 bg-teal-500/10 px-4 py-1.5 text-sm text-teal-300">
        BISE Lahore (ICS, FA-IT) · PBTE (DIT) · Smart Syllabus 2026–27
      </div>

      <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl">
        NaveedX
      </h1>
      <p className="mt-2 text-xl font-medium text-teal-300">
        Learn Beyond Limits
      </p>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
        Mobile-first study guides, flashcards, adaptive quizzes, video lectures,
        and printable board-style test papers built for students and teachers.
      </p>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/dashboard"
          className="rounded-lg bg-teal-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-teal-400"
        >
          Open Student Dashboard
        </Link>
        <Link
          href="/teacher/paper-builder"
          className="rounded-lg border border-slate-700 bg-slate-900 px-6 py-3 font-semibold text-white transition hover:border-slate-500"
        >
          Teacher Paper Builder
        </Link>
      </div>
    </main>
  );
}
