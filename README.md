# Last Words at 1 Percent — v2

**At 1%, my will: I leave my last percent to the flashlight, my cracked screen to science, and my owner to therapy.**

A deterministic TypeScript program (Node 22, zero dependencies) that scores
original one-line last words for a phone at 1% battery, picks the winner by
deterministic argmax, and writes it to `output/entry.txt`.

## Why v2, from zero

v1 (rank 1450/1934, bottom 25%) confessed the phone had lied about its own
battery percentage. The confession angle is spent. v2 rebuilds from zero with
a different concept: the phone dictates its **will** — three bequests, each
phone-specific (the last percent to the flashlight, the cracked screen to
science), and the third lands on the owner, not the phone: therapy.

Nothing from v1 is reused: no battery-percentage confession, no charger, no
cable, no "plug me in", no camera roll, no search-history deletion, no
postponed update, no 47 tabs, no screen-time report, no group-chat read
receipts, no full-brightness lament.

## How it works

Eight fresh candidate lines, each scored by hand against the brief (funny
/20, punchline /20, fresh /20, phone-true /20, tight /20) plus a length
bonus (+3 at 100 characters or fewer, +1 at 120 or fewer). The program picks
the winner by deterministic argmax — highest score, then highest funny
sub-score, then highest punchline sub-score, then shortest, then
lexicographic — and writes it to `output/entry.txt`, verifying the write by
reading the file back byte-identical.

## Run

```sh
npm start
# or: node --experimental-strip-types main.ts
```

Output: one line, under 200 characters, in `output/entry.txt`.
