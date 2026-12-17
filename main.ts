// Works on My Machine — a one-line confession, not a troubleshooting guide.
//
// How the joke is built, piece by piece:
//
// 1. The clock does the first job. 11:58 p.m. tells the reader, before any
//    technical detail arrives, that whoever wrote this README was tired,
//    out of time, and in no mood to reproduce anything anywhere else.
// 2. The program ran exactly once, and not even on the narrator's own
//    computer. It ran on Priya's laptop, which makes the famous phrase
//    "works on my machine" a small, cowardly lie from the very start:
//    it is not my machine, and "works" is doing a lot of heavy lifting
//    for a single lucky run.
// 3. Two props make Priya's laptop impossible to recreate. A folder
//    literally named 'final_v2_REAL' says the filesystem is a pile of
//    hopeful copies nobody dares to clean up. A cat asleep on the warm
//    keyboard says the one working environment is currently occupied,
//    and disturbing it has consequences no stack trace can describe.
// 4. The real blocker is embarrassingly human: a password. The narrator
//    could presumably ask Priya, or move the cat, and get back in. The
//    confession is that neither felt worth it at two minutes to midnight.
// 5. The punchline borrows a software term and spends it on manners.
//    A "breaking change" normally means an update that ruins things for
//    everyone downstream. Here it means waking a sleeping colleague or
//    her cat. That mismatch is the twist: the README phrase was never
//    documentation, it was the narrator quietly choosing politeness
//    (and sleep) over proof, then dressing that choice up as a status.
//
// So the line answers the brief directly — why does the README only say
// "works on my machine"? Because the one machine it worked on was
// borrowed, chaotic, cat-guarded, and locked behind a password the
// narrator was too considerate, or too tired, to go and ask for.

import { accessSync, constants, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The finished line, kept as one literal so what ships is exactly what
// was judged: scene first, confession in the middle, semver joke last.
const ENTRY_LINE =
  "At 11:58 p.m. it ran once on Priya's laptop, where 'final_v2_REAL' is a folder and her cat was asleep on the warm keyboard; I wrote 'works on my machine' because waking either of them for the password felt like a breaking change.";

// The gate for this competition: entry.txt must be UTF-8 text holding
// between 1 and 280 characters. Check before writing anything, so a
// bad line fails loudly here instead of failing quietly at judging.
function checkGate(line: string): void {
  const characterCount = [...line].length;
  if (characterCount < 1 || characterCount > 280) {
    throw new Error(`entry line is ${characterCount} characters; gate allows 1-280`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line with no line breaks");
  }
  const roundTripped = Buffer.from(line, "utf8").toString("utf8");
  if (roundTripped !== line) {
    throw new Error("entry line does not survive a UTF-8 round trip");
  }
}

// Pick where entry.txt goes, safest option first:
//   1. MAKEFUN_OUTPUT_DIR, when the runner tells us explicitly.
//   2. The shared /output directory, only if it already exists and
//      this process can actually write into it.
//   3. A local output/ folder beside this file, so running the entry
//      by hand still produces the artifact somewhere predictable.
// The chosen directory is created if needed and never deleted.
function resolveOutputDir(): string {
  const fromEnvironment = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  if (fromEnvironment) {
    return fromEnvironment;
  }
  if (existsSync("/output")) {
    try {
      accessSync("/output", constants.W_OK);
      return "/output";
    } catch {
      // /output exists but is not writable for us; fall through to local.
    }
  }
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

function main(): void {
  checkGate(ENTRY_LINE);
  const outputDir = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });
  const entryPath = join(outputDir, "entry.txt");
  // No trailing newline: the file is the line itself, nothing around it,
  // so the character count the gate sees is the count we checked above.
  writeFileSync(entryPath, ENTRY_LINE, "utf8");
  // Read it back and compare byte for byte. If the disk, an encoding
  // surprise, or a stray newline changed anything, fail now while the
  // person running this can still see why.
  const writtenBack = readFileSync(entryPath, "utf8");
  if (writtenBack !== ENTRY_LINE) {
    throw new Error(`entry.txt at ${entryPath} does not match the intended line`);
  }
  checkGate(writtenBack);
  console.log(`wrote ${[...ENTRY_LINE].length} characters to ${entryPath}`);
}

main();
