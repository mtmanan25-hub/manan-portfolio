"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type SectionConfig = {
  enabled: boolean;
  order: number;
};

type Sections = Record<string, SectionConfig>;

const homeDefaults: Sections = {
  hero: { enabled: true, order: 1 },
  about: { enabled: true, order: 2 },
  skills: { enabled: true, order: 3 },
  projects: { enabled: true, order: 4 },
  education: { enabled: true, order: 5 },
  socials: { enabled: true, order: 6 },
  contact: { enabled: true, order: 7 },
};

const aboutDefaults: Sections = {
  intro: { enabled: true, order: 1 },
  journey: { enabled: true, order: 2 },
  programming: { enabled: true, order: 3 },
  interests: { enabled: true, order: 4 },
  achievement: { enabled: true, order: 5 },
  "beyond-tech": { enabled: true, order: 6 },
  "whats-next": { enabled: true, order: 7 },
  mindset: { enabled: true, order: 8 },
  birthday: { enabled: true, order: 9 },
};

const homeLabels: Record<string, string> = {
  hero: "Hero",
  about: "About",
  skills: "Skills",
  projects: "Projects",
  education: "Education & Achievements",
  socials: "Social Links",
  contact: "Contact",
};

const aboutLabels: Record<string, string> = {
  intro: "Introduction",
  birthday: "Birthday Countdown",
  journey: "My Journey",
  programming: "Programming",
  interests: "Interests",
  achievement: "Achievement",
  "beyond-tech": "Beyond Technology",
  "whats-next": "What's Next",
  mindset: "Mindset",
};

