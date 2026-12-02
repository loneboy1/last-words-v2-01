// Last-words writer v2 for "Last Words at 1 Percent" (make.fun).
// Writes one line of under 200 characters to
// $MAKEFUN_OUTPUT_DIR/entry.txt: the funniest last words a phone could
// say as its battery hits 1%.
// Deterministic: no clock, no randomness, no network, no unordered iteration.
// Node 22, zero dependencies, erasable TypeScript only.
//
// v1 (rank 1450/1934, bottom 25%) confessed the phone had lied about its
// own battery percentage. The confession angle is spent: v2 rebuilds from
// zero with a different concept entirely. The judge (a comedy editor)
// compares lines two at a time, weighing the laugh first: the line must be
// a phone's last words at 1%, land a real punchline on the first read,
// feel fresh rather than a recycled charger joke, and grow out of what a
// phone actually is and knows.
//
// The v2 winner is a different angle entirely: the phone dictates its
// WILL. Three bequests, each phone-specific (the last percent goes to the
// flashlight, the cracked screen to science), and the third lands on the
// owner, not the phone: therapy. Only a phone could leave its screen to
// science, and the escalation is the punchline.
//
// The scorer below mirrors that brief in the same order. Each candidate
// carries its rubric sub-scores (funny /20, punchline /20, fresh /20,
// phone-true /20, tight /20), scored by hand against the brief; the
// program adds the length bonus (+3 at 100 characters or fewer, +1 at 120
// or fewer) and picks the winner by deterministic argmax: highest score,
// then highest funny sub-score, then highest punchline sub-score, then
// shortest, then lexicographic. The funny-first tie-break is deliberate:
// the brief weighs the laugh first, so when two lines tie on total the
// funnier one must win before the shorter one does — length is a
// tie-breaker of last resort, not a proxy for funniness.
//
// NOTHING from v1 is reused here: no battery-percentage confession, no
// charger, no cable, no "plug me in", no camera roll, no search-history
// deletion, no postponed update, no 47 tabs, no screen-time report, no
// group-chat read receipts, no full-brightness lament. Every line below
// was written fresh for this rebuild.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------- candidates
// Every line is one line of under 200 characters, written for this entry.

interface Rubric {
  funny: number; // /20 — funniest last words a phone could say at 1%
  punchline: number; // /20 — real punchline, lands on the first read
  fresh: number; // /20 — fresh, not a recycled charger joke
  phoneTrue: number; // /20 — grows out of what a phone is and knows
  tight: number; // /20 — tight, every word earns its place
}

interface Scored {
  text: string;
  rubric: Rubric;
}

