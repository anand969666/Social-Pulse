"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Advice from "@/components/Advice";

type Data = { username: string; followers: number; posts: number; photo?: string };

function Odometer({ value }: { value: number }) {
  const chars = value.toLocaleString("en-IN").split("");
  return (
    <p aria-label={`${value} followers`}
      className="flex justify-center text-5xl font-extrabold leading-none tabular-nums text-white sm:text-7xl">
      {chars.map((c, i) =>
        /\d/.test(c) ? (
          <span key={chars.length - i} aria-hidden className="h-[1em] overflow-hidden">
            <span className="flex flex-col transition-transform duration-1000 ease-out motion-reduce:transition-none"
              style={{ transform: `translateY(-${c}em)` }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <span key={d} className="h-[1em]">{d}</span>)}
            </span>
          </span>
        ) : (
          <span key={chars.length - i} aria-hidden>{c}</span>
        )
      )}
    </p>
  );
}

export default function FollowersPage() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState({ name: "", n: 0 });
  const [data, setData] = useState<Data | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query.name) return;
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/followers?username=${encodeURIComponent(query.name)}`, { cache: "no-store" });
        const json = await res.json();
        if (!active) return;
        if (res.ok) {
          setData(json);
          setStart((s) => s ?? json.followers);
          setError("");
        } else setError(json.error);
      } catch {
        if (active) setError("Could not connect to the server.");
      }
    };
    load();
    const id = setInterval(load, 20000);
    return () => { active = false; clearInterval(id); };
  }, [query]);

  const change = data && start !== null ? data.followers - start : 0;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-xl px-4 pt-32 pb-16 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Live Followers</h1>
        <p className="mt-2 text-slate-400">Enter username.</p>

        <form
          className="mt-8 flex gap-2 rounded-full border border-white/10 bg-white/5 p-2 focus-within:border-violet-500"
          onSubmit={(e) => {
            e.preventDefault();
            setData(null);
            setStart(null);
            setError("");
            setQuery({ name: input.trim().replace(/^@/, ""), n: query.n + 1 });
          }}
        >
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Instagram username"
            aria-label="Instagram username" className="min-w-0 flex-1 bg-transparent px-4 text-white outline-none" />
          <button className="rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 font-semibold text-white transition hover:brightness-110">
            Check
          </button>
        </form>

        {error && <p className="mt-6 text-amber-400">{error}</p>}
        {query.name && !data && !error && <p className="mt-10 animate-pulse text-slate-400">Loading...</p>}

        {data && (
          <section className="mt-10 rounded-[2rem] bg-gradient-to-br from-violet-500 via-fuchsia-500/40 to-blue-500 p-px shadow-2xl shadow-violet-600/30">
            <div className="rounded-[calc(2rem-1px)] bg-[#0b1026] px-6 py-10">
              {data.photo ? (
                <img src={data.photo} alt={data.username} referrerPolicy="no-referrer"
                  className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-violet-500" />
              ) : (
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-violet-600 text-3xl font-bold uppercase text-white">
                  {data.username[0]}
                </div>
              )}
              <p className="mt-4 text-lg font-semibold text-white">@{data.username}</p>
              <p className="mb-8 mt-1 flex items-center justify-center gap-2 text-sm text-emerald-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> Live
              </p>
              <Odometer value={data.followers} />
              <p className="mt-3 text-slate-400">followers</p>
              <div className="mt-8 flex justify-between border-t border-white/10 pt-5 text-sm text-slate-400">
                <span>{data.posts.toLocaleString("en-IN")} posts</span>
                <span>{change > 0 ? "+" : ""}{change.toLocaleString("en-IN")} since you opened</span>
              </div>
            </div>
          </section>
        )}
      {data && <Advice key={data.username} username={data.username} />}
      </main>
    </>
  );
}