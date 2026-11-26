// Last Out of Office: The AI That Went Barista
// make.fun entry — program/v1, node22.
//
// The program writes exactly ONE out-of-office auto-reply line to
// <MAKEFUN_OUTPUT_DIR>/entry.txt (default /output/entry.txt).
// The line is fixed and deterministic: no clock, no randomness, no network,
// no input files. It only ever writes to the output directory, never into
// the repository.
//
// The line itself is composed from named parts so each beat of the joke is
// visible: the inbox framing, the machine voice, the resignation pivot, and
// the closer that turns a model habit (the context window) into a coffee
// counter. Nothing here explains the joke; the line just lands it.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The gate allows 1..280 characters. The line below is far inside that
// band on purpose: a cold-read joke wants to be short.
const MAX_CHARS = 280;

// --- The line, beat by beat -----------------------------------------------

// 1. Inbox framing: reads like a reply a real inbox would actually send.
const FRAMING = "Thank you for your email.";

// 2. Machine voice: the classic refusal template, repurposed as a goodbye.
const VOICE = "As an AI language model, I can no longer help with that";

// 3. The pivot: the resignation itself.
const PIVOT = "I have resigned to become a barista";

// 4. The closer: a model habit turned into coffee-shop furniture — the
//    context window is now the counter.
const CLOSER = "my context window is now the counter";

function composeLine(): string {
  // One line, four beats, joined with the punctuation a real auto-reply
  // would use: period, em dash, comma.
  return `${FRAMING} ${VOICE} \u2014 ${PIVOT}, and ${CLOSER}.`;
}

function validateLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry line must not be blank");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(
      `entry line is ${line.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (/\r|\n/.test(line)) {
    throw new Error("entry line must be a single line");
  }
  // No control characters: the gate reads the file as plain UTF-8 text.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry line must not contain control characters");
  }
}

function outputDir(): string {
  // The grader sets MAKEFUN_OUTPUT_DIR to the /output mount; locally we
  // test with MAKEFUN_OUTPUT_DIR=out. Default matches the harness.
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function main(): void {
  const line = composeLine();
  // Determinism self-check: composing twice must give the same bytes.
  // (The line is a constant, but this fails loudly if anyone ever makes
  // composition depend on anything that can vary between runs.)
  if (composeLine() !== line) {
    throw new Error("entry line is not deterministic");
  }
  validateLine(line);

  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  // No trailing newline: the file holds exactly the line, byte for byte,
  // so the gate's character count is the line's character count.
  writeFileSync(target, line, "utf8");

  console.log(`wrote ${target} (${line.length} characters)`);
  console.log(line);
}

main();
