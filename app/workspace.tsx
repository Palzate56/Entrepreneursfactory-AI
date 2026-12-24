"use client";
import { useSpanish, LanguagePicker } from "./language";

import { useWorksheetSave } from "./use-worksheet-save";
import { BusinessPlan } from "./business-plan";
import { updateAnswers, feedbackKey, packFeedback } from "./feedback";
import { useEffect, useState } from "react";
import {
  db,
  privateBeta,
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
import { Overview } from "./overview";
import { tools as englishTools, spanishTools } from "./tools";
export function Header() {
  const es = useSpanish();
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
            ["/", es ? "Inicio" : "Home"],
            ["/#tools", es ? "Herramientas" : "Tools"],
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
          <LanguagePicker />
        </nav>
        <Link className="btn" href="/dashboard" onClick={() => toggle(false)}>
          <LayoutDashboard />
          {es ? "Panel" : "Dashboard"}
        </Link>
        <button
          className="mobile"
          aria-label={es ? "Abrir o cerrar menú" : "Toggle navigation"}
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
  const es = useSpanish();
  const tools = es ? spanishTools : englishTools;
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
                  ? es
                    ? "Completa"
                    : "Complete"
                  : count
                    ? count + (es ? " de 3 respuestas" : " of 3 answered")
                    : es
                      ? "Comenzar ficha"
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
  const es = useSpanish();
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
  if (!user)
    return (
      <main className="wrap section">
        {es ? "Cargando…" : "Loading workspace…"}
      </main>
    );
  if (privateBeta && !user.id)
    return (
      <main className="wrap section editor">
        <h2>{es ? "Beta privada" : "Private beta"}</h2>
        {db ? (
          <Account email="" />
        ) : (
          <p role="alert">
            {es ? "Acceso no disponible." : "Sign-in unavailable."}
          </p>
        )}
      </main>
    );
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
  const es = useSpanish();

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
        {error || (es ? "Cargando…" : "Loading workspace…")}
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
          {es
            ? "Modo invitado · Los proyectos se guardan solo en este navegador."
            : "Guest mode · Projects are saved in this browser only."}
        </p>
      )}
      <Account email={email} />
      {project && (
        <label className="block mt-4">
          {es ? "Proyecto actual" : "Current project"}
          <select
            className="block w-full max-w-md border border-gray-300 rounded-lg p-3 mt-2"
            disabled={busy}
            value={project.id}
            onChange={(e) => choose(e.target.value)}
          >
            {rows.map((r, i) => (
              <option key={r.id} value={r.id}>
                {i + 1}.{" "}
                {r.notes.settings?.[1] || (es ? "Mi negocio" : "My business")}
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
            const name =
              project.notes.settings?.[1] ||
              (es ? "Mi negocio" : "My business");
            if (
              !window.confirm(
                es
                  ? `¿Quieres eliminar “${name}” y todas sus respuestas de ${owner ? "tu cuenta" : "este navegador"}? Esta acción es irreversible.`
                  : `Permanently delete “${name}” and all its answers from ${owner ? "your account" : "this browser"}? This cannot be undone.`,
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
          {es ? "Eliminar proyecto actual" : "Delete current project"}
        </button>
      )}
      <details open={!project} className="mt-4">
        <summary className="cursor-pointer font-semibold text-violet-700">
          {es ? "+ Nuevo proyecto" : "+ New project"}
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
            {es
              ? "Nombre del negocio"
              : es
                ? "Nombre del negocio"
                : "Business name"}
            <input name="name" maxLength={60} required pattern={".*\\S.*"} />
          </label>
          <button disabled={busy} className="btn">
            {es ? "Crear proyecto" : "Create project"}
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
        <h2>{es ? "Crea tu primer proyecto" : "Start your first project"}</h2>
        {manager}
      </main>
    );
  if (section === "dashboard") {
    return (
      <main className="wrap section">
        <div className="flex justify-between items-center">
          <b>{es ? "Panel" : "Dashboard"}</b>
          <Link href="/settings" aria-label={es ? "Ajustes" : "Settings"}>
            <Settings />
          </Link>
        </div>
        <h2>
          {es ? "¡Hola" : "Welcome"}
          {notes.settings?.[0] ? ", " + notes.settings[0] : ""}!
        </h2>
        <p>{notes.settings?.[1] || (es ? "Tu negocio" : "Your business")}</p>
        {manager}
        <Overview
          key={"overview:" + project.id}
          notes={notes}
          cloud={!!owner}
        />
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
  const es = useSpanish();
  const tools = es ? spanishTools : englishTools;
  const tool = tools.find((t) => t.slug === section);
  const fields = tool?.questions || [
    es ? "Tu nombre" : "Your first name",
    es ? "Nombre del negocio" : "Business name",
  ];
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
    idle: es ? "Guardado automático activo" : "Autosave on",
    dirty: es ? "Cambios sin guardar" : "Unsaved changes",
    saving: es ? "Guardando…" : "Saving…",
    saved: cloud
      ? es
        ? "Guardado en tu cuenta"
        : "Saved successfully to your account"
      : es
        ? "Guardado en este navegador"
        : "Saved successfully in this browser",
    failed: es
      ? "No se pudo guardar. Revisa la conexión o el almacenamiento del navegador e inténtalo de nuevo."
      : "Save failed. Check your connection or browser storage and try again.",
    conflict: es
      ? "No se pudo guardar. El proyecto cambió o se eliminó. Copia tus respuestas antes de recargar."
      : "Save failed. This project changed or was deleted. Copy your answers before reloading.",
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
        !window.confirm(
          es
            ? "¿Salir de la página? Podrías perder las respuestas sin guardar."
            : "Leave this page? Unsaved answers may be lost.",
        )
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
  }, [dirty, es]);
  const Icon = tool?.icon || Settings;
  return (
    <main className="wrap section editor">
      <Link className="flex gap-2 items-center mb-7" href="/dashboard">
        <ArrowLeft size={17} /> {es ? "Panel" : "Dashboard"}
      </Link>
      <i style={{ color: tool?.color || "#6941ec" }}>
        <Icon />
      </i>
      <h2>{tool?.title || "Settings"}</h2>
      <p>
        {tool?.description ||
          (es ? "Personaliza tu panel." : "Personalize your dashboard.")}
      </p>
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
            <label key={idx}>
              {field}
              {tool ? (
                <textarea
                  id={"answer-" + idx}
                  autoFocus={window.location.hash === "#answer-" + idx}
                  {...props}
                  rows={3}
                  maxLength={5000}
                />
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
              ? es
                ? "Guardando…"
                : "Saving…"
              : phase === "failed"
                ? es
                  ? "Reintentar"
                  : "Try again"
                : tool
                  ? es
                    ? "Guardar ficha"
                    : "Save worksheet"
                  : es
                    ? "Guardar ajustes"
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
                  {es ? "Último guardado ·" : "Last saved ·"}{" "}
                  <time dateTime={new Date(last).toISOString()}>
                    {new Date(last).toLocaleString(es ? "es" : "en")}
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
        {notes.settings?.[1] || (es ? "Mi negocio" : "My business")} ·{" "}
        {es
          ? "Se guarda automáticamente cuando dejas de escribir."
          : "Autosaves after you pause typing."}{" "}
        {cloud
          ? es
            ? "Se guarda en tu cuenta."
            : "Saves to your account."
          : es
            ? "Tu trabajo queda solo en este navegador."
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
  const es = useSpanish();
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
        {es
          ? "Copiar un proyecto de invitado a mi cuenta"
          : "Copy a guest project to my account"}
      </summary>
      <p>
        {items.length
          ? es
            ? "Copia solo tus proyectos. El original permanece en este dispositivo."
            : "Only copy your own projects. The original stays on this device."
          : es
            ? "No hay proyectos de invitado guardados."
            : "No saved guest projects available."}
      </p>
      {items.map((p, i) => (
        <button
          key={p.id}
          disabled={busy}
          className="btn secondary mt-2"
          onClick={() => add(p.notes)}
        >
          {es ? "Copiar " : "Copy "}
          {p.notes.settings?.[1] || (es ? "proyecto " : "project ") + (i + 1)}
        </button>
      ))}
    </details>
  );
}
