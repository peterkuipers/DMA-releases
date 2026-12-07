# Release notes

## 2026-12-07-3 — live-try release (the player always sees what DMA does)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `7e2dbc39`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-07-2:
- Every screen that shows something running says in one sentence what DMA does now, what it waits on and what comes
  next, in one colour set: doing (blue, the only one with a spinner), waiting on the game, waiting on you, done, stopped.
- After a restart: a spinner with the step it is on ("Reading the island…", "Reading the star…", "Taking up …"); no
  clock and no "2/4".
- A countdown is shown only to a time the game itself gives (a landing, a barracks finishing); no count-up clocks.
- The troops page says what training it waits for and when the game says it is ready; the updater says which file it
  writes or what it waits for.
