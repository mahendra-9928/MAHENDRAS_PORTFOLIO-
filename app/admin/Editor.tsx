"use client";
import { useState, useRef, useEffect } from "react";
import {
  UserRound,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  GraduationCap,
  Mail,
  Palette,
  CloudCheck,
  Eye,
  EyeOff,
  Upload,
  FileText,
  ImagePlus,
  Plus,
  ChevronUp,
  ChevronDown,
  Check,
  Trash2,
  Save,
  Globe,
  RotateCcw,
  Pencil,
  X,
  Smartphone,
  Monitor,
  PanelTop,
  LockKeyhole,
} from "lucide-react";
import {
  schema,
  palette,
  type PortfolioData,
  type State,
  type Project,
} from "@/lib/model";
import { Mark } from "../Art";

type FieldProps = {
  label: string;
  value: string;
  onChange: (s: string) => void;
  rows?: number;
  placeholder?: string;
  max?: number;
};
function Field({ label, value, onChange, rows, placeholder, max }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      {rows ? (
        <textarea
          rows={rows}
          maxLength={max ?? 3600}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          value={value}
          maxLength={max ?? 120}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}
function Toggle({
  label,
  active,
  change,
}: {
  label: string;
  active: boolean;
  change: (v: boolean) => void;
}) {
  return (
    <button
      className="switcher"
      role="switch"
      aria-checked={active}
      onClick={() => change(!active)}
    >
      <span />
      {label}
    </button>
  );
}
type MediaProps = {
  nonce: string;
  title: string;
  value: string;
  update: (value: string) => void;
  pdf?: boolean;
  busy: (s: string) => void;
  report: (s: string) => void;
  reset?: string;
};
function Media({
  nonce,
  title,
  value,
  update,
  pdf = false,
  busy,
  report,
  reset,
}: MediaProps) {
  const input = useRef<HTMLInputElement>(null);
  async function upload(file?: File) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      report("Choose a file smaller than 4 MB.");
      return;
    }
    if (
      pdf
        ? file.type !== "application/pdf"
        : !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      report(pdf ? "Choose a PDF." : "Choose a JPG, PNG or WebP image.");
      return;
    }
    busy("Uploading…");
    try {
      if (!pdf) {
        const img = await createImageBitmap(file).catch(() => null);
        if (!img)
          throw new Error(
            "This image could not be opened. Try a different image.",
          );
        img.close();
      }
      const r = await fetch("/api/upload", {
        method: "POST",
        headers: { "X-Portfolio-Editor": nonce, "content-type": file.type },
        body: file,
      });
      const json = (await r.json()) as { error?: string; url: string };
      if (!r.ok) throw new Error(json.error);
      update(json.url);
    } catch (e) {
      report(
        e instanceof Error ? e.message : "Upload failed. Please try again.",
      );
    } finally {
      busy("");
    }
  }
  return (
    <div className="media">
      <div className="thumb">
        {value && !pdf ? (
          <img alt={title} src={value} />
        ) : pdf ? (
          <FileText />
        ) : (
          <ImagePlus />
        )}
      </div>
      <div className="media-tools">
        <strong>{title}</strong>
        <span>{pdf ? "PDF" : "JPG, PNG or WebP"} · up to 4 MB</span>
        <div className="inline">
          <input
            hidden
            ref={input}
            type="file"
            aria-label={"Choose " + title}
            accept={pdf ? "application/pdf" : "image/jpeg,image/png,image/webp"}
            onChange={(e) => {
              upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button className="text-btn" onClick={() => input.current?.click()}>
            <Upload size={16} />
            {value ? "Replace" : "Upload"}
          </button>
          {value && pdf && (
            <a className="text-btn" href={value} download>
              Download
            </a>
          )}
          {value && (
            <button className="text-btn remove" onClick={() => update("")}>
              Remove
            </button>
          )}
          {reset && value !== reset && (
            <button className="text-btn" onClick={() => update(reset)}>
              Use original
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const tabs = [
  ["Profile", UserRound],
  ["Projects", BriefcaseBusiness],
  ["Skills", ChartNoAxesCombined],
  ["About", GraduationCap],
  ["Contact", Mail],
  ["Design", Palette],
] as const;
type TabName = (typeof tabs)[number][0];
const move = <T,>(items: T[], i: number, delta: number) => {
  const next = [...items];
  const [item] = next.splice(i, 1);
  next.splice(i + delta, 0, item);
  return next;
};
function Reorder({
  index,
  count,
  reorder,
}: {
  index: number;
  count: number;
  reorder: (n: number) => void;
}) {
  return (
    <div className="order">
      <button
        disabled={index === 0}
        aria-label="Move up"
        onClick={() => reorder(-1)}
      >
        <ChevronUp size={18} />
      </button>
      <button
        disabled={index === count - 1}
        aria-label="Move down"
        onClick={() => reorder(1)}
      >
        <ChevronDown size={18} />
      </button>
    </div>
  );
}
type ConfirmRequest = (message: string, action: () => void) => void;
function Repeat({
  values,
  change,
  name,
  ask,
}: {
  ask: ConfirmRequest;
  values: PortfolioData["skills"];
  change: (a: PortfolioData["skills"]) => void;
  name: string;
}) {
  return (
    <>
      {values.map((s, i) => {
        function edit(v: Partial<typeof s>) {
          change(values.map((o, j) => (j === i ? { ...o, ...v } : o)));
        }
        return (
          <section className="panel" key={i}>
            <div className="row-top">
              <Reorder
                index={i}
                count={values.length}
                reorder={(delta) => change(move(values, i, delta))}
              />
              <button
                className="text-btn remove"
                onClick={() =>
                  ask("Remove this entry from the editor?", () =>
                    change(values.filter((_, j) => i !== j)),
                  )
                }
              >
                <Trash2 size={16} />
                Remove
              </button>
            </div>
            <Field
              label="Title"
              value={s.title}
              onChange={(title) => edit({ title })}
            />
            <Field
              label="Description"
              value={s.description}
              onChange={(description) => edit({ description })}
              rows={name === "skill" ? 3 : 2}
            />
          </section>
        );
      })}
      <button
        className="pill secondary"
        onClick={() => change([...values, { title: "", description: "" }])}
      >
        <Plus size={18} />
        Add {name}
      </button>
    </>
  );
}
function PreviewPane({
  data,
  close,
}: {
  data: PortfolioData;
  close: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    function feed(e: MessageEvent) {
      if (
        e.origin === location.origin &&
        e.source === frame.current?.contentWindow &&
        e.data?.type === "preview-ready"
      )
        frame.current.contentWindow?.postMessage(
          { type: "portfolio-data", data },
          location.origin,
        );
    }
    window.addEventListener("message", feed);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("message", feed);
      document.body.style.overflow = overflow;
    };
  }, [data]);
  return (
    <div className="preview-pane">
      <div className="preview-nav">
        <strong>Preview</strong>
        <div className="inline">
          <button
            className="icon-btn"
            aria-label="Desktop preview"
            aria-pressed={!small}
            onClick={() => setSmall(false)}
          >
            <Monitor size={20} />
          </button>
          <button
            className="icon-btn"
            aria-label="Mobile preview"
            aria-pressed={small}
            onClick={() => setSmall(true)}
          >
            <Smartphone size={20} />
          </button>
        </div>
        <button className="pill solid" onClick={close}>
          <X size={17} />
          Close preview
        </button>
      </div>
      <iframe
        title="Portfolio preview"
        ref={frame}
        className={small ? "mobile-frame" : ""}
        src="/admin/preview"
      />
    </div>
  );
}

export default function Editor({
  initial,
  nonce,
  logout,
}: {
  initial: State;
  nonce: string;
  logout: () => void;
}) {
  const [state, setState] = useState(initial);
  const [d, setData] = useState(initial.draft ?? initial.published);
  const [section, select] = useState<TabName>("Profile");
  const [editId, edit] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState("");
  const [notice, notify] = useState("");
  const [error, report] = useState("");
  const [confirmation, setConfirmation] = useState<{
    message: string;
    action: () => void;
  } | null>(null);
  const ask: ConfirmRequest = (message, action) =>
    setConfirmation({ message, action });
  const [savedAt, setSavedAt] = useState("");
  const dirty =
    JSON.stringify(state.draft ?? state.published) !== JSON.stringify(d);
  const p = d.projects.find((p) => p.id === editId);
  const media = { busy: setBusy, report, nonce };
  useEffect(() => {
    if (!dirty && !busy) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty, busy]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => notify(""), 4000);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    if (state.updated)
      setSavedAt(
        new Date(state.updated).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
      );
  }, [state.updated]);
  function patch(changes: Partial<PortfolioData>) {
    setData((current) => ({ ...current, ...changes }));
    report("");
    notify("");
  }
  function changeProject(id: string, changes: Partial<Project>) {
    setData((current) => ({
      ...current,
      projects: current.projects.map((project) =>
        project.id === id ? { ...project, ...changes } : project,
      ),
    }));
    report("");
    notify("");
  }
  function project(changes: Partial<Project>) {
    if (p) changeProject(p.id, changes);
  }
  function go(to: TabName, id = "") {
    select(to);
    edit(id);
    report("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function add() {
    const id = crypto.randomUUID();
    const next: Project = {
      id,
      title: "",
      category: "",
      tools: "",
      summary: "",
      question: "",
      process: "",
      result: "",
      demo: "",
      github: "",
      cover: "",
      gallery: [],
      visible: true,
    };
    patch({ projects: [next, ...d.projects] });
    go("Projects", id);
  }
  function removeProject(record: Project) {
    ask(
      "Remove " +
        (record.title || "this project") +
        " from the editor? This only affects the portfolio after you publish.",
      () => {
        patch({ projects: d.projects.filter((it) => it.id !== record.id) });
        go("Projects");
      },
    );
  }
  function validate() {
    const result = schema.safeParse(d);
    if (result.success) return true;
    const issue = result.error.issues[0],
      [key, index, field] = issue.path;
    const tab: TabName =
      key === "projects"
        ? "Projects"
        : key === "skills"
          ? "Skills"
          : key === "education"
            ? "About"
            : ["email", "linkedin", "github"].includes(String(key))
              ? "Contact"
              : "Profile";
    const id =
      key === "projects" && typeof index === "number"
        ? d.projects[index]?.id
        : "";
    go(tab, id);
    report(
      (typeof index === "number" ? tab + " " + (index + 1) + " · " : "") +
        String(field || key) +
        " — " +
        issue.message,
    );
    return false;
  }
  async function send(action: "publish" | "save" | "discard") {
    if (action !== "discard" && !validate()) return;
    setBusy(action === "publish" ? "Publishing…" : "Saving…");
    report("");
    notify("");
    try {
      const r = await fetch("/api/editor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Portfolio-Editor": nonce,
        },
        body: JSON.stringify({
          action,
          revision: state.revision,
          data: action === "discard" ? undefined : d,
        }),
      });
      const json = (await r.json()) as State & { error?: string };
      if (!r.ok)
        throw new Error(json.error || "Could not save. Please try again.");
      setState(json);
      setData(json.draft ?? json.published);
      if (action === "discard") go(section);
      notify(
        action === "publish"
          ? "Changes published. Your portfolio is up to date."
          : action === "save"
            ? "Draft saved. Visitors still see the previous version."
            : "Published version restored.",
      );
    } catch (e) {
      report(
        e instanceof Error
          ? e.message
          : "Unable to save edits. Please try again.",
      );
    } finally {
      setBusy("");
    }
  }
  function field(
    key: keyof PortfolioData,
    label: string,
    rows?: number,
    placeholder?: string,
    max?: number,
  ) {
    return (
      <Field
        {...{ label, rows, placeholder, max }}
        value={String(d[key])}
        onChange={(v) => patch({ [key]: v })}
      />
    );
  }
  function item(
    key: keyof Project,
    label: string,
    rows?: number,
    placeholder?: string,
    max?: number,
  ) {
    return (
      <Field
        {...{ label, rows, placeholder, max }}
        value={String(p?.[key] ?? "")}
        onChange={(v) => project({ [key]: v })}
      />
    );
  }
  return (
    <div className="studio">
      <header className="studio-nav">
        <div className="studio-brand">
          <Mark brand={d.brand || "MS"} /> <strong>Portfolio studio</strong>
        </div>
        <div className="studio-actions">
          <button
            className="pill logout"
            onClick={() =>
              dirty
                ? ask(
                    "Log out and lose unsaved changes? Save a draft first to keep your edits.",
                    logout,
                  )
                : logout()
            }
          >
            <LockKeyhole size={16} />
            Log out
          </button>
          <button
            className="pill"
            onClick={() => {
              if (validate()) setPreview(true);
            }}
          >
            <Eye size={18} />
            Preview
          </button>
          <button
            className="pill secondary"
            disabled={!dirty}
            onClick={() => send("save")}
          >
            <Save size={17} />
            Save draft
          </button>
          <button
            className="pill primary"
            disabled={!dirty && !state.draft}
            onClick={() => send("publish")}
          >
            <Globe size={17} />
            Publish changes
          </button>
        </div>
      </header>
      <div className="studio-layout">
        <aside>
          <div className="studio-status">
            <LockKeyhole size={15} />
            Owner access
          </div>
          <nav>
            {tabs.map(([title, Icon]) => (
              <button
                key={title}
                aria-current={section === title ? "page" : undefined}
                onClick={() => go(title)}
              >
                <Icon size={19} />
                {title}
              </button>
            ))}
          </nav>
          <a className="visit" target="_blank" rel="noreferrer" href="/">
            <PanelTop size={18} />
            Open portfolio
          </a>
        </aside>
        <main>
          <div className="save-state">
            <span>
              <CloudCheck size={17} />
              {dirty
                ? "Unsaved changes"
                : state.draft
                  ? "Saved draft"
                  : "Published"}
              {!dirty && savedAt ? " · " + savedAt : ""}
            </span>
            {(dirty || state.draft) && (
              <button
                className="text-btn"
                onClick={() =>
                  ask(
                    "Discard your draft and any unsaved edits? The published portfolio will stay as it is.",
                    () => send("discard"),
                  )
                }
              >
                <RotateCcw size={15} />
                Discard changes
              </button>
            )}
          </div>
          <div className="row-top tab-title">
            <h1>
              {section === "Projects" && p
                ? initial.published.projects.some((q) => q.id === p.id)
                  ? "Edit project"
                  : "New project"
                : section}
            </h1>
            {section === "Projects" &&
              (p ? (
                <button
                  className="pill secondary"
                  onClick={() => go("Projects")}
                >
                  All projects
                </button>
              ) : (
                <button className="pill solid" onClick={add}>
                  <Plus size={18} />
                  Add project
                </button>
              ))}
          </div>
          {section === "Profile" && (
            <>
              <section className="panel">
                <h2>Introduction</h2>
                <Media
                  {...media}
                  title="Profile photo"
                  value={d.portrait}
                  update={(portrait) => patch({ portrait })}
                  reset="/files/portrait.webp"
                />
                <div className="two">
                  {field("first", "First name")}
                  {field("last", "Last name")}
                </div>
                <div className="two">
                  {field("role", "Role")}
                  {field("location", "Location")}
                </div>
                {field(
                  "status",
                  "Availability badge",
                  undefined,
                  "Leave blank to hide",
                )}
                {field("description", "Introduction", 3)}
              </section>
              <section className="panel">
                <h2>Resume</h2>
                <Media
                  {...media}
                  title="Downloadable resume"
                  pdf
                  value={d.resume}
                  update={(resume) => patch({ resume })}
                  reset="/files/resume.pdf"
                />
                <p>
                  Upload a new PDF whenever your resume changes. Removing the
                  file hides the Resume button.
                </p>
              </section>
            </>
          )}
          {section === "Projects" &&
            (!p ? (
              <div className="project-list">
                {!d.projects.length && (
                  <div className="panel">
                    Add your first project to display the Projects section.
                  </div>
                )}
                {d.projects.map((record, i) => (
                  <div key={record.id} className="project-row">
                    <Reorder
                      index={i}
                      count={d.projects.length}
                      reorder={(delta) =>
                        patch({ projects: move(d.projects, i, delta) })
                      }
                    />
                    <button
                      className="edit-title"
                      onClick={() => go("Projects", record.id)}
                    >
                      {record.cover ? (
                        <img alt="" src={record.cover} />
                      ) : (
                        <ImagePlus />
                      )}
                      <span>
                        {record.title || "Untitled project"}
                        <small>
                          {record.visible
                            ? record.category || "Uncategorized"
                            : "Hidden"}
                        </small>
                      </span>
                    </button>
                    <div className="inline">
                      <button
                        className="icon-btn"
                        title={record.visible ? "Hide project" : "Show project"}
                        aria-label={
                          (record.visible ? "Hide " : "Show ") + record.title
                        }
                        onClick={() =>
                          changeProject(record.id, { visible: !record.visible })
                        }
                      >
                        {record.visible ? (
                          <Eye size={19} />
                        ) : (
                          <EyeOff size={19} />
                        )}
                      </button>
                      <button
                        className="icon-btn"
                        aria-label={"Edit " + record.title}
                        title="Edit project"
                        onClick={() => go("Projects", record.id)}
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        className="icon-btn remove"
                        aria-label={"Remove " + record.title}
                        title="Remove project"
                        onClick={() => removeProject(record)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <section className="panel">
                  <div className="row-top">
                    <Toggle
                      label="Show on portfolio"
                      active={p.visible}
                      change={(visible) => project({ visible })}
                    />
                    <button
                      className="text-btn remove"
                      onClick={() => removeProject(p)}
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                  <Media
                    {...media}
                    title="Project cover"
                    value={p.cover}
                    update={(cover) => project({ cover })}
                    reset={
                      initial.published.projects.find((q) => q.id === p.id)
                        ?.cover
                    }
                  />
                  {item("title", "Project name *")}
                  <div className="two">
                    {item(
                      "category",
                      "Filter category *",
                      undefined,
                      "Excel, SQL or any new category",
                    )}
                    {item(
                      "tools",
                      "Tools, separated by commas",
                      undefined,
                      "Python, pandas, Streamlit",
                      320,
                    )}
                  </div>
                  {item("summary", "Short summary", 2)}
                </section>
                <section className="panel">
                  <h2>Case study</h2>
                  {item("question", "The question", 2)}
                  {item("process", "My approach", 4)}
                  {item("result", "Outcome", 3)}
                  {item(
                    "github",
                    "Source code link",
                    undefined,
                    "https://github.com/…",
                    1000,
                  )}
                  {item(
                    "demo",
                    "Live demo or project link",
                    undefined,
                    "https://…",
                    1000,
                  )}
                </section>
                <section className="panel">
                  <h2>Project gallery</h2>
                  <p>
                    Add up to 12 screenshots or photos. Visitors can open them
                    inside the project.
                  </p>
                  {p.gallery.map((src, i) => (
                    <Media
                      key={src + i}
                      {...media}
                      value={src}
                      title={"Image " + (i + 1)}
                      update={(url) =>
                        project({
                          gallery: p.gallery
                            .map((v, j) => (i === j ? url : v))
                            .filter(Boolean),
                        })
                      }
                    />
                  ))}
                  {p.gallery.length < 12 && (
                    <Media
                      {...media}
                      title="Add gallery image"
                      value=""
                      update={(url) =>
                        project({ gallery: [...p.gallery, url] })
                      }
                    />
                  )}
                </section>
                <button
                  className="pill solid"
                  onClick={() => {
                    if (validate()) go("Projects");
                  }}
                >
                  Done editing
                </button>
              </>
            ))}
          {section === "Skills" && (
            <>
              <section className="panel">
                {field(
                  "skillStrip",
                  "Tools under the introduction, separated by commas",
                  undefined,
                  "Leave blank to hide",
                  320,
                )}
                <Toggle
                  label="Show skills section"
                  active={d.showSkills}
                  change={(showSkills) => patch({ showSkills })}
                />
                {field("skillsTitle", "Section title")}
              </section>
              <Repeat
                ask={ask}
                name="skill"
                values={d.skills}
                change={(skills) => patch({ skills })}
              />
            </>
          )}
          {section === "About" && (
            <>
              <section className="panel">
                <Toggle
                  label="Show about section"
                  active={d.showAbout}
                  change={(showAbout) => patch({ showAbout })}
                />
                <Media
                  {...media}
                  title="About photo"
                  value={d.aboutPhoto}
                  update={(aboutPhoto) => patch({ aboutPhoto })}
                  reset="/files/office.webp"
                />
                {field("aboutTitle", "Section title")}
                {field("about", "Biography", 7)}
              </section>
              <h2 className="subhead">Education & credentials</h2>
              <Repeat
                ask={ask}
                name="credential"
                values={d.education}
                change={(education) => patch({ education })}
              />
            </>
          )}
          {section === "Contact" && (
            <section className="panel">
              {field("talk", "Contact button and heading")}
              {field("contact", "Contact message", 3)}
              {field(
                "email",
                "Public email address",
                undefined,
                "name@example.com",
                240,
              )}
              {field(
                "linkedin",
                "LinkedIn profile",
                undefined,
                "https://www.linkedin.com/in/…",
                1000,
              )}
              {field(
                "github",
                "GitHub profile",
                undefined,
                "https://github.com/…",
                1000,
              )}
              <p>
                Leave a profile link or email blank to hide it. These details
                are visible to your site’s audience.
              </p>
            </section>
          )}
          {section === "Design" && (
            <section className="panel">
              {field("brand", "Logo initials", undefined, "MS", 5)}
              {field("workTitle", "Projects heading")}
              <h2>Accent color</h2>
              <div className="swatches">
                {(Object.keys(palette) as PortfolioData["accent"][]).map(
                  (color) => (
                    <button
                      key={color}
                      aria-pressed={d.accent === color}
                      onClick={() => patch({ accent: color })}
                    >
                      <span style={{ background: palette[color][0] }}>
                        {d.accent === color && <Check size={20} />}
                      </span>
                      {color}
                    </button>
                  ),
                )}
              </div>
              <p>
                Preview shows your changes on desktop and mobile. Visitors can
                switch between light and dark mode.
              </p>
            </section>
          )}
          <p className="help-note">
            Your session lasts one hour. Save a draft before leaving. Publishing
            updates the portfolio for its current audience. On Vercel, visitors
            see the published version.
          </p>
        </main>
      </div>
      {(notice || error) && (
        <div role="status" className={"toast" + (error ? " error" : "")}>
          {error || notice}
          <button
            aria-label="Dismiss"
            onClick={() => {
              notify("");
              report("");
            }}
          >
            <X size={18} />
          </button>
        </div>
      )}
      {confirmation && (
        <dialog
          ref={(node) => {
            if (node && !node.open) node.showModal();
          }}
          onCancel={() => setConfirmation(null)}
          className="ask"
          aria-label="Confirm change"
        >
          <p>{confirmation.message}</p>
          <div className="inline">
            <button
              className="pill secondary"
              onClick={() => setConfirmation(null)}
            >
              Cancel
            </button>
            <button
              className="pill solid"
              onClick={() => {
                confirmation.action();
                setConfirmation(null);
              }}
            >
              Confirm
            </button>
          </div>
        </dialog>
      )}
      {busy && (
        <div className="blocking" role="status">
          <span>{busy}</span>
        </div>
      )}
      {preview && <PreviewPane data={d} close={() => setPreview(false)} />}
    </div>
  );
}
