"use client";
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
    <aside className="panel mt-6 bg-violet-50/60" aria-label="AI coach">
      <h3 className="flex items-center gap-2 font-semibold text-violet-800">
        <Sparkles size={19} /> AI coach · Private beta
      </h3>
      {saved && (
        <div className="mt-4">
          <p className="text-sm font-semibold">
            Saved to your account · {new Date(saved.date).toLocaleString()}
          </p>
          {(saved.stale || dirty) && (
            <p className="text-sm text-amber-900">
              Based on earlier answers. Review before using.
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
            Send this worksheet’s three saved answers to OpenAI. Leave out
            sensitive information. Five attempts per day. New feedback replaces
            the previous response for this worksheet.
          </p>
          {dirty ? (
            <p>Save your changes to request AI feedback.</p>
          ) : (
            <button
              className="btn"
              disabled={busy}
              type="button"
              onClick={review}
            >
              {busy
                ? "Reviewing your answers…"
                : saved
                  ? "Refresh AI feedback"
                  : "Get AI feedback"}
            </button>
          )}
        </>
      )}
      <div role="status">
        {feedback && (
          <div className="mt-4 whitespace-pre-wrap break-words">
            <strong>
              Could not save this response. Copy it before leaving, then reload
              to check for changes.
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
