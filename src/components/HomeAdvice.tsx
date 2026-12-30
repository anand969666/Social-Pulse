"use client";

import { useState } from "react";
import Advice from "@/components/Advice";

export default function HomeAdvice() {
  const [input, setInput] = useState("");
  const [username, setUsername] = useState("");

  return (
    <section className="mx-auto w-full max-w-xl px-4 py-16 text-center">
      <h2 className="text-3xl font-extrabold">Grow your Instagram</h2>
      <p className="mt-2 text-slate-400">Enter a username to get growth tips.</p>
      <form
        className="mt-6 flex gap-2 rounded-full border border-slate-500/30 p-2"
        onSubmit={(e) => {
          e.preventDefault();
          setUsername(input.trim().replace(/^@/, ""));
        }}
      >
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Instagram username"
          aria-label="Instagram username" className="min-w-0 flex-1 bg-transparent px-4 outline-none" />
        <button className="rounded-full bg-violet-600 px-6 py-3 font-semibold text-white">Continue</button>
      </form>
      {username && <Advice key={username} username={username} />}
    </section>
  );
}