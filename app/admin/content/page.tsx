"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Field = { key: string; label: string; hint?: string };
type Group = { id: string; title: string; description: string; fields: Field[] };

const groups: Group[] = [
  { id: "home", title: "Home", description: "Homepage headings, descriptions, calls to action and section copy.", fields: [
    { key: "home.hero.badge", label: "Hero badge" }, { key: "home.hero.heading", label: "Hero heading" }, { key: "home.hero.description", label: "Hero description" }, { key: "home.hero.primaryButton", label: "Primary button" }, { key: "home.hero.secondaryButton", label: "Secondary button" },
    { key: "home.about.title", label: "About title" }, { key: "home.about.text", label: "About text" }, { key: "home.skills.title", label: "Skills title" }, { key: "home.skills.text", label: "Skills text" }, { key: "home.projects.title", label: "Projects title" }, { key: "home.projects.text", label: "Projects text" }, { key: "home.education.title", label: "Education title" }, { key: "home.education.text", label: "Education text" }, { key: "home.socials.title", label: "Social title" }, { key: "home.socials.text", label: "Social text" }, { key: "home.contact.title", label: "Contact title" }, { key: "home.contact.text", label: "Contact text" }, { key: "home.cta.text", label: "CTA text" },
  ]},
  { id: "about", title: "About", description: "About page introduction and story sections.", fields: [
    { key: "about.heading", label: "Page heading" }, { key: "about.intro", label: "Intro" }, { key: "about.birthday", label: "Birthday section" }, { key: "about.journey", label: "Journey" }, { key: "about.programming", label: "Programming" }, { key: "about.interests", label: "Interests" }, { key: "about.achievement", label: "Achievement" }, { key: "about.beyondTech", label: "Beyond tech" }, { key: "about.whatsNext", label: "What's next" }, { key: "about.mindset", label: "Mindset" },
  ]},
  { id: "global", title: "Global", description: "Reusable labels used around the website.", fields: [
    { key: "global.siteName", label: "Site name" }, { key: "global.tagline", label: "Site tagline" }, { key: "global.nav.home", label: "Home navigation label" }, { key: "global.nav.about", label: "About navigation label" }, { key: "global.nav.projects", label: "Projects navigation label" }, { key: "global.nav.contact", label: "Contact navigation label" }, { key: "global.footer", label: "Footer text" },
  ]},
  { id: "special", title: "Special pages", description: "Not-found, game and maintenance-page copy.", fields: [
    { key: "notFound.title", label: "404 title" }, { key: "notFound.description", label: "404 description" }, { key: "notFound.button", label: "404 button" }, { key: "notFound.gameTitle", label: "Game title" }, { key: "notFound.gameInstructions", label: "Game instructions" }, { key: "maintenance.title", label: "Maintenance title" }, { key: "maintenance.description", label: "Maintenance description" },
  ]},
];

function getValue(source: Record<string, unknown>, path: string): string {
  return path.split(".").reduce<unknown>((value, key) => value && typeof value === "object" ? (value as Record<string, unknown>)[key] : undefined, source) as string || "";
}
function setValue(source: Record<string, unknown>, path: string, value: string) {
  const keys = path.split(".");
  const next = structuredClone(source);
  let cursor = next;
  keys.slice(0, -1).forEach((key) => { if (!cursor[key] || typeof cursor[key] !== "object") cursor[key] = {}; cursor = cursor[key] as Record<string, unknown>; });
  cursor[keys[keys.length - 1]] = value;
  return next;
}

export default function ContentAdminPage() {
  const supabase = createClient();
  const [content, setContent] = useState<Record<string, unknown>>({});
  const [active, setActive] = useState("home");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const current = useMemo(() => groups.find((group) => group.id === active)!, [active]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data, error } = await supabase.from("site_settings").select("content").limit(1).maybeSingle();
      if (!alive) return;
      if (error) setStatus(`Could not load content: ${error.message}`);
      else setContent((data?.content as Record<string, unknown>) || {});
      setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  async function save() {
    setSaving(true); setStatus("");
    const { data: row, error: readError } = await supabase.from("site_settings").select("id").limit(1).maybeSingle();
    if (readError || !row?.id) { setStatus(readError?.message || "No site settings row exists. Run the supplied migration and create the initial settings row."); setSaving(false); return; }
    const { error } = await supabase.from("site_settings").update({ content, updated_at: new Date().toISOString() }).eq("id", row.id);
    setStatus(error ? `Save failed: ${error.message}` : "Content saved. Public pages will use the updated values where connected.");
    setSaving(false);
  }

  return <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]"><div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
    <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[var(--border)] pb-7"><div><Link href="/admin" className="text-sm text-[var(--muted)] hover:text-[var(--accent)]">← Admin dashboard</Link><p className="mt-5 text-xs uppercase tracking-[.2em] text-[var(--accent)]">Admin / CMS</p><h1 className="mt-2 text-4xl font-semibold">Content</h1><p className="mt-3 max-w-xl text-sm text-[var(--muted)]">Edit website copy in one place. Select a group, then save your changes.</p></div><button onClick={save} disabled={saving || loading} className="bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)] disabled:opacity-50">{saving ? "Saving…" : "Save changes"}</button></div>
    {status && <p role="status" className="mt-5 border border-[var(--border)] p-4 text-sm">{status}</p>}
    <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]"><nav aria-label="Content groups" className="flex gap-2 overflow-x-auto lg:flex-col">{groups.map((group) => <button key={group.id} onClick={() => { setActive(group.id); setStatus(""); }} className={`shrink-0 border px-4 py-3 text-left text-sm ${active === group.id ? "border-[var(--accent)] bg-[var(--surface)]" : "border-[var(--border)]"}`}>{group.title}</button>)}</nav>
    <section className="border border-[var(--border)]"><header className="border-b border-[var(--border)] p-6"><h2 className="text-2xl font-semibold">{current.title}</h2><p className="mt-2 text-sm text-[var(--muted)]">{current.description}</p></header>{loading ? <p className="p-6 text-sm text-[var(--muted)]">Loading content…</p> : <div className="grid gap-6 p-6 md:grid-cols-2">{current.fields.map((field) => <label key={field.key} className="block"><span className="text-sm font-medium">{field.label}</span><textarea rows={getValue(content, field.key).length > 110 ? 5 : 2} value={getValue(content, field.key)} onChange={(event) => setContent((previous) => setValue(previous, field.key, event.target.value))} placeholder={`Enter ${field.label.toLowerCase()}…`} className="mt-2 w-full resize-y border border-[var(--border)] bg-transparent px-3 py-3 text-sm leading-6 outline-none focus:border-[var(--accent)]" /></label>)}</div>}</section></div>
    <p className="mt-6 text-xs leading-6 text-[var(--muted)]">The editor stores all fields in the <code>site_settings.content</code> JSONB column. A migration is included in <code>supabase/migrations</code>. Public page wiring is staged and should be completed/verified against the live database before production.</p>
  </div></main>;
}
