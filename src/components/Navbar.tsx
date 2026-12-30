"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, LogOut, LayoutDashboard, Menu, X, Shield } from "lucide-react";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mt-4 glass-strong rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between shadow-2xl">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              SOCIAL<span className="gradient-text">PULSE</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm">
            <Link href="/" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition">Home</Link>
            <Link href="/#features" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition">Features</Link>
            <Link href="/#about" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition">About</Link>
            <Link href="/analyzer" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition">Analyzer</Link>
            <Link href="/followers" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition">Live Followers</Link>
            {user && (
              <>
                <Link href="/dashboard" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition flex items-center gap-1.5">
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <Link href="/history" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition">History</Link>
                <Link href="/compare" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition">Compare</Link>
                {user.role === "admin" && (
                  <Link href="/admin" className="px-3 py-2 rounded-lg text-amber-300 hover:bg-amber-400/10 transition flex items-center gap-1.5">
                    <Shield className="w-4 h-4" /> Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <span className="text-sm text-slate-300 hidden lg:block">{user.name}</span>
                <button onClick={logout} className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-xl glass hover:bg-white/10 transition text-slate-200">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm px-4 py-2 rounded-xl text-slate-200 hover:bg-white/5 transition">Login</Link>
                <Link href="/register" className="gradient-btn text-sm px-4 py-2 rounded-xl text-white font-semibold">Get Started</Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2 text-slate-200" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden mt-2 glass-strong rounded-2xl p-4 flex flex-col gap-1 text-sm">
            <Link href="/" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">Home</Link>
            <Link href="/#features" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">Features</Link>
            <Link href="/#about" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">About</Link>
            <Link href="/analyzer" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">Analyzer</Link>
            {user ? (
              <>
                <Link href="/dashboard" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">Dashboard</Link>
                <Link href="/history" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">History</Link>
                <Link href="/compare" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">Compare</Link>
                {user.role === "admin" && <Link href="/admin" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-amber-300">Admin</Link>}
                <button onClick={logout} className="text-left px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-200">Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="gradient-btn text-center px-3 py-2.5 rounded-xl text-white font-semibold mt-1">Get Started</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
