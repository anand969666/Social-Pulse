"use client";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: "#94a3b8", font: { size: 11 } } },
    tooltip: {
      backgroundColor: "#0f172a",
      borderColor: "rgba(255,255,255,0.1)",
      borderWidth: 1,
      titleColor: "#fff",
      bodyColor: "#cbd5e1",
    },
  },
  scales: {
    x: { ticks: { color: "#64748b", font: { size: 11 } }, grid: { color: "rgba(255,255,255,0.04)" } },
    y: { ticks: { color: "#64748b", font: { size: 11 } }, grid: { color: "rgba(255,255,255,0.04)" }, beginAtZero: true },
  },
};

export function GrowthChart({ data }: { data: { label: string; followers: number }[] }) {
  if (!data || data.length === 0) return <EmptyChart label="Follower growth history not available from this data source." />;
  const ctx = document.createElement("canvas").getContext("2d");
  let gradient: any = "#818cf8";
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 260);
    g.addColorStop(0, "rgba(139,92,246,0.35)");
    g.addColorStop(1, "rgba(59,130,246,0)");
    gradient = g;
  }
  return (
    <div className="h-64">
      <Line
        data={{
          labels: data.map((d) => d.label),
          datasets: [
            {
              label: "Followers",
              data: data.map((d) => d.followers),
              borderColor: "#8b5cf6",
              backgroundColor: gradient,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: "#8b5cf6",
              pointRadius: 3,
            },
          ],
        }}
        options={baseOptions as any}
      />
    </div>
  );
}

export function EngagementChart({ posts }: { posts: { title: string; engagementRate: number }[] }) {
  if (!posts || posts.length === 0) return <EmptyChart label="No post data available." />;
  const sorted = [...posts].sort((a, b) => b.engagementRate - a.engagementRate).slice(0, 8);
  return (
    <div className="h-64">
      <Bar
        data={{
          labels: sorted.map((p) => (p.title.length > 22 ? p.title.slice(0, 22) + "…" : p.title)),
          datasets: [
            {
              label: "Engagement Rate %",
              data: sorted.map((p) => p.engagementRate),
              backgroundColor: sorted.map((_, i) => `rgba(${139 + i * 8},${92 + i * 6},246,${0.9 - i * 0.06})`),
              borderRadius: 6,
            },
          ],
        }}
        options={{ ...baseOptions, indexAxis: "y" } as any}
      />
    </div>
  );
}

export function LikesVsCommentsChart({ posts }: { posts: { title: string; likes: number; comments: number }[] }) {
  if (!posts || posts.length === 0) return <EmptyChart label="No post data available." />;
  const sorted = [...posts].sort((a, b) => b.likes - a.likes).slice(0, 8);
  return (
    <div className="h-64">
      <Bar
        data={{
          labels: sorted.map((p) => (p.title.length > 18 ? p.title.slice(0, 18) + "…" : p.title)),
          datasets: [
            { label: "Likes", data: sorted.map((p) => p.likes), backgroundColor: "rgba(139,92,246,0.85)", borderRadius: 4 },
            { label: "Comments", data: sorted.map((p) => p.comments), backgroundColor: "rgba(59,130,246,0.85)", borderRadius: 4 },
          ],
        }}
        options={baseOptions as any}
      />
    </div>
  );
}

export function PostPerformanceChart({ posts }: { posts: { title: string; views: number; likes: number }[] }) {
  if (!posts || posts.length === 0) return <EmptyChart label="No post data available." />;
  const sorted = [...posts].sort((a, b) => b.views - a.views).slice(0, 8);
  return (
    <div className="h-64">
      <Bar
        data={{
          labels: sorted.map((p) => (p.title.length > 18 ? p.title.slice(0, 18) + "…" : p.title)),
          datasets: [
            { label: "Views", data: sorted.map((p) => p.views), backgroundColor: "rgba(34,211,238,0.8)", borderRadius: 4 },
            { label: "Likes", data: sorted.map((p) => p.likes), backgroundColor: "rgba(167,139,250,0.8)", borderRadius: 4 },
          ],
        }}
        options={baseOptions as any}
      />
    </div>
  );
}

export function MonthlyChart({ data }: { data: { label: string; posts: number; likes: number; comments: number; views: number }[] }) {
  if (!data || data.length === 0) return <EmptyChart label="Monthly data not available from this source." />;
  return (
    <div className="h-64">
      <Line
        data={{
          labels: data.map((d) => d.label),
          datasets: [
            { label: "Likes", data: data.map((d) => d.likes), borderColor: "#8b5cf6", backgroundColor: "rgba(139,92,246,0.15)", fill: true, tension: 0.4 },
            { label: "Comments", data: data.map((d) => d.comments), borderColor: "#3b82f6", backgroundColor: "rgba(59,130,246,0.1)", fill: true, tension: 0.4 },
            { label: "Views", data: data.map((d) => d.views), borderColor: "#22d3ee", backgroundColor: "rgba(34,211,238,0.08)", fill: true, tension: 0.4 },
          ],
        }}
        options={baseOptions as any}
      />
    </div>
  );
}

export function PlatformComparisonChart({ data }: { data: { platform: string; followers: number }[] }) {
  if (!data || data.length === 0) return <EmptyChart label="No comparison data." />;
  const colors = ["#8b5cf6", "#3b82f6", "#22d3ee", "#f472b6", "#fbbf24", "#34d399"];
  return (
    <div className="h-64 flex items-center justify-center">
      <Doughnut
        data={{
          labels: data.map((d) => d.platform),
          datasets: [{ data: data.map((d) => d.followers), backgroundColor: colors, borderColor: "#050816", borderWidth: 3 }],
        }}
        options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: "#94a3b8" } } } } as any}
      />
    </div>
  );
}

export function EmptyChart({ label }: { label: string }) {
  return (
    <div className="h-64 flex flex-col items-center justify-center text-center px-6">
      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-3">
        <span className="text-slate-500 text-xl">∅</span>
      </div>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}
