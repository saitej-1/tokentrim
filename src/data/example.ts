import type { WorkloadLine } from "@/lib/engine";

// The example from the brief: a support bot on a GPT-4-class model plus a nightly tagging job.
export const EXAMPLE_DESCRIPTION =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

export const EXAMPLE_LINES: { label: string; line: WorkloadLine }[] = [
  {
    label: "Support bot",
    line: {
      modelId: "gpt-4o",
      requestsPerMonth: 40_000,
      inputTokens: 2500,
      outputTokens: 350,
      task: "chat",
      quality: "good",
      cachedPrefixShare: 0.6,
      batchableShare: 0,
    },
  },
  {
    label: "Nightly ticket tagging",
    line: {
      modelId: "gpt-4o",
      requestsPerMonth: 200_000,
      inputTokens: 500,
      outputTokens: 30,
      task: "classification",
      quality: "cheapest",
      cachedPrefixShare: 0.2,
      batchableShare: 1,
    },
  },
];
