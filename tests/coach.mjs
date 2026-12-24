// Run the real route and SDKs against simulated HTTP responses. No network or keys.
import { registerHooks } from "node:module";
import assert from "node:assert/strict";
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only")
      return {
        url: "data:text/javascript,export default {}",
        shortCircuit: true,
      };
    if (
      ["../../../lib/openai", "../../tools", "../../feedback"].includes(
        specifier,
      )
    )
      return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const user = crypto.randomUUID(),
  project = crypto.randomUUID(),
  revision = crypto.randomUUID();
Object.assign(process.env, {
  NEXT_PUBLIC_SUPABASE_URL: "https://test.invalid",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  OPENAI_API_KEY: "mock",
  AI_BETA_USER_IDS: user,
  AI_COACH_ENABLED: "false",
});
const { tools } = await import("../app/tools.ts");
const { POST } = await import("../app/api/coach/route.ts");
let section = tools[0].slug,
  mode = "",
  calls = 0,
  reservations = 0;
const prompts = [];
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  if (url.host === "test.invalid") {
    assert.equal(request.headers.get("authorization"), "Bearer test");
    if (url.pathname === "/auth/v1/user")
      return Response.json({
        id: mode === "outsider" ? crypto.randomUUID() : user,
        email_confirmed_at: "confirmed",
        is_anonymous: mode === "guest",
      });
    if (url.pathname === "/rest/v1/ef_projects") {
      for (const [key, value] of Object.entries({
        id: project,
        revision,
        owner_id: user,
      }))
        assert.equal(url.searchParams.get(key), "eq." + value);
      if (request.method === "PATCH") {
        const body = await request.json();
        assert.notEqual(body.revision, revision);
        assert.deepEqual(body.notes.other, ["private"]);
        assert.equal(body.notes["coach:" + section][2], "Test coaching");
        if (mode === "conflict")
          return Response.json({ message: "private" }, { status: 406 });
        return Response.json({ revision: body.revision });
      }
      const answers =
        mode === "large"
          ? ["a".repeat(4000), "b".repeat(4000), "c"]
          : ["pets", "busy owners", "dog walking"];
      const row = {
        notes: {
          settings: ["private"],
          [section]: answers,
          other: ["private"],
        },
      };
      return Response.json(
        mode === "stale"
          ? []
          : request.headers.get("accept")?.includes("object")
            ? row
            : [row],
      );
    }
    if (url.pathname === "/rest/v1/rpc/ef_reserve_coaching") {
      reservations++;
      return Response.json(mode !== "limit");
    }
  }
  if (url.hostname === "api.openai.com" && url.pathname === "/v1/responses") {
    calls++;
    const body = await request.json();
    prompts.push(body);
    if (mode === "failure")
      return Response.json({ error: { message: "private" } }, { status: 500 });
    return Response.json({
      object: "response",
      status: "completed",
      output: [
        {
          type: "message",
          content: [{ type: "output_text", text: "Test coaching" }],
        },
      ],
    });
  }
  throw Error("Unexpected request");
};
async function check(expected, scenario = "") {
  mode = scenario;
  const res = await POST(
    new Request(
      `https://example.invalid/api/coach?project=${project}&revision=${revision}&section=${section}`,
      {
        method: "POST",
        headers: mode === "missing" ? {} : { Authorization: "Bearer test" },
      },
    ),
  );
  assert.equal(
    res.status,
    expected,
    scenario + " " + section + " " + res.status,
  );
  const { message, revision: next, savedAt } = await res.json();
  if (expected === 200) {
    if (scenario === "conflict") assert.equal(next, undefined);
    else {
      assert.ok(next);
      assert.ok(Date.parse(savedAt));
    }
  }
  assert.ok(!message.includes("private"));
  if (expected === 200) assert.equal(message, "Test coaching");
}
await check(503);
process.env.AI_COACH_ENABLED = "true";
await check(401, "missing");
await check(403, "outsider");
await check(403, "guest");
await check(409, "stale");
await check(422, "large");
section = "settings";
await check(400);
assert.equal(reservations, 0);
section = tools[0].slug;
await check(429, "limit");
assert.equal(calls, 0);
await check(503, "failure");
assert.equal(calls, 1);
for (const tool of tools) {
  section = tool.slug;
  await check(200);
  const body = prompts.at(-1);
  assert.equal(body.store, false);
  assert.ok(body.instructions.includes(tool.title));
  assert.deepEqual(
    JSON.parse(body.input),
    tool.questions.map((question, i) => ({
      question,
      answer: ["pets", "busy owners", "dog walking"][i],
    })),
  );
}
assert.equal(calls, 7);
await check(200, "conflict");
const { readFeedback, packFeedback, updateAnswers } =
  await import("../app/feedback.ts");
const text = "á🐕".repeat(2500);
const notes = {
  "coach:idea-lab": packFeedback(text, new Date().toISOString()),
  "idea-lab": ["one"],
};
assert.equal(readFeedback(notes, "idea-lab").text, text);
for (const section of ["settings", "idea-lab"])
  assert.equal(
    readFeedback(updateAnswers(notes, section, ["one"]), "idea-lab").stale,
    false,
  );
assert.equal(
  readFeedback(updateAnswers(notes, "idea-lab", ["changed"]), "idea-lab").stale,
  true,
);
assert.equal(readFeedback(notes, "idea-lab").stale, false);
console.log("Saved coaching, revision conflicts and stale answers passed");
console.log(
  "AI access, stale revisions, limits, provider failure and all six worksheet prompts passed",
);
