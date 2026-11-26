"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  SiDiscord,
  SiGithub,
  SiInstagram,
  SiReddit,
  SiSpotify,
  SiTelegram,
  SiTwitch,
  SiX,
  SiYoutube,
} from "react-icons/si";
import { createClient } from "@/lib/supabase/client";
import ContactForm from "@/components/contact-form";

type Project = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  github_url: string | null;
  technologies: string[] | null;
  published: boolean;
};

type Skill = {
  id: string;
  name: string;
  category: string | null;
  level: string | null;
  icon: string | null;
};

type SocialLink = {
  id: string;
  platform: string;
  url: string;
  username: string | null;
};

type Education = {
  id: string;
  title: string;
  institution: string | null;
  description: string | null;
  start_year: number | null;
  end_year: number | null;
};

type Profile = {
  id?: string;
  name: string;
  headline: string;
  about: string;
  avatar_url: string | null;
};

type SectionSetting = {
  enabled?: boolean;
  order?: number;
};

type SectionSettings = Record<string, SectionSetting>;

type SiteSettings = {
  home_sections: SectionSettings | null;
  content?: Record<string, unknown> | null;
};

function cmsText(content: Record<string, unknown>, path: string, fallback: string): string {
  const value = path.split(".").reduce<unknown>((current, key) => current && typeof current === "object" ? (current as Record<string, unknown>)[key] : undefined, content);
  return typeof value === "string" && value.trim() ? value : fallback;
}

const defaultProfile: Profile = {
  name: "Manan Khatri",
  headline: "Class 8 student & programmer",
  about:
    "I'm a Class 8 student and programmer interested in computers, technology, Web3, robotics, and building things with code.",
  avatar_url: null,
};

const defaultSkills: Skill[] = [
  {
    id: "python",
    name: "Python",
    category: "Programming",
    level: "Learning",
    icon: null,
  },
  {
    id: "go",
    name: "Go",
    category: "Programming",
    level: "Learning",
    icon: null,
  },
  {
    id: "web",
    name: "Web Development",
    category: "Development",
    level: "Learning",
    icon: null,
  },
  {
    id: "web3",
    name: "Web3",
    category: "Technology",
    level: "Learning",
    icon: null,
  },
];

const defaultEducation: Education[] = [
  {
    id: "achievement",
    title: "3rd Position — Robo War Robotics",
    institution:
      "Akriti Fest 2026 · Mayo College Girls' School, Ajmer",
    description: null,
    start_year: null,
    end_year: null,
  },
];

const socialIcons: Record<string, React.ReactNode> = {
  github: <SiGithub />,
  discord: <SiDiscord />,
  instagram: <SiInstagram />,
  youtube: <SiYoutube />,
  spotify: <SiSpotify />,
  twitch: <SiTwitch />,
  reddit: <SiReddit />,
  x: <SiX />,
  telegram: <SiTelegram />,
};

const defaultHomeSections: SectionSettings = {
  hero: {
    enabled: true,
    order: 1,
  },
  about: {
    enabled: true,
    order: 2,
  },
  skills: {
    enabled: true,
    order: 3,
  },
  projects: {
    enabled: true,
    order: 4,
  },
  education: {
    enabled: true,
    order: 5,
  },
  socials: {
    enabled: true,
    order: 6,
  },
  contact: {
    enabled: true,
    order: 7,
  },
};

