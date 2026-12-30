"use client";
import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import HomeAdvice from "@/components/HomeAdvice";
import {
  BarChart3, Users, TrendingUp, FileText, Shield, Zap, Search, ArrowRight,
  Camera, Play, Music2, AtSign, Briefcase, ThumbsUp, CheckCircle2, Sparkles
} from "lucide-react";
import { useRouter } from "next/navigation";

const PLATFORMS = [
  { id: "instagram", label: "Instagram", icon: Camera, color: "from-pink-500 to-rose-500" },
  { id: "youtube", label: "YouTube", icon: Play, color: "from-red-500 to-rose-600" },
  { id: "tiktok", label: "TikTok", icon: Music2, color: "from-slate-700 to-slate-900" },
  { id: "twitter", label: "X / Twitter", icon: AtSign, color: "from-sky-500 to-blue-600" },
  { id: "linkedin", label: "LinkedIn", icon: Briefcase, color: "from-blue-600 to-blue-800" },
  { id: "facebook", label: "Facebook", icon: ThumbsUp, color: "from-blue-500 to-indigo-600" },
];

export default function HomePage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState("youtube");
  const [mode, setMode] = useState<"live" | "demo">("demo");
  const [error, setError] = useState("");

  function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) {
      setError("Please enter a profile URL or username.");
      return;
    }
    setError("");
    const params = new URLSearchParams({ url: url.trim(), platform, mode });
    router.push(`/analyzer?${params.toString()}`);
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/4 w-[600px] h-[600px] rounded-full bg-violet-600/20 blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <Navbar />

      {/* HERO */}
      <section className="relative pt-36 pb-16 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto animate-fade-up">
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs font-medium text-violet-300 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Social Media Profile Analytics & Performance Reporting
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              Understand Your Social Media. <span className="gradient-text">Grow Smarter.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-400 leading-relaxed">
              Analyze public social media profiles and transform social data into meaningful insights.
            </p>
          </div>

          {/* Analyzer card */}
          <div className="mt-10 max-w-3xl mx-auto animate-fade-up" style={{ animationDelay: "0.15s" }}>
            <div className="glass-strong rounded-3xl p-6 sm:p-8 shadow-2xl">
              <form onSubmit={handleAnalyze}>
                <label className="block text-sm font-semibold text-slate-200 mb-2">Profile URL or Username</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://youtube.com/@username or @username"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition"
                    />
                  </div>
                  <button type="submit" className="gradient-btn rounded-2xl px-6 py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2 shrink-0">
                    Analyze Profile <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-5">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">Platform</label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {PLATFORMS.map((p) => {
                      const Icon = p.icon;
                      const active = platform === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPlatform(p.id)}
                          className={`flex flex-col items-center gap-1.5 rounded-2xl border py-3 px-2 transition ${active ? "border-violet-500/60 bg-violet-500/10" : "border-white/8 bg-white/[0.03] hover:bg-white/[0.06]"}`}
                        >
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${p.color} flex items-center justify-center`}>
                            <Icon className="w-4 h-4 text-white" />
                          </div>
                          <span className={`text-[11px] font-medium ${active ? "text-white" : "text-slate-400"}`}>{p.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setMode("live")} className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${mode === "live" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-white/5 text-slate-400 border border-white/10"}`}>
                      ● Live Mode
                    </button>
                    <button type="button" onClick={() => setMode("demo")} className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${mode === "demo" ? "bg-violet-500/20 text-violet-300 border border-violet-500/40" : "bg-white/5 text-slate-400 border border-white/10"}`}>
                      ● Demo Mode
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">
                    {mode === "live" ? "Fetches real data via official APIs. Unavailable metrics show as “Data Unavailable”." : "Preview the full dashboard with clearly-labeled sample data."}
                  </p>
                </div>

                {error && <p className="mt-3 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5">{error}</p>}
              </form>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="text-xs text-slate-500 py-1.5">Try:</span>
                {["https://youtube.com/@MrBeast", "https://instagram.com/natgeo", "https://tiktok.com/@charlidamelio"].map((ex) => (
                  <button key={ex} onClick={() => setUrl(ex)} className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition">
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sample preview */}
          <div className="mt-14 max-w-5xl mx-auto animate-fade-up" style={{ animationDelay: "0.3s" }}>
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 mb-5">Sample Analytics Preview</p>
            <div className="glass rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Creator Dashboard</p>
                    <p className="text-xs text-slate-500">Live KPIs • Charts • Content ranking • Reports</p>
                  </div>
                </div>
                <span className="text-[11px] px-3 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 font-medium">DEMO PREVIEW</span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: "Followers", value: "2.4M", delta: "+12.4%", icon: Users },
                  { label: "Avg. Engagement", value: "6.8%", delta: "+0.9%", icon: TrendingUp },
                  { label: "Total Posts", value: "842", delta: "+24 this mo", icon: FileText },
                  { label: "Avg. Views", value: "486K", delta: "+18.2%", icon: Zap },
                ].map((k) => (
                  <div key={k.label} className="rounded-2xl bg-white/[0.03] border border-white/8 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-400">{k.label}</span>
                      <k.icon className="w-4 h-4 text-violet-400" />
                    </div>
                    <p className="text-2xl font-extrabold text-white">{k.value}</p>
                    <p className="text-xs text-emerald-400 mt-1">{k.delta}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid sm:grid-cols-3 gap-3">
                {["Followers Growth", "Likes vs Comments", "Post Performance"].map((c, i) => (
                  <div key={c} className="rounded-2xl bg-white/[0.02] border border-white/8 p-4 h-28 flex flex-col justify-between">
                    <span className="text-xs font-medium text-slate-300">{c}</span>
                    <div className="flex items-end gap-1.5 h-12">
                      {[40, 65, 50, 80, 60, 95, 75].map((h, j) => (
                        <div key={j} className={`flex-1 rounded-t-md ${i === 0 ? "bg-gradient-to-t from-violet-600/40 to-violet-400" : i === 1 ? "bg-gradient-to-t from-blue-600/40 to-blue-400" : "bg-gradient-to-t from-cyan-600/40 to-cyan-400"}`} style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GROWTH ADVICE */}
      <div id="growth" className="relative">
        <HomeAdvice />
      </div>

      {/* FEATURES */}
      <section id="features" className="relative py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Everything you need to <span className="gradient-text">grow smarter</span></h2>
            <p className="mt-3 text-slate-400 max-w-xl mx-auto">Professional analytics for every major platform — built on real data, honest metrics, and beautiful reports.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: BarChart3, title: "KPI Dashboard", desc: "Followers, posts, likes, comments, views and engagement rate at a glance — computed from real retrieved data." },
              { icon: TrendingUp, title: "Interactive Charts", desc: "Growth curves, engagement trends, likes vs comments, post performance and monthly breakdowns with Chart.js." },
              { icon: FileText, title: "Downloadable Reports", desc: "Generate PDF reports, export CSV data, or print a clean summary — saved to your account history." },
              { icon: Users, title: "Profile Comparison", desc: "Compare two profiles side-by-side across followers, engagement and content performance." },
              { icon: Shield, title: "Honest Data Policy", desc: "We only use official APIs. Metrics a platform doesn't expose show as “Data Unavailable” — never fabricated." },
              { icon: Zap, title: "Live + Demo Modes", desc: "YouTube works live without a key. Demo mode previews the full experience with clearly-labeled sample data." },
            ].map((f) => (
              <div key={f.title} className="glass rounded-3xl p-6 hover:bg-white/[0.06] transition group">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600/30 to-blue-600/30 border border-violet-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <f.icon className="w-5 h-5 text-violet-300" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 glass rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-3">How it works</h3>
              <ul className="space-y-2.5 text-sm text-slate-300">
                {["Paste any public profile URL or username", "We validate the URL and fetch via official APIs", "KPIs, charts and content rankings are computed from retrieved data", "Download PDF / CSV or print your report"].map((s) => (
                  <li key={s} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-3 gap-3 shrink-0">
              {PLATFORMS.map((p) => (
                <div key={p.id} className="w-20 h-20 rounded-2xl bg-white/[0.03] border border-white/8 flex flex-col items-center justify-center gap-1.5">
                  <p.icon className="w-5 h-5 text-slate-300" />
                  <span className="text-[10px] text-slate-500">{p.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-extrabold text-white mb-4">Built for creators, brands & analysts</h2>
          <p className="text-slate-400 leading-relaxed max-w-2xl mx-auto">
            SOCIALPULSE is a Social Media Profile Analytics & Performance Reporting System. It helps you understand any public profile's performance using only officially permitted APIs and authorized public data sources. No AI/ML black boxes — just transparent JavaScript data processing, clear visualizations, and exportable reports.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register" className="gradient-btn px-7 py-3.5 rounded-2xl text-sm font-bold text-white flex items-center gap-2">
              Create Free Account <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/analyzer" className="glass px-7 py-3.5 rounded-2xl text-sm font-semibold text-slate-200 hover:bg-white/10 transition">
              Try the Analyzer
            </Link>
          </div>
        </div>
      </section>

      <footer className="relative border-t border-white/5 py-8 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 SOCIALPULSE — Social Media Profile Analytics & Performance Reporting System</p>
          <p>Data via official APIs only • Unavailable metrics are never fabricated</p>
        </div>
      </footer>
    </div>
  );
}