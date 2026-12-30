"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { formatNumber, timeAgo } from "@/lib/utils";
import { Shield, Users, BarChart3, FileText, Settings, Trash2, Loader2, Plus, Search } from "lucide-react";

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "users" | "history" | "settings">("overview");
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [userSearch, setUserSearch] = useState("");

  async function loadAll() {
    setLoading(true);
    const [me, u, s, set] = await Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/admin/users").then((r) => r.json()).catch(() => ({ users: [] })),
      fetch("/api/admin/stats").then((r) => r.json()).catch(() => ({ stats: null })),
      fetch("/api/admin/settings").then((r) => r.json()).catch(() => ({ settings: [] })),
    ]);
    setUser(me.user);
    setUsers(u.users || []);
    setStats(s.stats || null);
    setSettings(set.settings || []);
    setLoading(false);
  }

  useEffect(() => { loadAll(); }, []);

  async function updateUser(id: number, patch: any) {
    await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...patch }) });
    loadAll();
  }

  async function deleteUser(id: number) {
    if (!confirm("Delete this user and all their data?")) return;
    await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    loadAll();
  }

  async function addSetting() {
    if (!newKey.trim() || !newValue.trim()) return;
    await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: newKey.trim(), value: newValue.trim() }) });
    setNewKey("");
    setNewValue("");
    loadAll();
  }

  async function deleteSetting(id: number) {
    if (!confirm("Delete this setting?")) return;
    await fetch(`/api/admin/settings?id=${id}`, { method: "DELETE" });
    loadAll();
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-32 px-4">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-8 rounded shimmer w-64" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map((i) => <div key={i} className="h-28 rounded-3xl shimmer" />)}</div>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="pt-36 px-4 text-center">
          <div className="glass rounded-3xl p-12 max-w-md mx-auto">
            <Shield className="w-10 h-10 text-amber-400 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-white mb-2">Admin access required</h1>
            <p className="text-sm text-slate-400 mb-6">This area is restricted to administrators. Create an account, then set your role to <code className="text-violet-300">admin</code> in the database.</p>
            <Link href="/login" className="gradient-btn inline-block px-6 py-3 rounded-xl text-sm font-bold text-white">Login</Link>
          </div>
        </main>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()));

  return (
    <div className="min-h-screen relative">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] rounded-full bg-amber-600/8 blur-[140px]" />
      </div>
      <Navbar />
      <main className="relative pt-32 pb-20 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 animate-fade-up">
            <h1 className="text-3xl font-extrabold text-white flex items-center gap-3"><Shield className="w-7 h-7 text-amber-400" /> Admin Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Manage users, monitor platform usage, review analysis history and configure settings.</p>
          </div>

          <div className="flex gap-2 mb-6 overflow-x-auto pb-1 animate-fade-up">
            {[
              { id: "overview", label: "Overview", icon: BarChart3 },
              { id: "users", label: "Users", icon: Users },
              { id: "history", label: "Analysis History", icon: FileText },
              { id: "settings", label: "Settings", icon: Settings },
            ].map((t) => (
              <button key={t.id} onClick={() => setTab(t.id as any)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${tab === t.id ? "gradient-btn text-white" : "glass text-slate-300 hover:bg-white/10"}`}>
                <t.icon className="w-4 h-4" /> {t.label}
              </button>
            ))}
          </div>

          {tab === "overview" && stats && (
            <div className="space-y-4 animate-fade-up">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Registered Users", value: String(stats.totalUsers), icon: Users },
                  { label: "Total Analyses", value: String(stats.totalAnalyses), icon: BarChart3 },
                  { label: "Reports Generated", value: String(stats.totalReports), icon: FileText },
                  { label: "Live vs Demo", value: `${stats.liveAnalyses} / ${stats.demoAnalyses}`, icon: Shield },
                ].map((k) => (
                  <div key={k.label} className="glass rounded-3xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-slate-400">{k.label}</span>
                      <k.icon className="w-4 h-4 text-violet-400" />
                    </div>
                    <p className="text-3xl font-extrabold text-white">{k.value}</p>
                  </div>
                ))}
              </div>
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="glass rounded-3xl p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Platform Usage</h3>
                  {Object.keys(stats.platformUsage).length === 0 ? (
                    <p className="text-sm text-slate-500">No analyses yet.</p>
                  ) : (
                    <ul className="space-y-3">
                      {Object.entries(stats.platformUsage).map(([p, count]: any) => (
                        <li key={p}>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="capitalize text-slate-300">{p}</span>
                            <span className="font-bold text-white">{count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500" style={{ width: `${(count / stats.totalAnalyses) * 100}%` }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="glass rounded-3xl p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Recent Analyses</h3>
                  {stats.recent.length === 0 ? (
                    <p className="text-sm text-slate-500">No analyses yet.</p>
                  ) : (
                    <ul className="space-y-3">
                      {stats.recent.slice(0, 6).map((h: any) => (
                        <li key={h.id} className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-200 truncate">{h.summary?.displayName || h.profileUrl}</p>
                            <p className="text-[11px] text-slate-500 capitalize">{h.platform} • {timeAgo(h.createdAt)}</p>
                          </div>
                          <span className={`text-[10px] px-2 py-1 rounded-full font-bold shrink-0 ${h.isDemo ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>{h.isDemo ? "DEMO" : "LIVE"}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === "users" && (
            <div className="glass rounded-3xl overflow-hidden animate-fade-up">
              <div className="p-5 border-b border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-white">Registered Users ({users.length})</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search users…" className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50" />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[680px]">
                  <thead>
                    <tr className="border-b border-white/8 text-left">
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">User</th>
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">Role</th>
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">Status</th>
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">Joined</th>
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-white">{u.name} {u.id === user.id && <span className="text-[10px] text-violet-400">(you)</span>}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-[11px] px-2 py-1 rounded-full font-bold ${u.role === "admin" ? "bg-amber-500/15 text-amber-300" : "bg-white/5 text-slate-300"}`}>{u.role}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-[11px] px-2 py-1 rounded-full font-bold ${u.isActive ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>{u.isActive ? "Active" : "Disabled"}</span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400">{timeAgo(u.createdAt)}</td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1.5">
                            <button onClick={() => updateUser(u.id, { role: u.role === "admin" ? "user" : "admin" })} className="text-[11px] px-2.5 py-1.5 rounded-lg glass text-slate-200 hover:bg-white/10 transition">
                              {u.role === "admin" ? "Make User" : "Make Admin"}
                            </button>
                            <button onClick={() => updateUser(u.id, { isActive: !u.isActive })} className="text-[11px] px-2.5 py-1.5 rounded-lg glass text-slate-200 hover:bg-white/10 transition">
                              {u.isActive ? "Disable" : "Enable"}
                            </button>
                            <button onClick={() => deleteUser(u.id)} className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition" aria-label="Delete user">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "history" && stats && (
            <div className="glass rounded-3xl overflow-hidden animate-fade-up">
              <div className="p-5 border-b border-white/8">
                <h3 className="text-sm font-bold text-white">All Analysis History ({stats.totalAnalyses})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[680px]">
                  <thead>
                    <tr className="border-b border-white/8 text-left">
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">Profile</th>
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">Platform</th>
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">Followers</th>
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">Type</th>
                      <th className="px-5 py-4 text-xs text-slate-400 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {stats.recent.map((h: any) => (
                      <tr key={h.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-white">{h.summary?.displayName || "—"}</p>
                          <p className="text-xs text-slate-500 truncate max-w-[220px]">{h.profileUrl}</p>
                        </td>
                        <td className="px-5 py-4 capitalize text-slate-300">{h.platform}</td>
                        <td className="px-5 py-4 font-bold text-white">{formatNumber(h.summary?.followers)}</td>
                        <td className="px-5 py-4">{h.isDemo ? <span className="text-[11px] px-2 py-1 rounded-full bg-amber-500/15 text-amber-300 font-bold">DEMO</span> : <span className="text-[11px] px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">LIVE</span>}</td>
                        <td className="px-5 py-4 text-xs text-slate-400">{timeAgo(h.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="space-y-4 animate-fade-up">
              <div className="glass rounded-3xl p-6">
                <h3 className="text-sm font-bold text-white mb-4">Add Setting</h3>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="Key (e.g. maintenance_mode)" className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50" />
                  <input value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="Value" className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50" />
                  <button onClick={addSetting} className="gradient-btn rounded-xl px-5 py-3 text-sm font-bold text-white flex items-center gap-2 justify-center"><Plus className="w-4 h-4" /> Add</button>
                </div>
              </div>
              <div className="glass rounded-3xl overflow-hidden">
                <div className="p-5 border-b border-white/8"><h3 className="text-sm font-bold text-white">Application Settings ({settings.length})</h3></div>
                {settings.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500">No settings configured yet.</p>
                ) : (
                  <ul className="divide-y divide-white/5">
                    {settings.map((s: any) => (
                      <li key={s.id} className="px-5 py-4 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">{s.key}</p>
                          <p className="text-xs text-slate-500 truncate">{s.value}</p>
                        </div>
                        <button onClick={() => deleteSetting(s.id)} className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0" aria-label="Delete setting">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