export default function SettingsPage() {
  const supabase = createClient();

  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    "We are making some improvements. Please check back soon."
  );

  const [homeSections, setHomeSections] =
    useState<Sections>(homeDefaults);

  const [aboutSections, setAboutSections] =
    useState<Sections>(aboutDefaults);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    async function loadSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error(error);
        setStatus("Failed to load settings.");
        setLoading(false);
        return;
      }

      if (data) {
        setMaintenanceMode(data.maintenance_mode ?? false);

        setMaintenanceMessage(
          data.maintenance_message ||
            "We are making some improvements. Please check back soon."
        );

        const storedHome = { ...(data.home_sections || {}) } as Record<string, SectionConfig>;
        if (storedHome.social_links && !storedHome.socials) storedHome.socials = storedHome.social_links;
        delete storedHome.social_links;
        setHomeSections({ ...homeDefaults, ...storedHome });

        const storedAbout = { ...(data.about_sections || {}) } as Record<string, SectionConfig>;
        if (storedAbout.hero && !storedAbout.intro) storedAbout.intro = storedAbout.hero;
        if (storedAbout.beyond_technology && !storedAbout["beyond-tech"]) storedAbout["beyond-tech"] = storedAbout.beyond_technology;
        if (storedAbout.whats_next && !storedAbout["whats-next"]) storedAbout["whats-next"] = storedAbout.whats_next;
        delete storedAbout.hero;
        delete storedAbout.beyond_technology;
        delete storedAbout.whats_next;
        setAboutSections({ ...aboutDefaults, ...storedAbout });
      }

      setLoading(false);
    }

    loadSettings();
  }, []);

  function toggleSection(
    type: "home" | "about",
    key: string
  ) {
    if (type === "home") {
      setHomeSections((current) => ({
        ...current,
        [key]: {
          ...current[key],
          enabled: !current[key].enabled,
        },
      }));
    } else {
      setAboutSections((current) => ({
        ...current,
        [key]: {
          ...current[key],
          enabled: !current[key].enabled,
        },
      }));
    }
  }

  function moveSection(type: "home" | "about", key: string, direction: -1 | 1) {
    const current = type === "home" ? homeSections : aboutSections;
    const ordered = Object.entries(current).sort((a, b) => a[1].order - b[1].order);
    const index = ordered.findIndex(([id]) => id === key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ordered.length) return;
    const reordered = [...ordered];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    const next = Object.fromEntries(reordered.map(([id, section], i) => [id, { ...section, order: i + 1 }])) as Sections;
    if (type === "home") setHomeSections(next); else setAboutSections(next);
  }

  async function saveSettings() {
    setSaving(true);
    setStatus("");

    const { error } = await supabase
      .from("site_settings")
      .update({
        maintenance_mode: maintenanceMode,
        maintenance_message: maintenanceMessage.trim(),
        home_sections: homeSections,
        about_sections: aboutSections,
        updated_at: new Date().toISOString(),
      })
      .not("id", "is", null);

    if (error) {
      console.error(error);
      setStatus("Failed to save settings.");
    } else {
      setStatus("Settings saved successfully.");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
        <div className="mx-auto max-w-5xl px-6 py-12 lg:px-10">
          <p className="text-sm text-[var(--muted)]">
            Loading settings...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="mx-auto max-w-5xl px-6 py-10 lg:px-10">

        {/* HEADER */}
        <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
              Admin
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em]">
              Site settings
            </h1>

            <p className="mt-3 max-w-xl text-[var(--muted)]">
              Control which sections appear on your public website.
            </p>
          </div>

          <button
            type="button"
            onClick={saveSettings}
            disabled={saving}
            className="border border-[var(--foreground)] bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>

        {/* STATUS */}
        {status && (
          <div className="mt-6 border border-[var(--border)] px-5 py-4 text-sm">
            {status}
          </div>
        )}

        {/* MAINTENANCE */}
        <section className="mt-10 border border-[var(--border)]">
          <div className="border-b border-[var(--border)] p-6">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
              Maintenance
            </p>

            <h2 className="mt-3 text-2xl font-semibold">
              Maintenance mode
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Temporarily hide the public website while keeping the
              admin panel accessible.
            </p>
          </div>

          <div className="space-y-6 p-6">
            <button
              type="button"
              onClick={() =>
                setMaintenanceMode((current) => !current)
              }
              className="flex w-full items-center justify-between border border-[var(--border)] p-5 text-left transition-colors hover:bg-[var(--surface)]"
            >
              <div>
                <p className="font-medium">
                  Maintenance mode
                </p>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {maintenanceMode
                    ? "The public website will be unavailable."
                    : "The public website is live."}
                </p>
              </div>

              <span
                className={`border px-3 py-1 text-xs font-medium uppercase tracking-[0.15em] ${
                  maintenanceMode
                    ? "border-[var(--accent)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--muted)]"
                }`}
              >
                {maintenanceMode ? "ON" : "OFF"}
              </span>
            </button>

            <div>
              <label className="text-sm font-medium">
                Maintenance message
              </label>

              <textarea
                value={maintenanceMessage}
                onChange={(e) =>
                  setMaintenanceMessage(e.target.value)
                }
                rows={4}
                className="mt-3 w-full resize-none border border-[var(--border)] bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>
          </div>
        </section>

        {/* HOME */}
        <section className="mt-10 border border-[var(--border)]">
          <div className="border-b border-[var(--border)] p-6">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
              Home page
            </p>

            <h2 className="mt-3 text-2xl font-semibold">
              Home sections
            </h2>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Turn individual homepage sections on or off.
            </p>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {Object.entries(homeSections).map(
              ([key, section]) => (
                <div key={key} className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-[var(--surface)]">
                  <div>
                    <p className="font-medium">
                      {homeLabels[key] || key}
                    </p>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {section.enabled
                        ? "Visible on the website"
                        : "Hidden from the website"}
                    </p>
                  </div>

                  <span
                    className={`border px-3 py-1 text-xs font-medium uppercase tracking-[0.15em] ${
                      section.enabled
                        ? "border-[var(--accent)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--muted)]"
                    }`}
                  >
                    {section.enabled ? "ON" : "OFF"}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <button type="button" aria-label={`Move ${homeLabels[key] || key} up`} onClick={() => moveSection("home", key, -1)} className="border border-[var(--border)] px-2 py-1 text-sm" disabled={section.order === 1}>↑</button>
                    <button type="button" aria-label={`Move ${homeLabels[key] || key} down`} onClick={() => moveSection("home", key, 1)} className="border border-[var(--border)] px-2 py-1 text-sm">↓</button>
                    <button type="button" onClick={() => toggleSection("home", key)} className="border border-[var(--border)] px-3 py-1 text-xs">{section.enabled ? "Hide" : "Show"}</button>
                  </div>
                </div>
              )
            )}
          </div>
        </section>

        {/* ABOUT */}
        <section className="mt-10 border border-[var(--border)]">
          <div className="border-b border-[var(--border)] p-6">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
              About page
            </p>

            <h2 className="mt-3 text-2xl font-semibold">
              About sections
            </h2>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Turn individual About page sections on or off.
            </p>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {Object.entries(aboutSections).map(
              ([key, section]) => (
                <div key={key} className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-[var(--surface)]">
                  <div>
                    <p className="font-medium">
                      {aboutLabels[key] || key}
                    </p>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {section.enabled
                        ? "Visible on the website"
                        : "Hidden from the website"}
                    </p>
                  </div>

                  <span
                    className={`border px-3 py-1 text-xs font-medium uppercase tracking-[0.15em] ${
                      section.enabled
                        ? "border-[var(--accent)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--muted)]"
                    }`}
                  >
                    {section.enabled ? "ON" : "OFF"}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <button type="button" aria-label={`Move ${aboutLabels[key] || key} up`} onClick={() => moveSection("about", key, -1)} className="border border-[var(--border)] px-2 py-1 text-sm">↑</button>
                    <button type="button" aria-label={`Move ${aboutLabels[key] || key} down`} onClick={() => moveSection("about", key, 1)} className="border border-[var(--border)] px-2 py-1 text-sm">↓</button>
                    <button type="button" onClick={() => toggleSection("about", key)} className="border border-[var(--border)] px-3 py-1 text-xs">{section.enabled ? "Hide" : "Show"}</button>
                  </div>
                </div>
              )
            )}
          </div>
        </section>

        {/* SAVE */}
        <div className="mt-10 flex justify-end">
          <button
            type="button"
            onClick={saveSettings}
            disabled={saving}
            className="border border-[var(--foreground)] bg-[var(--foreground)] px-7 py-3 text-sm font-medium text-[var(--background)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
    </main>
  );
}