"use client";
import { useSpanish } from "./language";

import { useState } from "react";
import { readFeedback } from "./feedback";
import { Sparkles } from "lucide-react";
import { db, type Project } from "./projects";

export function Coach({
  project,
  dirty,
  busy,
  setBusy,
  onFeedback,
  section,
}: {
  project: Project;
  dirty: boolean;
  busy: boolean;
  setBusy: (v: boolean) => void;
  onFeedback: (message: string, date: string, revision: string) => void;
  section: string;
}) {
  const es = useSpanish();
  const saved = readFeedback(project.notes, section);
  const enabled = process.env.NEXT_PUBLIC_SHOW_COACH === "true";
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  if (!enabled && !saved) return null;
  async function review() {
    setBusy(true);
    setError("");
    try {
      const token = (await db?.auth.getSession())?.data.session?.access_token;
      if (!token) {
        setError("Sign in again to request feedback.");
        return;
      }
      const query = new URLSearchParams({
        project: project.id,
        revision: project.revision,
        section,
      });
      const response = await fetch("/api/coach?" + query, {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      });
      const { message, savedAt, revision } = await response.json();
      if (response.ok) {
        if (savedAt && revision) {
          onFeedback(message, savedAt, revision);
          setFeedback("");
        } else setFeedback(message);
      } else setError(message);
    } catch {
      setError("Unable to reach the coach. Check your connection.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <aside
      className="panel mt-6 bg-violet-50/60"
      aria-label={es ? "Asesor de IA" : "AI coach"}
    >
      <h3 className="flex items-center gap-2 font-semibold text-violet-800">
        <Sparkles size={19} />{" "}
        {es ? "Asesor de IA · Beta privada" : "AI coach · Private beta"}
      </h3>
      {saved && (
        <div className="mt-4">
          <p className="text-sm font-semibold">
            {es ? "Guardado en tu cuenta ·" : "Saved to your account ·"}{" "}
            {new Date(saved.date).toLocaleString(es ? "es" : "en")}
          </p>
          {(saved.stale || dirty) && (
            <p className="text-sm text-amber-900">
              {es
                ? "Basado en respuestas anteriores. Revísalo antes de usarlo."
                : "Based on earlier answers. Review before using."}
            </p>
          )}
          <div className="my-3 whitespace-pre-wrap break-words">
            {saved.text}
          </div>
        </div>
      )}
      {enabled && (
        <>
          <p className="my-3 text-sm">
            {es
              ? "Envía las tres respuestas guardadas a OpenAI. Omite los datos sensibles. Tienes cinco intentos al día. Las recomendaciones nuevas reemplazan las anteriores de esta ficha."
              : "Send this worksheet’s three saved answers to OpenAI. Leave out sensitive information. Five attempts per day. New feedback replaces the previous response for this worksheet."}
          </p>
          {dirty ? (
            <p>
              {es
                ? "Guarda los cambios para solicitar recomendaciones de IA."
                : "Save your changes to request AI feedback."}
            </p>
          ) : (
            <button
              className="btn"
              disabled={busy}
              type="button"
              onClick={review}
            >
              {busy
                ? es
                  ? "Revisando tus respuestas…"
                  : "Reviewing your answers…"
                : saved
                  ? es
                    ? "Actualizar recomendaciones de IA"
                    : "Refresh AI feedback"
                  : es
                    ? "Obtener recomendaciones de IA"
                    : "Get AI feedback"}
            </button>
          )}
        </>
      )}
      <div role="status">
        {feedback && (
          <div className="mt-4 whitespace-pre-wrap break-words">
            <strong>
              {es
                ? "No se pudo guardar esta respuesta. Cópiala antes de salir y recarga la página para ver los cambios."
                : "Could not save this response. Copy it before leaving, then reload to check for changes."}
            </strong>
            <p>{feedback}</p>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3">
          {error}
        </p>
      )}
    </aside>
  );
}
