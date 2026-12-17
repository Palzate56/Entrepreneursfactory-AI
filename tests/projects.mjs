import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite(),
  a = crypto.randomUUID(),
  b = crypto.randomUUID();
await db.exec(
  `create role anon; create role authenticated; create schema auth; grant usage on schema auth to authenticated;
create table auth.users(id uuid primary key); insert into auth.users values ('${a}'),('${b}');
create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;` +
    fs.readFileSync("supabase/migrations/202612160001_projects.sql", "utf8"),
);
await db.exec(
  fs.readFileSync(
    "supabase/migrations/202612160002_project_limits.sql",
    "utf8",
  ),
);
const q = (s) => db.query(s);
const denied = (s) => assert.rejects(q(s), { code: "42501" });
await q("set role anon");
await denied("select * from ef_projects");
await denied("insert into ef_projects(notes) values ('{}')");
await db.exec(`set role authenticated;set test.uid='${a}'`);
const row = (
  await q("insert into ef_projects(notes) values ('{}') returning *")
).rows[0];
assert.equal(row.owner_id, a);
const save = `update ef_projects set notes='{"settings":["A"]}',revision=gen_random_uuid() where id='${row.id}' and revision='${row.revision}' returning *`;
assert.equal((await q(save)).rows.length, 1);
assert.equal((await q(save)).rows.length, 0);
await assert.rejects(q("update ef_projects set notes='{}'"), { code: "23514" });
for (const notes of [
  { settings: 1 },
  { a: [null] },
  { a: ["x".repeat(5001)] },
  [],
]) {
  await assert.rejects(
    db.query("insert into ef_projects(notes) values ($1)", [
      JSON.stringify(notes),
    ]),
    { code: "23514" },
  );
}
await denied(`update ef_projects set owner_id='${b}'`);
await q(`set test.uid='${b}'`);
assert.equal((await q("select * from ef_projects")).rows.length, 0);
assert.equal(
  (await q("update ef_projects set notes='{}' returning *")).rows.length,
  0,
);
await denied(`insert into ef_projects(owner_id,notes) values ('${a}','{}')`);
assert.equal((await q("delete from ef_projects returning *")).rows.length, 0);
await q(
  "insert into ef_projects(notes) select '{}' from generate_series(1,50)",
);
await assert.rejects(q("insert into ef_projects(notes) values ('{}')"), {
  code: "P0050",
});
await q(`set test.uid='${a}'`);
assert.equal(
  (
    await q(
      `delete from ef_projects where revision='${row.revision}' returning *`,
    )
  ).rows.length,
  0,
);
assert.equal((await q("delete from ef_projects returning *")).rows.length, 1);
await q("reset role");
await q(`delete from auth.users where id='${b}'`);
assert.equal((await q("select * from ef_projects")).rows.length, 0);
console.log(
  "Project policies, validation, quota, revisions and cascade passed",
);
await db.close();