export default function Home() {
  const supabase = createClient();

  const [profile, setProfile] =
    useState<Profile>(defaultProfile);

  const [projects, setProjects] =
    useState<Project[]>([]);

  const [skills, setSkills] =
    useState<Skill[]>(defaultSkills);

  const [socials, setSocials] =
    useState<SocialLink[]>([]);

  const [education, setEducation] =
    useState<Education[]>(defaultEducation);

  const [sectionSettings, setSectionSettings] =
    useState<SectionSettings>(defaultHomeSections);

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [content, setContent] = useState<Record<string, unknown>>({});

  useEffect(() => {
    async function loadData() {
      const [
        profileResult,
        projectsResult,
        skillsResult,
        socialsResult,
        educationResult,
        settingsResult,
      ] = await Promise.all([
        supabase
          .from("profile")
          .select("*")
          .limit(1)
          .maybeSingle(),

        supabase
          .from("projects")
          .select("*")
          .eq("published", true)
          .order("created_at", {
            ascending: false,
          }),

        supabase
          .from("skills")
          .select("*")
          .order("created_at", {
            ascending: true,
          }),

        supabase
          .from("social_links")
          .select("*")
          .order("created_at", {
            ascending: true,
          }),

        supabase
          .from("education")
          .select("*")
          .order("start_year", {
            ascending: false,
          }),

        supabase
          .from("site_settings")
          .select("home_sections, content")
          .limit(1)
          .maybeSingle(),
      ]);

      if (profileResult.data) {
        setProfile(profileResult.data);
      }

      if (projectsResult.data) {
        setProjects(projectsResult.data);
      }

      if (
        skillsResult.data &&
        skillsResult.data.length > 0
      ) {
        setSkills(skillsResult.data);
      }

      if (socialsResult.data) {
        setSocials(socialsResult.data);
      }

      if (
        educationResult.data &&
        educationResult.data.length > 0
      ) {
        setEducation(educationResult.data);
      }

      if (settingsResult.data?.content) {
        setContent(settingsResult.data.content as Record<string, unknown>);
      }

      if (settingsResult.data?.home_sections) {
        setSectionSettings({
          ...defaultHomeSections,
          ...settingsResult.data.home_sections,
        });
      }
    }

    loadData();
  }, []);

  function isEnabled(section: string) {
    return sectionSettings[section]?.enabled !== false;
  }

  function getOrder(section: string) {
    return sectionSettings[section]?.order ?? 999;
  }

  const navLinks = useMemo(() => {
    const links: [string, string, string][] = [];

    if (isEnabled("about")) {
      links.push([cmsText(content, "global.nav.about", "About Me"), "about-page", "about"]);
    }

    if (isEnabled("skills")) {
      links.push([cmsText(content, "global.nav.skills", "Skills"), "skills", "skills"]);
    }

    if (isEnabled("projects")) {
      links.push([cmsText(content, "global.nav.projects", "Projects"), "projects", "projects"]);
    }

    if (isEnabled("education")) {
      links.push([
        "Education",
        "education",
        "education",
      ]);
    }

    if (isEnabled("contact")) {
      links.push([
        cmsText(content, "global.nav.contact", "Contact"),
        "contact",
        "contact",
      ]);
    }

    return links.sort(
      (a, b) =>
        getOrder(a[2]) - getOrder(b[2])
    );
  }, [sectionSettings, content]);

  // Close menu on nav click
  function handleNavClick() {
    setMenuOpen(false);
  }

  return (
    <main className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">

      {/* NAVIGATION */}

      <header style={{ order: 0 }} className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">

          <Link
            href="/"
            className="text-sm font-semibold tracking-[0.18em] transition-colors hover:text-[var(--accent)]"
          >
            MANAN.
          </Link>

          {/* DESKTOP NAV */}

          <nav className="hidden items-center gap-7 md:flex">
            {navLinks.map(
              ([label, target, section]) =>
                target === "about-page" ? (
                  <Link
                    key={section}
                    href="/about"
                    className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
                  >
                    {label}
                  </Link>
                ) : (
                  <a
                    key={section}
                    href={`#${target}`}
                    className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
                  >
                    {label}
                  </a>
                )
            )}
          </nav>

          {/* MOBILE HAMBURGER */}

          <button
            type="button"
            aria-label={
              menuOpen
                ? "Close menu"
                : "Open menu"
            }
            onClick={() =>
              setMenuOpen((o) => !o)
            }
            className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] md:hidden"
          >
            <span
              className={`block h-px w-5 bg-[var(--foreground)] transition-all duration-300 ${
                menuOpen
                  ? "translate-y-[6px] rotate-45"
                  : ""
              }`}
            />

            <span
              className={`block h-px w-5 bg-[var(--foreground)] transition-all duration-300 ${
                menuOpen ? "opacity-0" : ""
              }`}
            />

            <span
              className={`block h-px w-5 bg-[var(--foreground)] transition-all duration-300 ${
                menuOpen
                  ? "-translate-y-[6px] -rotate-45"
                  : ""
              }`}
            />
          </button>
        </div>

        {/* MOBILE MENU */}

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{
                height: 0,
                opacity: 0,
              }}
              animate={{
                height: "auto",
                opacity: 1,
              }}
              exit={{
                height: 0,
                opacity: 0,
              }}
              transition={{
                duration: 0.25,
                ease: "easeInOut",
              }}
              className="overflow-hidden border-t border-[var(--border)] md:hidden"
            >
              <div className="flex flex-col px-6 py-4">
                {navLinks.map(
                  ([label, target, section]) =>
                    target === "about-page" ? (
                      <Link
                        key={section}
                        href="/about"
                        onClick={handleNavClick}
                        className="border-b border-[var(--border)] py-4 text-sm text-[var(--muted)] transition-colors last:border-b-0 hover:text-[var(--foreground)]"
                      >
                        {label}
                      </Link>
                    ) : (
                      <a
                        key={section}
                        href={`#${target}`}
                        onClick={handleNavClick}
                        className="border-b border-[var(--border)] py-4 text-sm text-[var(--muted)] transition-colors last:border-b-0 hover:text-[var(--foreground)]"
                      >
                        {label}
                      </a>
                    )
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* HERO */}

      {isEnabled("hero") && (
        <section
          className="mx-auto flex min-h-[calc(100vh-65px)] max-w-7xl items-center px-6 py-20 lg:px-10"
          style={{
            order: getOrder("hero"),
          }}
        >
          <div className="max-w-5xl">

            <motion.p
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
              }}
              className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-[var(--accent)]"
            >
              {cmsText(content, "home.hero.badge", `${profile.name} — ${profile.headline}`)}
            </motion.p>

            <motion.h1
              initial={{
                opacity: 0,
                y: 25,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.65,
                delay: 0.08,
              }}
              className="max-w-4xl whitespace-pre-line text-5xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl md:text-7xl lg:text-8xl"
            >
              {cmsText(content, "home.hero.heading", "Learning.\nBuilding.\nExperimenting.")}
            </motion.h1>

            <motion.p
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.6,
                delay: 0.2,
              }}
              className="mt-8 max-w-2xl text-base leading-7 text-[var(--muted)] md:text-lg"
            >
              {cmsText(content, "home.hero.description", "I'm a programmer interested in computers, technology, Python, Go, robotics, blockchain and Web3. I like learning by building things and experimenting with ideas.")}
            </motion.p>

            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.6,
                delay: 0.3,
              }}
              className="mt-9 flex flex-wrap gap-3"
            >
              {isEnabled("projects") && (
                <a
                  href="#projects"
                  className="border border-[var(--foreground)] bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] transition-all duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent)]"
                >
                  {cmsText(content, "home.hero.primaryButton", "View projects")}
                </a>
              )}

              {isEnabled("about") && (
                <Link
                  href="/about"
                  className="border border-[var(--border)] px-6 py-3 text-sm font-medium transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {cmsText(content, "home.hero.secondaryButton", "About me")}
                </Link>
              )}
            </motion.div>

          </div>
        </section>
      )}

      {/* ABOUT */}

      {isEnabled("about") && (
        <section
          id="about-page"
          style={{ order: getOrder("about") }}
          className="border-t border-[var(--border)]"
        >
          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">

              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                  About
                </p>

                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                  {cmsText(content, "home.about.title", "Curious by nature.")}
                </h2>
              </div>

              <div className="max-w-2xl space-y-6 leading-8 text-[var(--muted)]">

                <p>{cmsText(content, "home.about.text", "I've always been interested in computers and technology. My maternal aunts encouraged that interest and made me curious about what I could actually create with technology. That curiosity eventually turned into programming. I enjoy working with Python and Go and learning how different technologies work behind the scenes. Outside programming, I'm interested in robotics, blockchain, cryptocurrency, Web3 and solving different types of Rubik's cubes.")}</p>

                <Link
                  href="/about"
                  className="inline-block text-sm font-medium text-[var(--accent)] transition-colors hover:text-[var(--accent-strong)]"
                >
                  Read the full story →
                </Link>

              </div>

            </div>

          </div>
        </section>
      )}

      {/* SKILLS */}

      {isEnabled("skills") && (
        <section
          id="skills"
          style={{ order: getOrder("skills") }}
          className="border-t border-[var(--border)]"
        >
          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="mb-12">

              <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                Skills
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                {cmsText(content, "home.skills.text", "Things I'm learning.")}
              </h2>

            </div>

            <div className="grid gap-px border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">

              {skills.map(
                (skill, index) => (
                  <motion.div
                    key={skill.id}
                    initial={{
                      opacity: 0,
                      y: 20,
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{
                      once: true,
                      amount: 0.2,
                    }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.05,
                    }}
                    className="bg-[var(--background)] p-7 transition-colors duration-300 hover:bg-[var(--surface)]"
                  >
                    <p className="text-xl font-semibold">
                      {skill.name}
                    </p>

                    {skill.category && (
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        {skill.category}
                      </p>
                    )}

                    {skill.level && (
                      <p className="mt-8 text-xs uppercase tracking-[0.15em] text-[var(--accent)]">
                        {skill.level}
                      </p>
                    )}
                  </motion.div>
                )
              )}

            </div>

          </div>
        </section>
      )}

      {/* PROJECTS */}

      {isEnabled("projects") && (
        <section
          id="projects"
          style={{ order: getOrder("projects") }}
          className="border-t border-[var(--border)]"
        >
          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="mb-12">

              <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                Projects
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                Things I&apos;ve built.
              </h2>

            </div>

            {projects.length === 0 ? (
              <div className="border border-[var(--border)] p-8">
                <p className="text-[var(--muted)]">
                  Projects will appear here as I
                  build and publish them.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">

                {projects.map(
                  (project, index) => (
                    <motion.article
                      key={project.id}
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
                        amount: 0.15,
                      }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.08,
                      }}
                      className="group overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
                    >

                      {project.image_url && (
                        <div className="aspect-video overflow-hidden border-b border-[var(--border)]">
                          <img
                            src={project.image_url}
                            alt={project.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}

                      <div className="p-7">

                        <h3 className="text-2xl font-semibold">
                          {project.title}
                        </h3>

                        {project.description && (
                          <p className="mt-4 leading-7 text-[var(--muted)]">
                            {project.description}
                          </p>
                        )}

                        {project.technologies &&
                          project.technologies.length >
                            0 && (
                            <div className="mt-6 flex flex-wrap gap-2">
                              {project.technologies.map(
                                (technology) => (
                                  <span
                                    key={technology}
                                    className="border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]"
                                  >
                                    {technology}
                                  </span>
                                )
                              )}
                            </div>
                          )}

                        <div className="mt-7 flex flex-wrap gap-5 text-sm">

                          {project.project_url && (
                            <a
                              href={
                                project.project_url
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="font-medium text-[var(--accent)] hover:text-[var(--accent-strong)]"
                            >
                              View project →
                            </a>
                          )}

                          {project.github_url && (
                            <a
                              href={
                                project.github_url
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="text-[var(--muted)] hover:text-[var(--foreground)]"
                            >
                              GitHub →
                            </a>
                          )}

                        </div>

                      </div>

                    </motion.article>
                  )
                )}

              </div>
            )}

          </div>
        </section>
      )}

      {/* EDUCATION */}

      {isEnabled("education") && (
        <section
          id="education"
          style={{ order: getOrder("education") }}
          className="border-t border-[var(--border)]"
        >
          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">

              <div>

                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                  {cmsText(content, "home.education.title", "Education & achievements")}
                </p>

                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                  {cmsText(content, "home.education.text", "Still learning.")}
                </h2>

              </div>

              <div className="space-y-5">

                {education.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[var(--border)] p-7 transition-colors duration-300 hover:bg-[var(--surface)]"
                  >

                    <h3 className="text-xl font-semibold">
                      {item.title}
                    </h3>

                    {item.institution && (
                      <p className="mt-3 text-[var(--muted)]">
                        {item.institution}
                      </p>
                    )}

                    {item.description && (
                      <p className="mt-4 leading-7 text-[var(--muted)]">
                        {item.description}
                      </p>
                    )}

                    {(item.start_year ||
                      item.end_year) && (
                      <p className="mt-5 text-xs uppercase tracking-[0.15em] text-[var(--accent)]">
                        {item.start_year ?? ""}
                        {item.end_year
                          ? ` — ${item.end_year}`
                          : ""}
                      </p>
                    )}

                  </div>
                ))}

              </div>

            </div>

          </div>
        </section>
      )}

      {/* SOCIALS */}

      {isEnabled("socials") &&
        socials.length > 0 && (
          <section style={{ order: getOrder("socials") }} className="border-t border-[var(--border)]">
            <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

              <div className="mb-8">
                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">{cmsText(content, "home.socials.title", "Socials")}</p>
                <p className="mt-3 text-[var(--muted)]">{cmsText(content, "home.socials.text", "Find me around the web.")}</p>
              </div>
              <div className="flex flex-wrap gap-3">

                {socials.map((social) => {

                  const icon =
                    socialIcons[
                      social.platform.toLowerCase()
                    ];

                  return (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 border border-[var(--border)] px-5 py-3 text-sm transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <span className="text-base">
                        {icon}
                      </span>

                      <span>
                        {social.username ||
                          social.platform}
                      </span>
                    </a>
                  );
                })}

              </div>

            </div>
          </section>
        )}

      {/* CONTACT */}

      {isEnabled("contact") && (
        <section
          id="contact"
          style={{ order: getOrder("contact") }}
          className="border-t border-[var(--border)]"
        >
          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="grid gap-16 md:grid-cols-2">

              <div>

                <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
                  {cmsText(content, "home.contact.title", "Contact")}
                </p>

                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                  {cmsText(content, "home.contact.text", "Let's talk.")}
                </h2>

                <p className="mt-6 max-w-md leading-7 text-[var(--muted)]">
                  {cmsText(content, "home.cta.text", "Have an idea, question, or something interesting to discuss? Send me a message.")}
                </p>

              </div>

              <div>
                <ContactForm />
              </div>

            </div>

          </div>
        </section>
      )}

      {/* FOOTER */}

      <footer style={{ order: 100 }} className="border-t border-[var(--border)]">

        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between lg:px-10">

          <p>
            {cmsText(content, "global.footer", "© 2026 Manan Khatri")}
          </p>

          <p>
            Built with curiosity.
          </p>

        </div>

      </footer>

    </main>
  );
}