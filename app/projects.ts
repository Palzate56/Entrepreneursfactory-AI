import { createClient } from "@supabase/supabase-js";
export const privateBeta = process.env.NEXT_PUBLIC_PRIVATE_BETA === "true";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db =
  typeof window !== "undefined" && url && key?.startsWith("sb_publishable_")
    ? createClient(url, key)
    : null;
export type Notes = Record<string, string[]>;
export type Project = { id: string; notes: Notes; revision: string };
const storage = "efai-projects-v2";
function valid(notes: Notes) {
  return (
    notes &&
    typeof notes === "object" &&
    !Array.isArray(notes) &&
    Object.values(notes).every(
      (a) => Array.isArray(a) && a.every((x) => typeof x === "string"),
    )
  );
}
export function guest(): Project[] {
  const saved = localStorage.getItem(storage);
  const rows =
    saved === null
      ? [
          {
            id: "original",
            revision: "initial",
            notes: JSON.parse(localStorage.getItem("efai-v1") || "{}"),
          },
        ]
      : JSON.parse(saved);
  if (!Array.isArray(rows) || !rows.every((r) => valid(r.notes))) throw Error();
  return rows;
}
const columns = "id,notes,revision";
export async function loadProjects(owner: string) {
  if (!owner) return guest();
  const projects: Project[] = [];
  const pageSize = 10;
  while (true) {
    const { data, error } = await db!
      .from("ef_projects")
      .select(columns)
      .eq("owner_id", owner)
      .order("created_at")
      .order("id")
      .range(projects.length, projects.length + pageSize - 1);
    if (error || !data.every((r) => valid(r.notes))) throw Error();
    projects.push(...data);
    if (data.length < pageSize) return projects;
  }
}
export async function deleteProject(owner: string, project: Project) {
  if (owner) {
    const { error } = await db!
      .from("ef_projects")
      .delete()
      .eq("owner_id", owner)
      .eq("id", project.id)
      .eq("revision", project.revision)
      .select("id")
      .single();
    if (error) throw error;
    return;
  }
  const rows = guest();
  const index = rows.findIndex(
    (p) => p.id === project.id && p.revision === project.revision,
  );
  if (index < 0) throw Error();
  rows.splice(index, 1);
  localStorage.setItem(storage, JSON.stringify(rows));
  if (project.id === "original") localStorage.removeItem("efai-v1");
}
export async function write(
  owner: string,
  notes: Notes,
  current?: Project,
): Promise<Project> {
  const revision = crypto.randomUUID();
  if (owner) {
    const table = db!.from("ef_projects");
    const query = current
      ? table
          .update({ notes, revision })
          .eq("id", current.id)
          .eq("revision", current.revision)
      : table.insert({ notes });
    const { data, error } = await query.select(columns).single();
    if (error) throw error;
    return data;
  }
  const rows = guest();
  const row = { id: current?.id || crypto.randomUUID(), notes, revision };
  if (current) {
    const index = rows.findIndex(
      (p) => p.id === current.id && p.revision === current.revision,
    );
    if (index < 0)
      throw Object.assign(new Error("Stale project"), { code: "PGRST116" });
    rows[index] = row;
  } else rows.push(row);
  localStorage.setItem(storage, JSON.stringify(rows));
  return row;
}
