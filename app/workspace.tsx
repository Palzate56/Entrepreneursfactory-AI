"use client";
import { useWorksheetSave } from "./use-worksheet-save";
import { BusinessPlan } from "./business-plan";
import { updateAnswers, feedbackKey, packFeedback } from "./feedback";
import { useEffect, useState } from "react";
import {
  db,
  guest,
  deleteProject,
  loadProjects,
  write,
  type Project,
  type Notes,
} from "./projects";
import { Coach } from "./coach";
import { Account } from "./account";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Layers,
  Settings,
  ArrowUpRight,
  ArrowLeft,
  LayoutDashboard,
  Menu,
  X,
  Save,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
  Clock,
} from "lucide-react";
import { tools } from "./tools";
export function Header() {
  const path = usePathname();
  const [open, toggle] = useState(false);
  return (
    <header>
      <div className="wrap flex items-center justify-between">
        <Link href="/" onClick={() => toggle(false)} className="logo">
          <Layers />
          EntrepreneursFactory <span>AI</span>
        </Link>
        <nav className={open ? "show" : ""}>
          {[
            ["/", "Home"],
            ["/#tools", "Tools"],
            ["/settings", "Settings"],
          ].map(([href, title]) => (
            <Link
              onClick={() => toggle(false)}
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              {title}
            </Link>
          ))}
        </nav>
        <Link className="btn" href="/dashboard" onClick={() => toggle(false)}>
          <LayoutDashboard />
          Dashboard
        </Link>
        <button
          className="mobile"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Cards({ notes }: { notes?: Notes }) {
  return (
    <div className="cards">
      {tools.map(({ slug, title, icon: Icon, color, description }) => {
        const count = notes?.[slug]?.filter((x) => x.trim()).length || 0;
        return (
          <Link href={"/" + slug} key={slug} className="panel card">
            <div className="flex items-center justify-between">
              <i style={{ color }}>
                <Icon />
              </i>
              <ArrowUpRight size={21} />
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
            {notes && (
              <b>
                {count === 3
                  ? "Complete"
                  : count
                    ? count + " of 3 answered"
                    : "Start worksheet"}
              </b>
            )}
          </Link>
        );
      })}
    </div>
  );
}
export function Workspace({ section }: { section: string }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  useEffect(() => {
    if (!db) {
      queueMicrotask(() => setUser({ id: "", email: "" }));
      return;
    }
    const { data } = db.auth.onAuthStateChange((_, session) =>
      setUser({ id: session?.user.id || "", email: session?.user.email || "" }),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  if (!user) return <main className="wrap section">Loading workspace…</main>;
  return (
    <Projects
      key={user.id}
      section={section}
      owner={user.id}
      email={user.email}
    />
  );
}
function Projects({
  section,
  owner,
  email,
}: {
  section: string;
  owner: string;
  email: string;
}) {
  const [rows, setRows] = useState<Project[] | null>(null);
  const [id, setId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const selection = "ef-selected-" + owner;
  function choose(value: string) {
    setId(value);
    try {
      sessionStorage.setItem(selection, value);
    } catch {}
  }
  useEffect(() => {
    let active = true;
    loadProjects(owner)
      .then((data) => {
        if (!active) return;
        try {
          setId(sessionStorage.getItem(selection) || "");
        } catch {}
        setRows(data);
      })
      .catch(() => {
        if (active)
          setError(
            "Unable to load projects. Check your connection or storage and reload.",
          );
      });
    return () => {
      active = false;
    };
  }, [owner, selection]);
  if (!rows)
    return (
      <main className="wrap section">
        {error || "Loading workspace…"}
        {error && <Account email={email} />}
      </main>
    );
  const project = rows.find((p) => p.id === id) || rows[0];
  const notes = project?.notes || {};
  async function add(data: Notes) {
    setBusy(true);
    setError("");
    try {
      const row = await write(owner, data);
      setRows((old) => [...(old || []), row]);
      choose(row.id);
    } catch (err) {
      setError(
        err && typeof err === "object" && "code" in err && err.code === "P0050"
          ? "Your account has reached the 50-project limit."
          : "Could not create this project. Check your connection and browser storage.",
      );
    } finally {
      setBusy(false);
    }
  }
  const manager = (
    <div className="my-6">
      {!owner && db && (
        <p className="mb-2">
          Guest mode · Projects are saved in this browser only.
        </p>
      )}
      <Account email={email} />
      {project && (
        <label className="block mt-4">
          Current project
          <select
            className="block w-full max-w-md border border-gray-300 rounded-lg p-3 mt-2"
            disabled={busy}
            value={project.id}
            onChange={(e) => choose(e.target.value)}
          >
            {rows.map((r, i) => (
              <option key={r.id} value={r.id}>
                {i + 1}. {r.notes.settings?.[1] || "My business"}
              </option>
            ))}
          </select>
        </label>
      )}
      {project && (
        <button
          type="button"
          className="mt-3 text-red-700 underline"
          disabled={busy}
          onClick={async () => {
            const name = project.notes.settings?.[1] || "My business";
            if (
              !window.confirm(
                `Permanently delete “${name}” and all its answers from ${owner ? "your account" : "this browser"}? This cannot be undone.`,
              )
            )
              return;
            setBusy(true);
            setError("");
            try {
              await deleteProject(owner, project);
              const remaining = rows.filter((row) => row.id !== project.id);
              setRows(remaining);
              choose(remaining[0]?.id || "");
            } catch {
              setError(
                "Could not delete this project. Reload to check for newer changes.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          Delete current project
        </button>
      )}
      <details open={!project} className="mt-4">
        <summary className="cursor-pointer font-semibold text-violet-700">
          + New project
        </summary>
        <form
          className="max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const name = String(new FormData(form).get("name")).trim();
            if (name) {
              void add({ settings: ["", name] });
              form.reset();
            }
          }}
        >
          <label>
            Business name
            <input name="name" maxLength={60} required pattern={".*\\S.*"} />
          </label>
          <button disabled={busy} className="btn">
            Create project
          </button>
        </form>
      </details>
      {owner && <ImportGuest add={add} busy={busy} />}
      <span role="alert">{error}</span>
    </div>
  );
  if (!project)
    return (
      <main className="wrap section editor">
        <h2>Start your first project</h2>
        {manager}
      </main>
    );
  if (section === "dashboard") {
    const done = tools.filter(
      (t) => notes[t.slug]?.filter((x) => x.trim()).length === 3,
    );
    const next = tools.find((t) => !done.includes(t));
    return (
      <main className="wrap section">
        <div className="flex justify-between items-center">
          <b>Dashboard</b>
          <Link href="/settings" aria-label="Settings">
            <Settings />
          </Link>
        </div>
        <h2>Welcome{notes.settings?.[0] ? ", " + notes.settings[0] : ""}!</h2>
        <p>
          {notes.settings?.[1] || "Your business"} · {done.length} of 6
          worksheets complete
        </p>
        {manager}
        <progress
          value={done.length}
          max={6}
          aria-label="Completed worksheets"
        />
        {next && (
          <Link className="btn" href={"/" + next.slug}>
            Next up · {next.title}
          </Link>
        )}
        <BusinessPlan key={project.id} notes={notes} />
        <Cards notes={notes} />
      </main>
    );
  }
  return (
    <Editor
      key={project.id + ":" + section}
      section={section}
      notes={notes}
      project={project}
      cloud={!!owner}
      onFeedback={(message, date, revision) =>
        setRows((old) =>
          old!.map((p) =>
            p.id === project.id && p.revision === project.revision
              ? {
                  ...p,
                  revision,
                  notes: {
                    ...p.notes,
                    [feedbackKey(section)]: packFeedback(message, date),
                  },
                }
              : p,
          ),
        )
      }
      save={async (values) => {
        const row = await write(
          owner,
          {
            ...updateAnswers(notes, section, values),
            ["saved:" + section]: [new Date().toISOString()],
          },
          project,
        );
        setRows((old) => old!.map((p) => (p.id === row.id ? row : p)));
      }}
    />
  );
}
function Editor({
  onFeedback,
  project,
  section,
  notes,
  save,
  cloud,
}: {
  onFeedback: (message: string, date: string, revision: string) => void;
  project: Project;
  cloud: boolean;
  save: (v: string[]) => Promise<void>;
  section: string;
  notes: Notes;
}) {
  const tool = tools.find((t) => t.slug === section);
  const fields = tool?.questions || ["Your first name", "Business name"];
  const [reviewing, setReviewing] = useState(false);
  const { phase, dirty, change, draft, submit, setComposing } =
    useWorksheetSave(
      fields.map((_, i) => notes[section]?.[i] ?? ""),
      save,
      reviewing,
    );
  const last = Date.parse(notes["saved:" + section]?.[0] ?? "");
  const saving = phase === "saving";
  const failed = phase === "failed" || phase === "conflict";
  const StatusIcon = saving
    ? LoaderCircle
    : failed
      ? AlertCircle
      : phase === "saved"
        ? CheckCircle2
        : Clock;
  const message = {
    idle: "Autosave on",
    dirty: "Unsaved changes",
    saving: "Saving…",
    saved: cloud
      ? "Saved successfully to your account"
      : "Saved successfully in this browser",
    failed:
      "Save failed. Check your connection or browser storage and try again.",
    conflict:
      "Save failed. This project changed or was deleted. Copy your answers before reloading.",
  }[phase];
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    function checkLink(event: MouseEvent) {
      if (
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element && event.target.closest("a[href]");
      if (
        link &&
        !window.confirm("Leave this page? Unsaved answers may be lost.")
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", checkLink, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", checkLink, true);
    };
  }, [dirty]);
  const Icon = tool?.icon || Settings;
  return (
    <main className="wrap section editor">
      <Link className="flex gap-2 items-center mb-7" href="/dashboard">
        <ArrowLeft size={17} /> Dashboard
      </Link>
      <i style={{ color: tool?.color || "#6941ec" }}>
        <Icon />
      </i>
      <h2>{tool?.title || "Settings"}</h2>
      <p>{tool?.description || "Personalize your dashboard."}</p>
      <form
        className="panel"
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {fields.map((field, idx) => {
          const props = {
            name: String(idx),
            disabled: reviewing,
            value: draft[idx],
            onChange: (
              event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
            ) => change(idx, event.target.value),
          };
          return (
            <label key={field}>
              {field}
              {tool ? (
                <textarea {...props} rows={3} maxLength={5000} />
              ) : (
                <input {...props} maxLength={60} />
              )}
            </label>
          );
        })}
        <div className="save-controls">
          <button
            type="submit"
            disabled={reviewing || saving || phase === "conflict"}
            className="btn"
          >
            <Save />
            {saving
              ? "Saving…"
              : phase === "failed"
                ? "Try again"
                : tool
                  ? "Save worksheet"
                  : "Save settings"}
          </button>
          <div
            className="save-status"
            data-phase={phase}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <StatusIcon
              size={19}
              aria-hidden="true"
              className={saving ? "animate-spin" : ""}
            />
            <div>
              <strong>{message}</strong>
              {Number.isFinite(last) && (
                <small>
                  Last saved ·{" "}
                  <time dateTime={new Date(last).toISOString()}>
                    {new Date(last).toLocaleString()}
                  </time>
                </small>
              )}
            </div>
          </div>
        </div>
      </form>
      {tool && cloud && (
        <Coach
          section={section}
          project={project}
          dirty={dirty}
          busy={reviewing}
          setBusy={setReviewing}
          onFeedback={onFeedback}
        />
      )}
      <p>
        {notes.settings?.[1] || "My business"} · Autosaves after you pause
        typing.{" "}
        {cloud
          ? "Saves to your account."
          : "Your work stays in this browser only."}
      </p>
    </main>
  );
}
function ImportGuest({
  add,
  busy,
}: {
  add: (data: Notes) => Promise<void>;
  busy: boolean;
}) {
  const [items, setItems] = useState<Project[]>([]);
  return (
    <details
      className="mt-3"
      onToggle={(e) => {
        if (e.currentTarget.open)
          try {
            setItems(guest().filter((p) => Object.keys(p.notes).length));
          } catch {
            setItems([]);
          }
      }}
    >
      <summary className="cursor-pointer">
        Copy a guest project to my account
      </summary>
      <p>
        {items.length
          ? "Only copy your own projects. The original stays on this device."
          : "No saved guest projects available."}
      </p>
      {items.map((p, i) => (
        <button
          key={p.id}
          disabled={busy}
          className="btn secondary mt-2"
          onClick={() => add(p.notes)}
        >
          Copy {p.notes.settings?.[1] || "project " + (i + 1)}
        </button>
      ))}
    </details>
  );
}
