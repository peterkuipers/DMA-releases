# Release notes

## 2026-12-06-11 — live-try release (waits on facts, phase strip, sets through the Mundane)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `dabeda11`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-06-10:
- Every wait in an adventure run ends on what the game shows, not on a clock. A time limit is only a notice to the
  player; nothing is given up or retried just because time passed.
- Loading a set works like the Mundane: a general that already holds its load (the Mundane's green check) is not loaded
  again, and when the whole set is green the troops of every general in it count as loaded.
- Generals' troops are read from the client's own army data, the same data the Mundane uses.
- A phase strip right of Run / Stop (and on the home console) shows the 5 phases at a glance: not started, busy,
  waiting (hover for what on), done, or stopped.
- After a restart the run shows the phase it is really in, taken from what already happened in the adventure.
- The updater says in plain words when an installation was cut by a restart: which release runs, and that nothing is lost.
