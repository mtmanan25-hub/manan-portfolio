"use client";

import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useCallback, useEffect, useState } from "react";

export default function NotFound() {
  const [copy, setCopy] = useState({ title: "Page not found", description: "This page flew away. Take a quick flight while you find your way back.", button: "Back to homepage", gameTitle: "404 / Lost in flight", gameInstructions: "Click / Space to start" });
  const [birdY, setBirdY] = useState(45);
  const [pipeX, setPipeX] = useState(100);
  const [score, setScore] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  useEffect(() => {
    const supabase = createClient();
    supabase.from("site_settings").select("content").limit(1).maybeSingle().then(({ data }) => {
      const content = (data?.content || {}) as Record<string, unknown>;
      const notFound = (content.notFound || {}) as Record<string, unknown>;
      setCopy((current) => ({
        title: typeof notFound.title === "string" && notFound.title.trim() ? notFound.title : current.title,
        description: typeof notFound.description === "string" && notFound.description.trim() ? notFound.description : current.description,
        button: typeof notFound.button === "string" && notFound.button.trim() ? notFound.button : current.button,
        gameTitle: typeof notFound.gameTitle === "string" && notFound.gameTitle.trim() ? notFound.gameTitle : current.gameTitle,
        gameInstructions: typeof notFound.gameInstructions === "string" && notFound.gameInstructions.trim() ? notFound.gameInstructions : current.gameInstructions,
      }));
    });
  }, []);
  const flap = useCallback(() => { if (!playing) { setPlaying(true); setGameOver(false); setScore(0); setBirdY(45); setPipeX(100); } else if (gameOver) { setPlaying(false); setGameOver(false); } else setBirdY((y) => Math.max(5, y - 12)); }, [playing, gameOver]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.code === "Space" || event.code === "ArrowUp") { event.preventDefault(); flap(); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [flap]);
  useEffect(() => {
    if (!playing || gameOver) return;
    const timer = window.setInterval(() => {
      const nextY = Math.min(92, birdY + 3);
      const nextX = pipeX <= -10 ? 100 : pipeX - 4;
      if (pipeX <= -10) setScore((value) => value + 1);
      if (nextY > 86 || (pipeX < 28 && pipeX > 8 && (nextY < 32 || nextY > 58))) setGameOver(true);
      setBirdY(nextY);
      setPipeX(nextX);
    }, 120);
    return () => window.clearInterval(timer);
  }, [playing, gameOver, pipeX, birdY]);
  return <main className="flex min-h-screen items-center justify-center px-6 py-16"><div className="w-full max-w-xl text-center">
    <p className="font-mono text-sm uppercase tracking-[.25em] text-[var(--accent)]">{copy.gameTitle}</p><h1 className="mt-5 text-6xl font-semibold tracking-tight sm:text-8xl">{copy.title}</h1><p className="mx-auto mt-5 max-w-md leading-7 text-[var(--muted)]">{copy.description}</p>
    <div className="relative mt-10 h-64 overflow-hidden border border-[var(--border)] bg-[var(--surface)]" aria-label="Flappy Bird mini game"><div className="absolute inset-x-0 bottom-0 h-3 bg-[var(--accent)]/40"/><div className="absolute left-0 top-4 w-full text-center font-mono text-xs text-[var(--muted)]">SCORE {score}</div><div className="absolute left-[25%] text-2xl transition-all" style={{ top: `${birdY}%` }} aria-label="Bird">🐤</div><div className="absolute bottom-0 top-0 w-8 bg-[var(--accent)]/60" style={{ left: `${pipeX}%`, height: "34%" }}/><div className="absolute bottom-0 w-8 bg-[var(--accent)]/60" style={{ left: `${pipeX}%`, height: "42%" }}/><button onClick={flap} className="absolute inset-0 z-10 cursor-pointer" aria-label="Flap or start game"/><p className="pointer-events-none absolute inset-x-0 bottom-7 z-20 text-xs font-medium text-[var(--foreground)]">{gameOver ? "Game over — click to restart" : playing ? copy.gameInstructions : copy.gameInstructions}</p></div>
    <Link href="/" className="mt-8 inline-flex border border-[var(--foreground)] bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)]">{copy.button}</Link>
  </div></main>;
}
