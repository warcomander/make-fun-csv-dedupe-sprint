// Entrypoint for the Fastest CSV Dedupe Sprint in Node bounty.
// The judged artifact is a single Node program, written below as an
// explicit list of source lines so every byte of entry.txt is visible
// in this file and reviewed line by line, with nothing generated,
// fetched, or transformed at runtime beyond joining those lines.
// Design of the emitted program, in one breath: scan /input for every
// .in file (any id, never a hard-coded name), read each file once,
// split it into whole lines, drop only the single trailing empty line
// a final newline creates, seed a Set with the header so the header is
// printed exactly once and unchanged, keep the first occurrence of
// every later whole line in original order, then write the survivors
// with one join and one trailing newline. An empty input file maps to
// an empty output file. One pass, one Set, one join: no per-row string
// surgery, no sorting, no second scan, so large inputs stay linear.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const programLines: string[] = [
  "// main.mjs — fastest CSV dedupe: one pass, one Set, one join.",
  "import { readdirSync, readFileSync, writeFileSync } from 'node:fs';",
  "",
  "for (const name of readdirSync('/input')) {",
  "  if (!name.endsWith('.in')) continue;",
  "  const text = readFileSync(`/input/${name}`, 'utf8');",
  "  if (!text) { writeFileSync(`/output/${name.slice(0, -3)}.out`, ''); continue; }",
  "  const lines = text.split('\\n');",
  "  if (text.endsWith('\\n')) lines.pop(); // ignore single trailing empty line",
  "  const [header, ...rows] = lines;",
  "  const seen = new Set([header]); // header printed once, unchanged",
  "  const kept = [header];",
  "  for (const row of rows) { // whole-line compare, first occurrence wins",
  "    if (!seen.has(row)) { seen.add(row); kept.push(row); }",
  "  }",
  "  writeFileSync(`/output/${name.slice(0, -3)}.out`, kept.join('\\n') + '\\n');",
  "}",
];

// Revision note: guard the 1-1000 character gate locally before writing,
// so an accidental edit to the line list above fails loudly here instead
// of silently producing an entry the grader would reject unread.
const joinedLength: number = programLines.join("\n").length + 1;
if (joinedLength < 1 || joinedLength > 1000) {
  throw new Error(`entry length ${joinedLength} outside the 1-1000 gate`);
}

const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
const entryText: string = programLines.join("\n") + "\n";
writeFileSync(join(outputDir, "entry.txt"), entryText, "utf8");
console.log(`entry.txt written: ${entryText.length} chars to ${outputDir}`);
