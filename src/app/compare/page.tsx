"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import { formatNumber, formatPercent } from "@/lib/utils";
import { ArrowRightLeft, Loader2, Search } from "lucide-react";

export default function ComparePage() {
  const [urlA, setUrlA] = useState("");
  const [urlB, setUrlB] = useState("");
  const [platform, setPlatform] = useState("youtube");
  const [mode, setMode] = useState<"live" | "demo">("demo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [a, setA] = useState<any>(null);
  const [b, setB] = useState<any>(null);

  async function analyzeOne(url: string) {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, platform, mode }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed");
    return data.result;
  }

  async function compare() {
    if (!urlA.trim() || !urlB.trim()) {
      setError("Enter both profile URLs to compare.");
      return;
    }
    setLoading(true);
    setError("");
    setA(null);
    setB(null);
    try {
      const [ra, rb] = await Promise.all([analyzeOne(urlA.trim()), analyzeOne(urlB.trim())]);
      setA(ra);
      setB(rb);
    } catch (e: any) {
      setError(e.message || "Comparison failed.");
    } finally {
      setLoading(false);
    }
  }

  const rows = [
    ["Followers", (r: any) => formatNumber(r.stats.followers), (r: any) => r.stats.followers],
    ["Total Posts", (r: any) => formatNumber(r.stats.totalPosts), (r: any) => r.stats.totalPosts],
    ["Avg Likes", (r: any) => formatNumber(r.stats.avgLikes), (r: any) => r.stats.avgLikes],
    ["Avg Comments", (r: any) => formatNumber(r.stats.avgComments), (r: any) => r.stats.avgComments],
    ["Avg Views", (r: any) => formatNumber(r.stats.avgViews), (r: any) => r.stats.avgViews],
    ["Engagement Rate", (r: any) => formatPercent(r.stats.engagementRate), (r: any) => r.stats.engagementRate],
  ] as const;

  function winner(row: (typeof rows)[number]) {
    if (!a || !b) return null;
    const va = row[2](a);
    const vb = row[2](b);
    if (va === null || va === undefined || vb === null || vb === undefined) return null;
    if (va === vb) return "tie";
    return va > vb ? "a" : "b";
  }

  return (
    <div className="min-h-screen relative">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-1/4 w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[140px]" />
      </div>
      <Navbar />
      <main className="relative pt-32 pb-20 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 animate-fade-up">
            <h1 className="text-3xl font-extrabold text-white flex items-center gap-3"><ArrowRightLeft className="w-7 h-7 text-violet-400" /> Profile Comparison</h1>
            <p className="text-slate-400 text-sm mt-1">Compare two profiles side-by-side. The higher value in each row is highlighted.</p>
          </div>

          <div className="glass-strong rounded-3xl p-6 mb-6 animate-fade-up">
            <div className="grid sm:grid-cols-2 gap-3 mb-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input value={urlA} onChange={(e) => setUrlA(e.target.value)} placeholder="Profile A — URL or username" className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50" />
              </div>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input value={urlB} onChange={(e) => setUrlB(e.target.value)} placeholder="Profile B — URL or username" className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50" />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="bg-[#0d122b] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none">
                <option value="youtube">YouTube</option>
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="twitter">X / Twitter</option>
                <option value="linkedin">LinkedIn</option>
                <option value="facebook">Facebook</option>
              </select>
              <div className="flex gap-2">
                <button onClick={() => setMode("live")} className={`px-4 py-3 rounded-xl text-xs font-bold border ${mode === "live" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : "bg-white/5 text-slate-400 border-white/10"}`}>Live</button>
                <button onClick={() => setMode("demo")} className={`px-4 py-3 rounded-xl text-xs font-bold border ${mode === "demo" ? "bg-violet-500/20 text-violet-300 border-violet-500/40" : "bg-white/5 text-slate-400 border-white/10"}`}>Demo</button>
              </div>
              <button onClick={compare} disabled={loading} className="gradient-btn flex-1 rounded-xl px-6 py-3 text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRightLeft className="w-4 h-4" />}
                {loading ? "Comparing…" : "Compare Profiles"}
              </button>
            </div>
            {error && <p className="mt-3 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5">{error}</p>}
          </div>

          {!a && !loading && (
            <div className="glass rounded-3xl p-12 text-center">
              <p className="text-slate-400 text-sm">Enter two profiles above to see a head-to-head comparison.</p>
            </div>
          )}

          {a && b && (
            <div className="glass rounded-3xl overflow-hidden animate-fade-up">
              <div className="grid grid-cols-3 border-b border-white/8">
                <div className="p-5">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Metric</p>
                </div>
                <div className="p-5 border-l border-white/8 bg-violet-500/5">
                  <p className="font-extrabold text-white">{a.profile.displayName}</p>
                  <p className="text-xs text-slate-500">@{a.profile.username} • {a.profile.platform} {a.isDemo && <span className="text-amber-400">• Demo</span>}</p>
                </div>
                <div className="p-5 border-l border-white/8 bg-blue-500/5">
                  <p className="font-extrabold text-white">{b.profile.displayName}</p>
                  <p className="text-xs text-slate-500">@{b.profile.username} • {b.profile.platform} {b.isDemo && <span className="text-amber-400">• Demo</span>}</p>
                </div>
              </div>
              {rows.map((row) => {
                const w = winner(row);
                return (
                  <div key={row[0]} className="grid grid-cols-3 border-b border-white/5 last:border-0">
                    <div className="p-4 text-sm text-slate-400">{row[0]}</div>
                    <div className={`p-4 text-sm font-bold border-l border-white/8 ${w === "a" ? "text-emerald-300 bg-emerald-500/5" : "text-white"}`}>{row[1](a)}</div>
                    <div className={`p-4 text-sm font-bold border-l border-white/8 ${w === "b" ? "text-emerald-300 bg-emerald-500/5" : "text-white"}`}>{row[1](b)}</div>
                  </div>
                );
              })}
              <div className="p-5 bg-white/[0.02] text-xs text-slate-500">
                {a.isDemo || b.isDemo ? "Note: Demo (sample) data is shown for preview. Switch to Live Mode for real data where available." : "Live data via official APIs. “Data Unavailable” means the platform does not expose that metric publicly."}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
