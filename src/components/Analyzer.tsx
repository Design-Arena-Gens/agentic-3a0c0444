"use client";

import { useMemo, useState } from "react";
import {
  AnalysisResult,
  analyzeValue,
  summarizeComposition,
} from "@/lib/analyzer";

const DEFAULT_SAMPLE = "i8VIpF0uuAK";

const confidenceColor: Record<AnalysisResult["confidence"], string> = {
  high: "border-emerald-500/70 shadow-lg",
  medium: "border-sky-500/60 shadow-md",
  low: "border-zinc-300/70 shadow-sm",
};

export const Analyzer = () => {
  const [input, setInput] = useState(DEFAULT_SAMPLE);

  const trimmed = useMemo(() => input.trim(), [input]);
  const analysis = useMemo(() => analyzeValue(trimmed), [trimmed]);
  const composition = useMemo(() => summarizeComposition(trimmed), [trimmed]);

  const handleCopy = (value: string | null) => {
    if (!value || typeof navigator === "undefined") return;
    navigator.clipboard?.writeText(value).catch(() => {
      // ignore clipboard failures; best effort UX
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-16">
      <section className="space-y-6">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-200/70 bg-white/60 px-4 py-1 text-sm font-medium text-zinc-700 shadow-sm backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Real-time string profiler
        </span>
        <div className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 md:text-5xl">
            Decode the mystery behind any encoded string.
          </h1>
          <p className="max-w-3xl text-lg text-zinc-600">
            Paste in suspicious tokens, API keys, or obfuscated snippets to get
            instant heuristics, decoding attempts, and frequency analysis. No
            backend required—everything runs right in your browser.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/70 bg-white/70 p-6 shadow-lg backdrop-blur">
          <label
            htmlFor="payload"
            className="flex items-center justify-between text-sm font-medium text-zinc-700"
          >
            <span>Input payload</span>
            <span className="text-xs text-zinc-500">
              {trimmed.length} {trimmed.length === 1 ? "character" : "characters"}
            </span>
          </label>
          <textarea
            id="payload"
            className="mt-2 h-36 w-full resize-y rounded-xl border border-zinc-300/70 bg-white/80 px-4 py-3 font-mono text-sm leading-relaxed text-zinc-800 shadow-inner focus:outline-none focus:ring-2 focus:ring-sky-400/60"
            spellCheck={false}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste encoded or obfuscated text …"
          />
          <p className="mt-3 text-xs text-zinc-500">
            We do not store or transmit your input. All computation happens on
            the client so you can safely probe secrets, tokens, or puzzle clues.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Length" value={composition.length.toString()} />
        <StatCard label="Letters" value={composition.letters.toString()} />
        <StatCard
          label="Digits"
          value={composition.digits.toString()}
          hint={`Symbols detected: ${composition.symbols}`}
        />
        <StatCard
          label="Symbol Entropy"
          value={`${composition.entropy || 0} bits`}
          hint="Rough entropy estimate assuming independent characters."
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-800">
          Decoding attempts
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {analysis.map((result) => (
            <article
              key={result.label}
              className={`flex flex-col gap-4 rounded-2xl border bg-white/80 p-5 backdrop-blur transition-shadow ${confidenceColor[result.confidence]}`}
            >
              <header className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-900">
                    {result.label}
                  </h3>
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    Confidence · {result.confidence}
                  </p>
                </div>
                {result.value && (
                  <button
                    type="button"
                    className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-600 shadow-sm transition hover:border-zinc-300 hover:text-zinc-800"
                    onClick={() => handleCopy(result.value)}
                  >
                    Copy
                  </button>
                )}
              </header>
              <pre className="whitespace-pre-wrap break-words rounded-xl border border-dashed border-zinc-200/70 bg-zinc-50/80 p-4 text-sm text-zinc-800">
                {result.value ?? "No plausible decode detected."}
              </pre>
              {result.hint && (
                <p className="text-xs text-zinc-500">{result.hint}</p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
};

const StatCard = ({ label, value, hint }: StatCardProps) => (
  <div className="flex flex-col gap-1 rounded-2xl border border-zinc-200/70 bg-white/70 p-5 shadow-md backdrop-blur">
    <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
      {label}
    </span>
    <span className="text-2xl font-semibold text-zinc-900">{value}</span>
    {hint && <span className="text-xs text-zinc-500">{hint}</span>}
  </div>
);
