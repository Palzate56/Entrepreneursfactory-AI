"use client";
import { useSyncExternalStore, useState } from "react";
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
type Notes = Record<string, string[]>;
const storageKey = "efai-v1";
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
function read() {
  try {
    return localStorage.getItem(storageKey) || "{}";
  } catch {
    return "";
  }
}
function parse(raw: string): Notes | null {
  try {
    const obj = JSON.parse(raw);
    if (
      obj &&
      typeof obj === "object" &&
      !Array.isArray(obj) &&
      Object.values(obj).every(
        (v) => Array.isArray(v) && v.every((x) => typeof x === "string"),
      )
    )
      return obj;
  } catch {}
  return null;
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
  const raw = useSyncExternalStore(subscribe, read, () => null);
  if (raw === null)
    return <main className="wrap section">Loading workspace…</main>;
  const notes = parse(raw);
  if (!notes)
    return (
      <main className="wrap section">
        Saved work is unavailable. Check your browser’s storage settings and
        reload.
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
        <Cards notes={notes} />
      </main>
    );
  }
  return <Editor section={section} notes={notes} />;
}
function Editor({ section, notes }: { section: string; notes: Notes }) {
  const tool = tools.find((t) => t.slug === section);
  const fields = tool?.questions || ["Your first name", "Business name"];
  const [status, setStatus] = useState("");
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
        onChange={() => setStatus("Unsaved changes")}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const latest = parse(read());
          if (latest)
            try {
              latest[section] = fields.map((_, idx) =>
                String(data.get(String(idx))).trim(),
              );
              localStorage.setItem(storageKey, JSON.stringify(latest));
              window.dispatchEvent(new Event("storage"));
              setStatus("Saved in this browser");
              return;
            } catch {}
          setStatus("Could not save. Check browser storage.");
        }}
      >
        {fields.map((field, idx) => {
          const props = {
            name: String(idx),
            defaultValue: notes[section]?.[idx] || "",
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
        <div className="flex items-center gap-4 flex-wrap">
          <button className="btn">
            <Save />
            {tool ? "Save worksheet" : "Save settings"}
          </button>
          <span role="status">{status}</span>
        </div>
      </form>
      <p>Save before leaving. Your work stays in this browser only.</p>
    </main>
  );
}
