"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { formatNumber, formatPercent, timeAgo } from "@/lib/utils";
import { BarChart3, History, FileText, TrendingUp, Users, ArrowRight, Loader2, Search } from "lucide-react";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/history?mine=1").then((r) => r.json()),
      fetch("/api/reports").then((r) => r.json()),
    ])
      .then(([me, h, rep]) => {
        setUser(me.user);
        setHistory(h.history || []);
        setReports(rep.reports || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 px-4">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-8 rounded shimmer w-64" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map((i) => <div key={i} className="h-28 rounded-3xl shimmer" />)}
          </div>
          <div className="h-64 rounded-3xl shimmer" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="pt-36 px-4 text-center">
          <div className="glass rounded-3xl p-12 max-w-md mx-auto">
            <h1 className="text-xl font-bold text-white mb-2">Login required</h1>
            <p className="text-sm text-slate-400 mb-6">Please login to view your dashboard.</p>
            <Link href="/login" className="gradient-btn inline-block px-6 py-3 rounded-xl text-sm font-bold text-white">Login</Link>
          </div>
        </main>
      </div>
    );
  }

  const totalAnalyses = history.length;
  const liveCount = history.filter((h) => !h.isDemo).length;
  const demoCount = history.filter((h) => h.isDemo).length;
  const avgEng = history.length
    ? history.reduce((s, h) => s + ((h.summary as any)?.engagementRate || 0), 0) / history.length
    : null;
  const recent = history.slice(0, 5);

  return (
    <div className="min-h-screen relative">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-1/4 w-[500px] h-[500px] rounded-full bg-violet-600/12 blur-[140px]" />
      </div>
      <Navbar />
      <main className="relative pt-32 pb-20 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-up">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Welcome back, {user.name}</h1>
              <p className="text-slate-400 text-sm mt-1">{user.email} • {user.role === "admin" ? "Administrator" : "User"}</p>
            </div>
            <Link href="/analyzer" className="gradient-btn rounded-2xl px-6 py-3.5 text-sm font-bold text-white flex items-center gap-2 self-start">
              <Search className="w-4 h-4" /> New Analysis
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 animate-fade-up">
            {[
              { label: "Total Analyses", value: String(totalAnalyses), icon: BarChart3, color: "text-violet-400 bg-violet-500/10" },
              { label: "Live Analyses", value: String(liveCount), icon: TrendingUp, color: "text-emerald-400 bg-emerald-500/10" },
              { label: "Demo Analyses", value: String(demoCount), icon: FileText, color: "text-amber-400 bg-amber-500/10" },
              { label: "Avg. Engagement", value: avgEng !== null ? avgEng.toFixed(2) + "%" : "—", icon: Users, color: "text-blue-400 bg-blue-500/10" },
            ].map((k) => (
              <div key={k.label} className="glass rounded-3xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-slate-400">{k.label}</span>
                  <div className={`w-9 h-9 rounded-xl ${k.color} flex items-center justify-center`}><k.icon className="w-4 h-4" /></div>
                </div>
                <p className="text-3xl font-extrabold text-white">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 glass rounded-3xl p-6 animate-fade-up">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-bold text-white flex items-center gap-2"><History className="w-4 h-4 text-violet-400" /> Recent Analyses</h2>
                <Link href="/history" className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
              </div>
              {recent.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-slate-500 mb-4">No analyses yet. Run your first profile analysis.</p>
                  <Link href="/analyzer" className="gradient-btn inline-block px-5 py-2.5 rounded-xl text-xs font-bold text-white">Analyze a Profile</Link>
                </div>
              ) : (
                <ul className="divide-y divide-white/5">
                  {recent.map((h) => (
                    <li key={h.id} className="py-3.5 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600/30 to-blue-600/30 border border-white/10 flex items-center justify-center text-sm font-bold text-white shrink-0">
                        {(h.summary?.displayName || h.platform)?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{h.summary?.displayName || h.profileUrl}</p>
                        <p className="text-xs text-slate-500 capitalize">{h.platform} • {timeAgo(h.createdAt)} {h.isDemo && <span className="text-amber-400">• Demo</span>}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-white">{formatNumber(h.summary?.followers)}</p>
                        <p className="text-[11px] text-slate-500">followers</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="glass rounded-3xl p-6 animate-fade-up">
              <h2 className="text-base font-bold text-white mb-5 flex items-center gap-2"><FileText className="w-4 h-4 text-blue-400" /> Reports</h2>
              {reports.length === 0 ? (
                <p className="text-sm text-slate-500">No reports generated yet. Export a PDF or CSV from the Analyzer.</p>
              ) : (
                <ul className="space-y-3">
                  {reports.slice(0, 6).map((r) => (
                    <li key={r.id} className="rounded-2xl bg-white/[0.03] border border-white/8 p-3.5">
                      <p className="text-xs font-semibold text-slate-200 line-clamp-1">{r.title}</p>
                      <p className="text-[11px] text-slate-500 mt-1 uppercase">{r.format} • {timeAgo(r.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-6 pt-5 border-t border-white/8">
                <p className="text-xs font-semibold text-slate-300 mb-3">Quick actions</p>
                <div className="space-y-2">
                  <Link href="/compare" className="block text-center glass rounded-xl py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition">Compare Profiles</Link>
                  <Link href="/history" className="block text-center glass rounded-xl py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition">Search History</Link>
                  {user.role === "admin" && <Link href="/admin" className="block text-center rounded-xl py-2.5 text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition">Admin Dashboard</Link>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