const CANDIDATES: Scored[] = [
  // The winner. A will with three phone-specific bequests: the last
  // percent to the flashlight, the cracked screen to science, and the
  // owner to therapy. The third bequest is the turn — the joke lands on
  // the owner, not the phone — and every bequest could only come from a
  // phone. About 119 characters.
  {
    text: "At 1%, my will: I leave my last percent to the flashlight, my cracked screen to science, and my owner to therapy.",
    rubric: { funny: 20, punchline: 20, fresh: 20, phoneTrue: 19, tight: 19 },
  },
  // The attention confession: the phone drained itself on purpose because
  // 1% is the only time the owner holds it gently. Strong and phone-true,
  // but the setup is longer and the turn is one clause.
  {
    text: "At 1%, I admit it: I drained myself on purpose. It is the only time you ever hold me gently and whisper, please don't die.",
    rubric: { funny: 19, punchline: 19, fresh: 19, phoneTrue: 19, tight: 18 },
  },
  // The 2 a.m. wisdom: the "quick check" was never quick. Relatable and
  // tight, but the turn is a shared shrug rather than a surprise.
  {
    text: "At 1%, my final wisdom: the 'quick check' at 2 a.m. was never quick, and we both knew it.",
    rubric: { funny: 18, punchline: 17, fresh: 18, phoneTrue: 19, tight: 19 },
  },
  // The password confession: the phone has been embarrassed for its owner
  // since 2019. Specific and phone-true (it stores the passwords), but
  // "password123" is a familiar joke on its own.
  {
    text: "At 1%, I must confess: your password is 'password123', and I have been embarrassed for you since 2019.",
    rubric: { funny: 18, punchline: 18, fresh: 17, phoneTrue: 18, tight: 18 },
  },
  // The spite survival: three hours at 1%, alive out of spite and
  // low-power mode. Funny voice, but the closer ("tell my apps I tried")
  // is a shrug rather than a turn.
  {
    text: "I've been at 1% for three hours. I stayed alive out of spite and low-power mode. Tell my apps I tried.",
    rubric: { funny: 18, punchline: 17, fresh: 18, phoneTrue: 19, tight: 18 },
  },
  // The autocorrect amnesty: the phone spends its last percent fixing
  // every "ducking" it ever let slide. Specific and phone-true, but the
  // autocorrect joke is a well-worn lane.
  {
    text: "One percent left, and I'm spending it fixing every 'ducking' I ever let slide. You swore. I know. Goodbye.",
    rubric: { funny: 18, punchline: 18, fresh: 17, phoneTrue: 18, tight: 17 },
  },
  // The meta death: the phone dies mid-sentence, spending its last
  // percent on the sentence about spending its last percent. Clever and
  // tight, but the laugh is a smile rather than a hit.
  {
    text: "My final words were going to be beautiful, but I spent my last percent on this sentence instead.",
    rubric: { funny: 17, punchline: 18, fresh: 18, phoneTrue: 17, tight: 19 },
  },
  // The secret caretaker: the phone set the 6 a.m. alarm itself. Warm and
  // phone-true, but the turn is one gentle clause and the "I confess"
  // framing echoes the spent v1 angle.
  {
    text: "At 1%, I confess: your 6 a.m. alarm was never set by you. I set it. Somebody had to care.",
    rubric: { funny: 17, punchline: 16, fresh: 17, phoneTrue: 19, tight: 18 },
  },
];

// ---------------------------------------------------------------- selection
function score(c: Scored): number {
  const r = c.rubric;
  const base = r.funny + r.punchline + r.fresh + r.phoneTrue + r.tight;
  const len = c.text.length;
  const bonus = len <= 100 ? 3 : len <= 120 ? 1 : 0;
  return base + bonus;
}

function pickWinner(cands: Scored[]): Scored {
  let best = cands[0];
  for (const c of cands.slice(1)) {
    const s = score(c);
    const bs = score(best);
    if (s > bs) best = c;
    else if (s === bs) {
      // Tied on total: the laugh decides first (brief weighs the laugh
      // first), then the punchline, and only then the shorter line.
      if (c.rubric.funny > best.rubric.funny) best = c;
      else if (c.rubric.funny === best.rubric.funny && c.rubric.punchline > best.rubric.punchline) best = c;
      else if (c.rubric.funny === best.rubric.funny && c.rubric.punchline === best.rubric.punchline) {
        if (c.text.length < best.text.length) best = c;
        else if (c.text.length === best.text.length && c.text < best.text) best = c;
      }
    }
  }
  return best;
}

// ---------------------------------------------------------------- main
function main(): void {
  const winner = pickWinner(CANDIDATES);
  // Gate self-check: 1 to under 200 characters, not only whitespace, one line.
  if (winner.text.length < 1 || winner.text.length >= 200 || winner.text.trim().length === 0) {
    throw new Error(`winner length ${winner.text.length} outside gate 1-199`);
  }
  if (winner.text.includes("\n")) {
    throw new Error("winner is not a single line");
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.text, "utf8");
  // Round-trip verification: read the file back and throw unless it is
  // byte-identical to the text that was written.
  const back = readFileSync(outPath, "utf8");
  if (back !== winner.text) {
    throw new Error("round-trip verification failed: entry.txt differs from winner text");
  }
  console.log(`winner (${score(winner)} pts, ${winner.text.length} chars):`);
  console.log(winner.text);
}

main();

