import type { Tiktoken } from "js-tiktoken/lite";

// Counts tokens in the browser, so pasted prompts never leave the visitor's machine.
// shortcut: this is OpenAI's o200k tokenizer, used as a stand-in for every provider. Real counts
// differ by roughly 10 to 20 percent between model families. Good enough to pick the right order
// of magnitude; the UI says so. Upgrade to per-provider counting if accuracy becomes the complaint.
// The 2 MB vocabulary is loaded on first use, never with the page.
let encoder: Promise<Tiktoken> | null = null;

function load(): Promise<Tiktoken> {
  encoder ??= (async () => {
    const [{ Tiktoken }, ranks] = await Promise.all([import("js-tiktoken/lite"), import("js-tiktoken/ranks/o200k_base")]);
    return new Tiktoken(ranks.default);
  })();
  return encoder;
}

export const MAX_SAMPLE_CHARS = 200_000;

export async function countTokens(text: string): Promise<number> {
  if (!text) return 0;
  // Bound the work: a pasted novel should not freeze the tab.
  return (await load()).encode(text.slice(0, MAX_SAMPLE_CHARS), "all").length;
}
