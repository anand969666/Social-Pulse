"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { formatNumber, timeAgo } from "@/lib/utils";
import { Search, Trash2, Loader2, History as HistoryIcon } from "lucide-react";

export default function HistoryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [user, setUser] = useState<any>(null);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (platform) params.set("platform", platform);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    params.set("mine", "1");
    const res = await fetch(`/api/history?${params.toString()}`);
    const data = await res.json();
    setItems(data.history || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user)).catch(() => {});
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function remove(id: number) {
    if (!confirm("Delete this history entry?")) return;
    await fetch(`/api/history?id=${id}`, { method: "DELETE" });
    setItems(items.filter((i) => i.id !== id));
  }

  return (
    <div className="min-h-screen relative">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/3 w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[140px]" />
      </div>
      <Navbar />
      <main className="relative pt-32 pb-20 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 animate-fade-up">
            <h1 className="text-3xl font-extrabold text-white flex items-center gap-3"><HistoryIcon className="w-7 h-7 text-violet-400" /> Analysis History</h1>
            <p className="text-slate-400 text-sm mt-1">Search, filter by platform and date range. {user?.role === "admin" ? "As admin you see your own history here." : ""}</p>
          </div>

          <div className="glass-strong rounded-3xl p-5 mb-6 animate-fade-up">
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search username or URL…" className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50" />
              </div>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="bg-[#0d122b] border border-white/10 rounded-xl px-3 py-3 text-sm text-white focus:outline-none">
                <option value="">All platforms</option>
                <option value="youtube">YouTube</option>
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="twitter">X / Twitter</option>
                <option value="linkedin">LinkedIn</option>
                <option value="facebook">Facebook</option>
              </select>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm text-white focus:outline-none [color-scheme:dark]" />
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm text-white focus:outline-none [color-scheme:dark]" />
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={load} className="gradient-btn rounded-xl px-5 py-2.5 text-xs font-bold text-white flex items-center gap-2">
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />} Apply Filters
              </button>
              <button onClick={() => { setQ(""); setPlatform(""); setFrom(""); setTo(""); setTimeout(load, 50); }} className="glass rounded-xl px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10 transition">Clear</button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1,2,3,4].map((i) => <div key={i} className="h-20 rounded-2xl shimmer" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center">
              <p className="text-slate-400 text-sm mb-4">No history found. Run an analysis to see it here.</p>
              <Link href="/analyzer" className="gradient-btn inline-block px-6 py-3 rounded-xl text-sm font-bold text-white">Go to Analyzer</Link>
            </div>
          ) : (
            <div className="glass rounded-3xl overflow-hidden animate-fade-up">
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[720px]">
                  <thead>
                    <tr className="border-b border-white/8 text-left">
                      <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Profile</th>
                      <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Platform</th>
                      <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Followers</th>
                      <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Engagement</th>
                      <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Type</th>
                      <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                      <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {items.map((h) => (
                      <tr key={h.id} className="hover:bg-white/[0.02] transition">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-white">{h.summary?.displayName || "—"}</p>
                          <p className="text-xs text-slate-500 truncate max-w-[220px]">{h.profileUrl}</p>
                        </td>
                        <td className="px-5 py-4 capitalize text-slate-300">{h.platform}</td>
                        <td className="px-5 py-4 font-bold text-white">{formatNumber(h.summary?.followers)}</td>
                        <td className="px-5 py-4 text-slate-300">{h.summary?.engagementRate !== null && h.summary?.engagementRate !== undefined ? h.summary.engagementRate.toFixed(2) + "%" : "—"}</td>
                        <td className="px-5 py-4">
                          {h.isDemo ? <span className="text-[11px] px-2 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">DEMO</span> : <span className="text-[11px] px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">LIVE</span>}
                        </td>
                        <td className="px-5 py-4 text-slate-400 text-xs">{timeAgo(h.createdAt)}</td>
                        <td className="px-5 py-4 text-right">
                          <button onClick={() => remove(h.id)} className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition" aria-label="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
