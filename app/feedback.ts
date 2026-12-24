import type { Notes } from "./projects";

// Keep each field compatible with the existing string-array project schema.
export function feedbackKey(section: string) {
  return "coach:" + section;
}
export function packFeedback(text: string, date: string) {
  return [date, "current", ...(text.match(/[\s\S]{1,4000}/gu) ?? [])];
}
export function readFeedback(notes: Notes, section: string) {
  const [date, state, ...chunks] = notes[feedbackKey(section)] || [];
  if (!date || !Number.isFinite(Date.parse(date)) || !chunks.length)
    return null;
  return { date, stale: state !== "current", text: chunks.join("") };
}
export function updateAnswers(
  notes: Notes,
  section: string,
  values: string[],
): Notes {
  const updated = { ...notes, [section]: values };
  const key = feedbackKey(section);
  if (notes[key] && JSON.stringify(notes[section]) !== JSON.stringify(values)) {
    const [date, , ...chunks] = notes[key];
    updated[key] = [date, "stale", ...chunks];
  }
  return updated;
}
