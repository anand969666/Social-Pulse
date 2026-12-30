"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { GrowthChart, EngagementChart, LikesVsCommentsChart, PostPerformanceChart, MonthlyChart, PlatformComparisonChart } from "@/components/Charts";
import { formatNumber, formatPercent, timeAgo } from "@/lib/utils";
import {
  Users, FileText, Heart, MessageCircle, Eye, TrendingUp, Search, Loader2, AlertTriangle,
  Download, Printer, FileSpreadsheet, BadgeCheck, Lock, ExternalLink, Trophy, Crown, BarChart3
} from "lucide-react";

function AnalyzerInner() {
  const searchParams = useSearchParams();
  const [url, setUrl] = useState(searchParams.get("url") || "");
  const [platform, setPlatform] = useState(searchParams.get("platform") || "youtube");
  const [mode, setMode] = useState<"live" | "demo">((searchParams.get("mode") as any) || "demo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);
  const [analysisId, setAnalysisId] = useState<number | null>(null);
  const [compareResult, setCompareResult] = useState<any>(null);
  const [compareUrl, setCompareUrl] = useState("");
  const [compareLoading, setCompareLoading] = useState(false);
  const [toast, setToast] = useState("");

  async function runAnalysis(targetUrl?: string, targetPlatform?: string, targetMode?: string) {
    const u = (targetUrl ?? url).trim();
    if (!u) {
      setError("Please enter a profile URL or username.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: u, platform: targetPlatform ?? platform, mode: targetMode ?? mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Analysis failed.");
        return;
      }
      setResult(data.result);
      setAnalysisId(data.analysisId);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const u = searchParams.get("url");
    if (u) {
      runAnalysis(u, searchParams.get("platform") || undefined, searchParams.get("mode") || undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runCompare() {
    if (!compareUrl.trim()) return;
    setCompareLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: compareUrl.trim(), platform, mode }),
      });
      const data = await res.json();
      if (res.ok) setCompareResult(data.result);
    } finally {
      setCompareLoading(false);
    }
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  function exportCSV() {
    if (!result) return;
    const rows = [
      ["Metric", "Value"],
      ["Platform", result.profile.platform],
      ["Username", result.profile.username],
      ["Display Name", result.profile.displayName],
      ["Profile URL", result.profile.profileUrl],
      ["Followers", result.stats.followers ?? "Data Unavailable"],
      ["Total Posts", result.stats.totalPosts ?? "Data Unavailable"],
      ["Avg Likes", result.stats.avgLikes ?? "Data Unavailable"],
      ["Avg Comments", result.stats.avgComments ?? "Data Unavailable"],
      ["Avg Views", result.stats.avgViews ?? "Data Unavailable"],
      ["Engagement Rate", result.stats.engagementRate ?? "Data Unavailable"],
      ["Data Source", result.dataSource],
      ["Is Demo", result.isDemo ? "Yes (sample data)" : "No (live data)"],
      [],
      ["Post Title", "Likes", "Comments", "Views", "Engagement %", "URL"],
      ...result.posts.map((p: any) => [p.title, p.likes, p.comments, p.views, p.engagementRate, p.url]),
    ];
    const csv = rows.map((r: any[]) => r.map((c: any) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `socialpulse-${result.profile.platform}-${result.profile.username}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    // Save report record
    fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: `CSV Report — @${result.profile.username}`, format: "csv", analysisId, data: { exportedAt: new Date().toISOString() } }),
    }).catch(() => {});
    showToast("CSV exported successfully.");
  }

  async function exportPDF() {
    if (!result) return;
    try {
      const { default: jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF();
      doc.setFillColor(10, 15, 36);
      doc.rect(0, 0, 210, 32, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("SOCIALPULSE", 14, 14);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(167, 139, 250);
      doc.text("Social Media Profile Analytics & Performance Report", 14, 21);
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(8);
      doc.text(`Generated: ${new Date().toLocaleString()}  •  Source: ${result.dataSource}`, 14, 27);

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text(`@${result.profile.username} — ${result.profile.displayName}`, 14, 42);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(`Platform: ${result.profile.platform}  •  URL: ${result.profile.profileUrl}`, 14, 48);
      if (result.isDemo) {
        doc.setTextColor(220, 38, 38);
        doc.setFont("helvetica", "bold");
        doc.text("NOTE: This report contains DEMO (sample) data — not real profile data.", 14, 54);
        doc.setFont("helvetica", "normal");
      }

      const kpiData = [
        ["Followers / Subscribers", result.stats.followers !== null ? String(result.stats.followers) : "Data Unavailable"],
        ["Total Posts / Videos", result.stats.totalPosts !== null ? String(result.stats.totalPosts) : "Data Unavailable"],
        ["Average Likes", result.stats.avgLikes !== null ? result.stats.avgLikes.toFixed(1) : "Data Unavailable"],
        ["Average Comments", result.stats.avgComments !== null ? result.stats.avgComments.toFixed(1) : "Data Unavailable"],
        ["Average Views", result.stats.avgViews !== null ? result.stats.avgViews.toFixed(1) : "Data Unavailable"],
        ["Engagement Rate", result.stats.engagementRate !== null ? result.stats.engagementRate.toFixed(2) + "%" : "Data Unavailable"],
      ];
      autoTable(doc, {
        startY: 60,
        head: [["KPI", "Value"]],
        body: kpiData,
        theme: "grid",
        headStyles: { fillColor: [124, 58, 237], textColor: 255 },
        styles: { fontSize: 9 },
      });

      if (result.posts.length > 0) {
        autoTable(doc, {
          startY: (doc as any).lastAutoTable.finalY + 8,
          head: [["Top Post", "Likes", "Comments", "Views", "Eng. %"]],
          body: result.posts.slice(0, 10).map((p: any) => [p.title.slice(0, 55), String(p.likes), String(p.comments), String(p.views), p.engagementRate + "%"]),
          theme: "grid",
          headStyles: { fillColor: [37, 99, 235], textColor: 255 },
          styles: { fontSize: 8 },
        });
      }

      if (result.unavailableMetrics?.length > 0) {
        const y = (doc as any).lastAutoTable.finalY + 10;
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text("Unavailable metrics:", 14, y);
        result.unavailableMetrics.forEach((m: string, i: number) => {
          doc.text(`• ${m}`, 14, y + 5 + i * 5);
        });
      }

      doc.save(`socialpulse-${result.profile.platform}-${result.profile.username}-report.pdf`);
      fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: `PDF Report — @${result.profile.username}`, format: "pdf", analysisId, data: { exportedAt: new Date().toISOString() } }),
      }).catch(() => {});
      showToast("PDF report downloaded.");
    } catch (e) {
      console.error(e);
      showToast("PDF generation failed. Try CSV export instead.");
    }
  }

  const kpis = result
    ? [
        { label: "Total Followers / Subscribers", value: formatNumber(result.stats.followers), raw: result.stats.followers, icon: Users, color: "text-violet-400 bg-violet-500/10" },
        { label: "Total Posts / Videos", value: formatNumber(result.stats.totalPosts), raw: result.stats.totalPosts, icon: FileText, color: "text-blue-400 bg-blue-500/10" },
        { label: "Average Likes", value: formatNumber(result.stats.avgLikes), raw: result.stats.avgLikes, icon: Heart, color: "text-pink-400 bg-pink-500/10" },
        { label: "Average Comments", value: formatNumber(result.stats.avgComments), raw: result.stats.avgComments, icon: MessageCircle, color: "text-cyan-400 bg-cyan-500/10" },
        { label: "Engagement Rate", value: formatPercent(result.stats.engagementRate), raw: result.stats.engagementRate, icon: TrendingUp, color: "text-emerald-400 bg-emerald-500/10" },
        { label: "Average Views", value: formatNumber(result.stats.avgViews), raw: result.stats.avgViews, icon: Eye, color: "text-amber-400 bg-amber-500/10" },
      ]
    : [];

  const topPosts = result ? [...result.posts].sort((a: any, b: any) => b.likes - a.likes).slice(0, 5) : [];
  const mostViewed = result ? [...result.posts].sort((a: any, b: any) => b.views - a.views).slice(0, 5) : [];
  const ranking = result ? [...result.posts].sort((a: any, b: any) => b.engagementRate - a.engagementRate).slice(0, 5) : [];

  return (
    <div className="min-h-screen relative">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] rounded-full bg-violet-600/12 blur-[140px]" />
      </div>
      <Navbar />
      <main className="relative pt-32 pb-20 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 animate-fade-up">
            <h1 className="text-3xl font-extrabold text-white">Profile Analyzer</h1>
            <p className="text-slate-400 mt-1 text-sm">Enter a public profile URL — we fetch via official APIs only. Unavailable metrics are never fabricated.</p>
          </div>

          {/* Input panel */}
          <div className="glass-strong rounded-3xl p-6 mb-8 animate-fade-up">
            <form onSubmit={(e) => { e.preventDefault(); runAnalysis(); }} className="flex flex-col lg:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/@username or @username" className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50" />
              </div>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="bg-[#0d122b] border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50">
                <option value="youtube">YouTube</option>
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="twitter">X / Twitter</option>
                <option value="linkedin">LinkedIn</option>
                <option value="facebook">Facebook</option>
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setMode("live")} className={`px-4 py-3.5 rounded-2xl text-xs font-bold border transition ${mode === "live" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : "bg-white/5 text-slate-400 border-white/10"}`}>Live</button>
                <button type="button" onClick={() => setMode("demo")} className={`px-4 py-3.5 rounded-2xl text-xs font-bold border transition ${mode === "demo" ? "bg-violet-500/20 text-violet-300 border-violet-500/40" : "bg-white/5 text-slate-400 border-white/10"}`}>Demo</button>
              </div>
              <button disabled={loading} className="gradient-btn rounded-2xl px-7 py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart3 className="w-4 h-4" />}
                {loading ? "Analyzing…" : "Analyze"}
              </button>
            </form>
            {error && <p className="mt-3 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5">{error}</p>}
            {loading && (
              <div className="mt-6 space-y-3">
                <div className="h-4 rounded shimmer w-1/3" />
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                  {[1,2,3,4,5,6].map((i) => <div key={i} className="h-24 rounded-2xl shimmer" />)}
                </div>
                <div className="h-48 rounded-2xl shimmer" />
              </div>
            )}
          </div>

          {/* Empty state */}
          {!result && !loading && !error && (
            <div className="glass rounded-3xl p-12 text-center animate-fade-up">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-violet-600/30 to-blue-600/30 border border-violet-500/20 flex items-center justify-center mb-4">
                <BarChart3 className="w-7 h-7 text-violet-300" />
              </div>
              <h2 className="text-lg font-bold text-white mb-2">No analysis yet</h2>
              <p className="text-sm text-slate-400 max-w-md mx-auto">Enter a profile URL above and click Analyze. Try Demo Mode to preview the full dashboard, or Live Mode for real YouTube data.</p>
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="space-y-6 animate-fade-up">
              {/* Profile header */}
              <div className="glass-strong rounded-3xl p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-2xl font-extrabold text-white shrink-0 overflow-hidden">
                    {result.profile.avatarUrl ? <img src={result.profile.avatarUrl} alt="" className="w-full h-full object-cover" /> : result.profile.displayName?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-extrabold text-white">{result.profile.displayName}</h2>
                      {result.profile.isVerified && <BadgeCheck className="w-5 h-5 text-sky-400" />}
                      {result.profile.isPrivate && <Lock className="w-4 h-4 text-slate-400" />}
                      <span className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 capitalize">{result.profile.platform}</span>
                      {result.isDemo ? (
                        <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold">DEMO DATA</span>
                      ) : (
                        <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">LIVE DATA</span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5">@{result.profile.username}</p>
                    {result.profile.bio && <p className="text-sm text-slate-300 mt-2 line-clamp-2">{result.profile.bio}</p>}
                    <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-500">
                      <a href={result.profile.profileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-violet-400 hover:text-violet-300">
                        View profile <ExternalLink className="w-3 h-3" />
                      </a>
                      <span>Source: {result.dataSource}</span>
                      <span>Fetched: {timeAgo(result.fetchedAt)}</span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2 no-print">
                    <button onClick={exportPDF} className="gradient-btn rounded-xl px-4 py-2.5 text-xs font-bold text-white flex items-center gap-2 justify-center">
                      <Download className="w-4 h-4" /> PDF Report
                    </button>
                    <div className="flex gap-2">
                      <button onClick={exportCSV} className="flex-1 glass rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition flex items-center gap-1.5 justify-center">
                        <FileSpreadsheet className="w-4 h-4" /> CSV
                      </button>
                      <button onClick={() => window.print()} className="flex-1 glass rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition flex items-center gap-1.5 justify-center">
                        <Printer className="w-4 h-4" /> Print
                      </button>
                    </div>
                  </div>
                </div>

                {result.warnings?.length > 0 && (
                  <div className="mt-5 rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4">
                    {result.warnings.map((w: string, i: number) => (
                      <p key={i} className="text-xs text-amber-200 flex items-start gap-2"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> {w}</p>
                    ))}
                  </div>
                )}
                {result.unavailableMetrics?.length > 0 && (
                  <div className="mt-3 rounded-2xl bg-white/[0.03] border border-white/8 p-4">
                    <p className="text-xs font-semibold text-slate-300 mb-1.5">Data Unavailable (platform does not expose these publicly):</p>
                    <ul className="text-xs text-slate-500 space-y-1">
                      {result.unavailableMetrics.map((m: string) => <li key={m}>• {m}</li>)}
                    </ul>
                  </div>
                )}
              </div>

              {/* KPI cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {kpis.map((k: any) => (
                  <div key={k.label} className="glass rounded-3xl p-5 hover:bg-white/[0.06] transition">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-slate-400">{k.label}</span>
                      <div className={`w-9 h-9 rounded-xl ${k.color} flex items-center justify-center`}>
                        <k.icon className="w-4 h-4" />
                      </div>
                    </div>
                    <p className={`text-2xl sm:text-3xl font-extrabold ${k.raw === null ? "text-slate-500 text-lg" : "text-white"}`}>{k.value}</p>
                    {k.raw === null && <p className="text-[11px] text-slate-500 mt-1">Not exposed by {result.profile.platform} API</p>}
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="glass rounded-3xl p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Followers Growth</h3>
                  <GrowthChart data={result.growthSeries} />
                </div>
                <div className="glass rounded-3xl p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Engagement Rate by Post</h3>
                  <EngagementChart posts={result.posts} />
                </div>
                <div className="glass rounded-3xl p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Likes vs Comments</h3>
                  <LikesVsCommentsChart posts={result.posts} />
                </div>
                <div className="glass rounded-3xl p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Post Performance (Views vs Likes)</h3>
                  <PostPerformanceChart posts={result.posts} />
                </div>
                <div className="glass rounded-3xl p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Monthly Performance</h3>
                  <MonthlyChart data={result.monthlySeries} />
                </div>
                <div className="glass rounded-3xl p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Platform Comparison</h3>
                  <PlatformComparisonChart data={[{ platform: result.profile.platform, followers: result.stats.followers || 0 }]} />
                </div>
              </div>

              {/* Content analysis */}
              <div className="grid lg:grid-cols-3 gap-4">
                <div className="glass rounded-3xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-white">Top Performing Posts</h3>
                  </div>
                  {topPosts.length === 0 ? <p className="text-sm text-slate-500">No post data available.</p> : (
                    <ul className="space-y-3">
                      {topPosts.map((p: any, i: number) => (
                        <li key={p.id} className="flex gap-3">
                          <span className="text-xs font-extrabold text-violet-400 w-5 shrink-0 pt-0.5">#{i + 1}</span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-200 line-clamp-2">{p.title}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{formatNumber(p.likes)} likes • {formatNumber(p.comments)} comments</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="glass rounded-3xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Eye className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-sm font-bold text-white">Most Viewed Content</h3>
                  </div>
                  {mostViewed.length === 0 ? <p className="text-sm text-slate-500">No view data available.</p> : (
                    <ul className="space-y-3">
                      {mostViewed.map((p: any, i: number) => (
                        <li key={p.id} className="flex gap-3">
                          <span className="text-xs font-extrabold text-cyan-400 w-5 shrink-0 pt-0.5">#{i + 1}</span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-200 line-clamp-2">{p.title}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{formatNumber(p.views)} views • {formatNumber(p.likes)} likes</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="glass rounded-3xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Crown className="w-4 h-4 text-violet-400" />
                    <h3 className="text-sm font-bold text-white">Content Performance Ranking</h3>
                  </div>
                  {ranking.length === 0 ? <p className="text-sm text-slate-500">No ranking data available.</p> : (
                    <ul className="space-y-3">
                      {ranking.map((p: any, i: number) => (
                        <li key={p.id} className="flex gap-3 items-center">
                          <span className="text-xs font-extrabold text-violet-400 w-5 shrink-0">#{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-slate-200 line-clamp-1">{p.title}</p>
                            <div className="h-1.5 rounded-full bg-white/5 mt-1.5 overflow-hidden">
                              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500" style={{ width: `${Math.min(100, (p.engagementRate / (ranking[0]?.engagementRate || 1)) * 100)}%` }} />
                            </div>
                          </div>
                          <span className="text-xs font-bold text-emerald-400 shrink-0">{p.engagementRate}%</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4 pt-4 border-t border-white/8 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Average Engagement</span>
                    <span className="text-sm font-extrabold text-white">{formatPercent(result.stats.engagementRate)}</span>
                  </div>
                </div>
              </div>

              {/* Compare */}
              <div className="glass rounded-3xl p-6 no-print">
                <h3 className="text-sm font-bold text-white mb-1">Profile Comparison</h3>
                <p className="text-xs text-slate-500 mb-4">Add a second profile to compare KPIs side-by-side.</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input value={compareUrl} onChange={(e) => setCompareUrl(e.target.value)} placeholder="Second profile URL or username" className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50" />
                  <button onClick={runCompare} disabled={compareLoading} className="glass rounded-xl px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10 transition flex items-center justify-center gap-2 disabled:opacity-60">
                    {compareLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Compare
                  </button>
                </div>
                {compareResult && (
                  <div className="mt-5 grid sm:grid-cols-2 gap-4">
                    {[
                      { title: `@${result.profile.username}`, r: result },
                      { title: `@${compareResult.profile.username}`, r: compareResult },
                    ].map(({ title, r }) => (
                      <div key={title} className="rounded-2xl bg-white/[0.03] border border-white/8 p-4">
                        <p className="text-sm font-bold text-white mb-3">{title} <span className="text-xs text-slate-500 font-normal capitalize">({r.profile.platform})</span></p>
                        <dl className="space-y-2 text-xs">
                          {[
                            ["Followers", formatNumber(r.stats.followers)],
                            ["Posts", formatNumber(r.stats.totalPosts)],
                            ["Avg Likes", formatNumber(r.stats.avgLikes)],
                            ["Avg Comments", formatNumber(r.stats.avgComments)],
                            ["Avg Views", formatNumber(r.stats.avgViews)],
                            ["Engagement", formatPercent(r.stats.engagementRate)],
                          ].map(([k, v]) => (
                            <div key={k} className="flex justify-between"><dt className="text-slate-500">{k}</dt><dd className="font-semibold text-slate-200">{v}</dd></div>
                          ))}
                        </dl>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 glass-strong rounded-2xl px-5 py-3 text-sm text-white shadow-2xl animate-fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function AnalyzerPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 px-4 text-center text-slate-400">Loading…</div>}>
      <AnalyzerInner />
    </Suspense>
  );
}
