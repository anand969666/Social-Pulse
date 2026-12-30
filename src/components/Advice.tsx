"use client";

import { useState } from "react";

type Result = { rate: string; tips: string[]; times: string[]; tags: string[] };

export default function Advice({ username }: { username: string }) {
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`/api/advice?username=${encodeURIComponent(username)}`);
      const json = await res.json();
      if (res.ok) setResult(json);
      else setMessage(json.error);
    } catch {
      setMessage("Could not connect to the server.");
    }
    setLoading(false);
  };

  // Ring full = 6% engagement
  const ring = result ? Math.min(Number(result.rate) / 6, 1) * 360 : 0;

  return (
    <section className="mt-6 rounded-[2rem] border border-white/10 bg-[#0b1026] p-6 text-left text-slate-300 shadow-2xl shadow-violet-600/20 sm:p-8">
      <h2 className="text-center text-2xl font-extrabold text-white">✨ Growth Advice</h2>

      {!result ? (
        <div className="text-center">
          <p className="mt-2 text-slate-400">Best times, hashtags and tips from your recent posts.</p>
          <button onClick={load} disabled={loading}
            className="mt-5 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-7 py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
            {loading ? "Checking your posts..." : "Get Growth Tips"}
          </button>
          {message && <p className="mt-4 text-amber-400">{message}</p>}
        </div>
      ) : (
        <>
          <div className="mx-auto mt-6 flex h-36 w-36 items-center justify-center rounded-full"
            style={{ background: `conic-gradient(#8b5cf6 ${ring}deg, rgba(255,255,255,0.08) 0deg)` }}>
            <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#0b1026]">
              <span className="text-2xl font-extrabold text-white">{result.rate}%</span>
              <span className="text-xs text-slate-400">engagement</span>
            </div>
          </div>

          <h3 className="mt-8 font-semibold text-white">Best time to post</h3>
          <div className="mt-3 space-y-2">
            {result.times.map((t, i) => (
              <div key={t} className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3">
                <span className="text-xl">{["🥇", "🥈", "🥉"][i]}</span>
                <span className="text-white">{t}</span>
              </div>
            ))}
          </div>

          <h3 className="mt-8 font-semibold text-white">Tips for you</h3>
          <div className="mt-3 space-y-2">
            {result.tips.map((tip) => (
              <p key={tip} className="rounded-2xl border-l-4 border-violet-500 bg-white/5 px-4 py-3">{tip}</p>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <h3 className="font-semibold text-white">Hashtags</h3>
            {result.tags.length > 0 && (
              <button
                onClick={() => navigator.clipboard.writeText(result.tags.join(" ")).then(() => setCopied(true))}
                className="rounded-full border border-white/20 px-4 py-1.5 text-sm text-white hover:bg-white/10">
                {copied ? "✓ Copied" : "Copy all"}
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {result.tags.length ? result.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-gradient-to-r from-violet-600/30 to-blue-600/30 px-3 py-1.5 text-sm text-violet-200">{tag}</span>
            )) : <p>No text found in your bio or captions.</p>}
          </div>
        </>
      )}
    </section>
  );
}