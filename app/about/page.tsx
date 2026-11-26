"use client";

import { useEffect, useMemo, useState } from "react";
import LiveStats from "@/components/live-stats";
import Link from "next/link";
import { motion } from "motion/react";
import { createClient } from "@/lib/supabase/client";

type SectionSetting = {
  enabled?: boolean;
  order?: number;
};

type SectionSettings = Record<string, SectionSetting>;

const defaultAboutSections: SectionSettings = {
  intro: {
    enabled: true,
    order: 1,
  },
  journey: {
    enabled: true,
    order: 2,
  },
  programming: {
    enabled: true,
    order: 3,
  },
  interests: {
    enabled: true,
    order: 4,
  },
  achievement: {
    enabled: true,
    order: 5,
  },
  "beyond-tech": {
    enabled: true,
    order: 6,
  },
  "whats-next": {
    enabled: true,
    order: 7,
  },
  mindset: {
    enabled: true,
    order: 8,
  },
  birthday: {
    enabled: true,
    order: 9,
  },
};

export default function AboutPage() {
  const supabase = createClient();

  const [content, setContent] = useState<Record<string, unknown>>({});

  const [sectionSettings, setSectionSettings] =
    useState<SectionSettings>(
      defaultAboutSections
    );

  useEffect(() => {
    async function loadSettings() {
      const { data } = await supabase
        .from("site_settings")
        .select("about_sections, content")
        .limit(1)
        .maybeSingle();

      if (data?.content) setContent(data.content as Record<string, unknown>);

      if (data?.about_sections) {
        const stored = { ...data.about_sections } as Record<string, SectionSetting>;
        if (stored.hero && !stored.intro) stored.intro = stored.hero;
        if (stored.beyond_technology && !stored["beyond-tech"]) stored["beyond-tech"] = stored.beyond_technology;
        if (stored.whats_next && !stored["whats-next"]) stored["whats-next"] = stored.whats_next;
        delete stored.hero;
        delete stored.beyond_technology;
        delete stored.whats_next;
        setSectionSettings({ ...defaultAboutSections, ...stored });
      }
    }

    loadSettings();
  }, []);

  function cmsText(path: string, fallback: string) {
    const value = path.split(".").reduce<unknown>((current, key) => current && typeof current === "object" ? (current as Record<string, unknown>)[key] : undefined, content);
    return typeof value === "string" && value.trim() ? value : fallback;
  }

  function isEnabled(section: string) {
    return (
      sectionSettings[section]?.enabled !== false
    );
  }

  function getOrder(section: string) {
    return (
      sectionSettings[section]?.order ?? 999
    );
  }

  const sections = useMemo(
    () =>
      [
        "intro",
        "birthday",
        "journey",
        "programming",
        "interests",
        "achievement",
        "beyond-tech",
        "whats-next",
        "mindset",
      ]
        .filter((section) => isEnabled(section))
        .sort(
          (a, b) =>
            getOrder(a) - getOrder(b)
        ),
    [sectionSettings]
  );

  /*
   * The sections are intentionally rendered using
   * the order saved in Site Builder.
   */

  return (
    <main className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">

      {/* HEADER */}

      <header style={{ order: 0 }} className="border-b border-[var(--border)]">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">

          <Link
            href="/"
            className="text-sm font-semibold tracking-[0.18em] transition-colors hover:text-[var(--accent)]"
          >
            MANAN.
          </Link>

          <Link
            href="/"
            className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
          >
            ← Back home
          </Link>

        </div>

      </header>

      {/* INTRO */}

      {sections.includes("intro") && (
        <section style={{ order: getOrder("intro") }} className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">

          <motion.div
            initial={{
              opacity: 0,
              y: 25,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.6,
            }}
            className="max-w-5xl"
          >

            <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
              About me
            </p>

            <h1 className="mt-5 text-5xl font-semibold leading-[1] tracking-[-0.04em] sm:text-6xl md:text-7xl">

              {cmsText("about.heading", "Hey, I'm Manan. I like building things with technology.")}

            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-[var(--muted)]">
              {cmsText("about.intro", "I'm a programmer who enjoys understanding how technology works and turning ideas into things that actually work.")}
            </p>

          </motion.div>

        </section>
      )}

      {/* BIRTHDAY COUNTDOWN */}

      {sections.includes("birthday") && (
        <div style={{ order: getOrder("birthday") }}><LiveStats /></div>
      )}

      {/* JOURNEY */}

      {sections.includes("journey") && (
        <section style={{ order: getOrder("journey") }} className="border-t border-[var(--border)]">

          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">

            <div>

              <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                My journey
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                {cmsText("about.journey", "Curiosity came first.")}
              </h2>

            </div>

            <div className="max-w-2xl space-y-6 leading-8 text-[var(--muted)]">

              <p>
                I&apos;ve been interested in computers and
                technology for a long time. My maternal aunts
                encouraged that interest and made me curious
                about what I could actually create with
                technology.
              </p>

              <p>
                That curiosity eventually led me to
                programming. Once I started learning how code
                could turn an idea into something real, I
                wanted to keep exploring.
              </p>

              <p>
                Since then, I&apos;ve built different projects,
                experimented with new technologies and kept
                learning through actually making things.
              </p>

            </div>

          </div>

        </section>
      )}

      {/* PROGRAMMING */}

      {sections.includes("programming") && (
        <section style={{ order: getOrder("programming") }} className="border-t border-[var(--border)]">

          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="max-w-3xl">

              <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                Programming
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                {cmsText("about.programming", "Learning by building.")}
              </h2>

              <div className="mt-8 space-y-6 leading-8 text-[var(--muted)]">

                <p>
                  Python and Go are the languages I enjoy
                  working with the most. I&apos;m learning both
                  properly, including more advanced tools and
                  concepts.
                </p>

                <p>
                  I&apos;m not completely new to programming,
                  but I&apos;m also nowhere near finished
                  learning. There&apos;s always another concept,
                  tool or problem to understand.
                </p>

              </div>

            </div>

          </div>

        </section>
      )}

      {/* INTERESTS */}

      {sections.includes("interests") && (
        <section style={{ order: getOrder("interests") }} className="border-t border-[var(--border)]">

          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
              Interests
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
              {cmsText("about.interests", "More than just code.")}
            </h2>

            <div className="mt-12 grid gap-px border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">

              {[
                "Programming",
                "Python",
                "Go",
                "Web3",
                "Blockchain",
                "Cryptocurrency",
                "Robotics",
                "Rubik's Cubes",
              ].map(
                (interest, index) => (
                  <motion.div
                    key={interest}
                    initial={{
                      opacity: 0,
                      y: 15,
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{
                      once: true,
                    }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.04,
                    }}
                    className="bg-[var(--background)] p-7 text-lg font-medium transition-colors duration-300 hover:bg-[var(--surface)] hover:text-[var(--accent)]"
                  >
                    {interest}
                  </motion.div>
                )
              )}

            </div>

          </div>

        </section>
      )}

      {/* ACHIEVEMENT */}

      {sections.includes("achievement") && (
        <section style={{ order: getOrder("achievement") }} className="border-t border-[var(--border)]">

          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">

              <div>

                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                  Achievement
                </p>

                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                  {cmsText("about.achievement", "Built. Competed. Learned.")}
                </h2>

              </div>

              <div className="border border-[var(--border)] bg-[var(--surface)] p-8">

                <p className="text-sm uppercase tracking-[0.15em] text-[var(--accent)]">
                  3rd Position
                </p>

                <h3 className="mt-4 text-2xl font-semibold">
                  Robo War Robotics
                </h3>

                <p className="mt-3 leading-7 text-[var(--muted)]">
                  Akriti Fest 2026 · Mayo College Girls&apos;
                  School, Ajmer
                </p>

              </div>

            </div>

          </div>

        </section>
      )}

      {/* BEYOND TECHNOLOGY */}

      {sections.includes("beyond-tech") && (
        <section style={{ order: getOrder("beyond-tech") }} className="border-t border-[var(--border)]">

          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="max-w-3xl">

              <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                Beyond technology
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                {cmsText("about.beyondTech", "There's more to learning than marks.")}
              </h2>

              <div className="mt-8 space-y-6 leading-8 text-[var(--muted)]">

                <p>
                  I get more than average marks in class,
                  although I&apos;m not always the student with
                  the highest scores.
                </p>

                <p>
                  I don&apos;t think marks are the only way to
                  measure learning. Building things, solving
                  problems, experimenting and understanding
                  how things work matter too.
                </p>

              </div>

            </div>

          </div>

        </section>
      )}

      {/* WHAT'S NEXT */}

      {sections.includes("whats-next") && (
        <section style={{ order: getOrder("whats-next") }} className="border-t border-[var(--border)]">

          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">

              <div>

                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                  What&apos;s next
                </p>

                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                  {cmsText("about.whatsNext", "Build bigger things.")}
                </h2>

              </div>

              <div className="max-w-2xl leading-8 text-[var(--muted)]">

                <p>
                  My long-term goal is to become a
                  professional Web3 developer. Blockchain and
                  cryptocurrency are areas I&apos;m particularly
                  interested in, and I want to keep learning
                  how they can be used to build useful
                  technology.
                </p>

              </div>

            </div>

          </div>

        </section>
      )}

      {/* MINDSET */}

      {sections.includes("mindset") && (
        <section style={{ order: getOrder("mindset") }} className="border-t border-[var(--border)]">

          <div className="mx-auto max-w-7xl px-6 py-28 lg:px-10">

            <motion.div
              initial={{
                opacity: 0,
                y: 25,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
              }}
              transition={{
                duration: 0.6,
              }}
              className="max-w-4xl"
            >

              <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                Mindset
              </p>

              <h2 className="mt-5 text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
                {cmsText("about.mindset", "I'm proud to be a beginner.")}
              </h2>

              <p className="mt-8 max-w-2xl text-lg leading-8 text-[var(--muted)]">
                Being a beginner means there is still a lot
                of room to build, learn, fail, improve and
                discover what I&apos;m capable of.
              </p>

            </motion.div>

          </div>

        </section>
      )}

      {/* FOOTER */}

      <footer className="border-t border-[var(--border)]">

        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between lg:px-10">

          <p>
            © 2026 Manan Khatri
          </p>

          <Link
            href="/"
            className="transition-colors hover:text-[var(--accent)]"
          >
            Back to home →
          </Link>

        </div>

      </footer>

    </main>
  );
}