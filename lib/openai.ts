import "server-only";
import OpenAI from "openai";
export function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OpenAI has not been configured.");
  return new OpenAI({ apiKey });
}
