"use client";

import { useState, useEffect, useRef, type CSSProperties } from "react";
import {
  MapPin,
  Mail,
  Menu,
  X,
  Sun,
  Moon,
  Download,
  FolderOpen,
  Layers,
  Plus,
  Copy,
  Check,
  Globe,
  GraduationCap,
  ChartNoAxesCombined,
  MessageCircle,
  Sheet,
  ScanSearch,
  Code2,
} from "lucide-react";
import { type PortfolioData, type Project, parts, palette } from "@/lib/model";
import { Portrait, ToolLogo, Mark, Github, Linkedin } from "./Art";

function Social({ data: d }: { data: PortfolioData }) {
  return (
    <div className="social">
      {d.linkedin && (
        <a
          href={d.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
        >
          <Linkedin />
        </a>
      )}
      {d.github && (
        <a
          href={d.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
        >
          <Github />
        </a>
      )}
      {d.email && (
        <a href={"mailto:" + d.email} aria-label={"Email " + d.email}>
          <Mail size={24} strokeWidth={2} />
        </a>
      )}
    </div>
  );
}

function CaseStudy({ item: p, close }: { item: Project; close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [img, setImg] = useState(0);
  const images = [p.cover, ...p.gallery].filter(Boolean);
  useEffect(() => {
    const el = modal.current!;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <dialog
      ref={modal}
      aria-labelledby="project-title"
      className="case"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <button
          className="icon-btn close-case"
          aria-label="Close project"
          onClick={close}
        >
          <X />
        </button>
        {images.length > 0 && (
          <div
            className={"gallery" + (img > 0 || !p.cover ? " full-image" : "")}
          >
            <img
              src={images[img]}
              alt={p.title + (img ? " project image " + img : "")}
            />
          </div>
        )}
        {images.length > 1 && (
          <div className="thumbnails">
            {images.map((src, i) => (
              <button
                key={src + i}
                onClick={() => setImg(i)}
                aria-pressed={img === i}
                aria-label={"Show image " + (i + 1)}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        )}
        <div className="detail">
          <div className="kicker">{p.category}</div>
          <h2 id="project-title">{p.title}</h2>
          <div className="tags">
            {parts(p.tools).map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </div>
          <p>{p.summary}</p>
          {[
            ["The question", p.question],
            ["My approach", p.process],
            ["Outcome", p.result],
          ].map(([title, value]) =>
            value ? (
              <div key={title}>
                <h3>{title}</h3>
                <p>{value}</p>
              </div>
            ) : null,
          )}
          {(p.github || p.demo) && (
            <div className="actions">
              {p.github && (
                <a
                  className="pill solid"
                  href={p.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={19} />
                  View code
                </a>
              )}
              {p.demo && (
                <a
                  className="pill primary"
                  href={p.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe size={19} />
                  Open project
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

function Work({ info: d }: { info: PortfolioData }) {
  const [selected, select] = useState<Project | null>(null);
  const [filter, setFilter] = useState("");
  const categories = Array.from(new Set(d.projects.map((p) => p.category)));
  const projects = d.projects.filter((p) => !filter || p.category === filter);
  return (
    <section id="projects" className="container block">
      <div className="section-heading">
        <h2>
          {d.workTitle}
          <i>.</i>
        </h2>
        {categories.length > 1 && (
          <div className="filters">
            {["", ...categories].map((c) => (
              <button
                key={c}
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
              >
                {c || "All"}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="projects">
        {projects.map((p) => (
          <button
            className="project"
            key={p.id}
            onClick={() => select(p)}
            aria-label={"View " + p.title}
          >
            <span className="cover">
              {p.cover ? (
                <img src={p.cover} loading="lazy" alt="" />
              ) : (
                <ChartNoAxesCombined size={64} strokeWidth={1.2} />
              )}
              <span className="view-case">View project</span>
            </span>
            <strong>{p.title}</strong>
            <span className="summary">{p.summary}</span>
            <span className="project-tools">
              {parts(p.tools).join("   /   ")}
            </span>
          </button>
        ))}
      </div>
      {selected && <CaseStudy item={selected} close={() => select(null)} />}
    </section>
  );
}

function Skills({ info: d }: { info: PortfolioData }) {
  const [open, setOpen] = useState(-1);
  return (
    <section id="skills" className="container block split">
      <h2>
        {d.skillsTitle}
        <i>.</i>
      </h2>
      <div className="skill-list">
        {d.skills.map((skill, i) => {
          const Icon = [ScanSearch, Sheet, ChartNoAxesCombined, Code2][i % 4];
          return (
            <div key={i} className="skill">
              <button
                onClick={() => setOpen(open === i ? -1 : i)}
                aria-expanded={open === i}
              >
                <Icon size={27} strokeWidth={1.65} />
                <span>{skill.title}</span>
                <Plus size={24} />
              </button>
              {open === i && <p>{skill.description}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Contact({ info: d }: { info: PortfolioData }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(d.email);
      setStatus("Email copied");
    } catch {
      setStatus("Select the address to copy it");
    }
    setTimeout(() => setStatus(""), 3000);
  }
  return (
    <footer id="contact">
      <div className="container">
        <div className="contact-info">
          <h2>
            {d.talk}
            <i>.</i>
          </h2>
          <p>{d.contact}</p>
          {d.email && (
            <div className="email">
              <a href={"mailto:" + d.email}>{d.email}</a>
              <button
                onClick={copy}
                className="icon-btn"
                aria-label="Copy email address"
              >
                {status === "Email copied" ? (
                  <Check size={19} />
                ) : (
                  <Copy size={18} />
                )}
              </button>
              <span role="status">{status}</span>
            </div>
          )}
          <Social data={d} />
        </div>
        <div className="credits">
          <span>
            © {new Date().getFullYear()} {d.first} {d.last}
          </span>
          <a href="#home">Back to top</a>
        </div>
      </div>
    </footer>
  );
}

export default function Portfolio({
  info: d,
  preview = false,
}: {
  info: PortfolioData;
  preview?: boolean;
}) {
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("home");
  const showWork = d.projects.length > 0,
    showSkills = d.showSkills && d.skills.length > 0;
  const nav = [
    ["home", "Home"],
    ...(showWork ? [["projects", "Projects"]] : []),
    ...(showSkills ? [["skills", "Skills"]] : []),
    ...(d.showAbout ? [["about", "About"]] : []),
  ];
  const [light, night] = palette[d.accent];
  useEffect(() => {
    try {
      setDark(localStorage.getItem("ms-color") === "dark");
    } catch {}
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".portfolio main > section[id], .portfolio footer",
      ),
    );
    function detect() {
      const mostRecent = sections
        .filter(
          (el) => el.getBoundingClientRect().top < window.innerHeight * 0.34,
        )
        .pop();
      setActive(mostRecent?.id || "home");
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    detect();
    window.addEventListener("scroll", detect, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", detect);
      window.removeEventListener("keydown", key);
    };
  }, []);
  function theme() {
    if (!preview)
      try {
        localStorage.setItem("ms-color", dark ? "light" : "dark");
      } catch {}
    setDark(!dark);
  }
  const name = d.first + " " + d.last;
  return (
    <div
      className={"portfolio" + (dark ? " dark" : "")}
      style={{ "--blue": light, "--night": night } as CSSProperties}
    >
      <header className="site-header">
        <div className="container header-inner">
          <a
            href="#home"
            aria-label={"Home · " + name}
            onClick={() => setMenu(false)}
          >
            <Mark brand={d.brand || d.first[0]} />
          </a>
          <nav
            id="nav"
            className={menu ? "open" : ""}
            aria-label="Main navigation"
          >
            {nav.map(([key, title]) => (
              <a
                key={key}
                href={"#" + key}
                aria-current={active === key ? "location" : undefined}
                onClick={() => setMenu(false)}
              >
                {title}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="theme icon-btn"
              aria-label={dark ? "Light mode" : "Dark mode"}
              onClick={theme}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <a
              href="#contact"
              className="pill solid"
              onClick={() => setMenu(false)}
            >
              {d.talk || "Contact"}
              <MessageCircle size={17} />
            </a>
            <button
              aria-expanded={menu}
              aria-controls="nav"
              className="menu icon-btn"
              aria-label="Navigation menu"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main onClick={() => setMenu(false)}>
        <section id="home" className="hero container">
          <div className="hero-intro">
            {d.status && (
              <div className="availability">
                <b />
                {d.status}
              </div>
            )}
            <h1
              style={
                {
                  "--letters": Math.max(8.95, d.first.length, d.last.length),
                } as CSSProperties
              }
            >
              {d.first}
              {d.last && (
                <>
                  <br />
                  {d.last}
                </>
              )}
              <i>.</i>
            </h1>
            {d.role && (
              <div
                className={
                  "role" +
                  (d.role.length > 14 || d.last.length > 7 || !d.last
                    ? " long-role"
                    : "")
                }
              >
                {d.role}
                <svg
                  viewBox="0 0 210 14"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M2 10Q50-4 171 3Q219 6 205 9Q104 3 12 13Q0 15 2 10"
                  />
                </svg>
              </div>
            )}
          </div>
          <Portrait photo={d.portrait} name={name} />
          <div className="hero-more">
            <p>{d.description}</p>
            <div className="actions">
              <a
                className="primary pill"
                href={showWork ? "#projects" : "#contact"}
              >
                {showWork ? <FolderOpen size={20} /> : <Mail size={19} />}
                {showWork ? "View projects" : "Get in touch"}
              </a>
              {d.resume && (
                <a
                  className="secondary pill"
                  href={d.resume}
                  download={name.trim().replaceAll(" ", "-") + "-Resume.pdf"}
                >
                  <Download size={19} />
                  Resume
                </a>
              )}
            </div>
            <div className="meta">
              <Social data={d} />
              {d.location && (
                <span className="location">
                  <MapPin size={17} />
                  {d.location}
                </span>
              )}
            </div>
          </div>
        </section>
        {d.skillStrip && (
          <section className="stack-strip" aria-label="Tools">
            <div className="container strip-wrap">
              {parts(d.skillStrip).map((name, i) => (
                <div key={i}>
                  <ToolLogo name={name} />
                  {name}
                </div>
              ))}
            </div>
          </section>
        )}
        {showWork && <Work info={d} />}
        {showSkills && <Skills info={d} />}
        {d.showAbout && (
          <section id="about" className="block container split about">
            {d.aboutPhoto && (
              <div className="about-img">
                <img src={d.aboutPhoto} alt={name} loading="lazy" />
              </div>
            )}
            <div>
              <h2>
                {d.aboutTitle}
                <i>.</i>
              </h2>
              <p>{d.about}</p>
              <ul>
                {d.education.map((ed, i) => (
                  <li key={i}>
                    {i === 0 ? <GraduationCap /> : <Layers />}
                    <div>
                      <strong>{ed.title}</strong>
                      <span>{ed.description}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Contact info={d} />
    </div>
  );
}
