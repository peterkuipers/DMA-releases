# Release notes

## 2026-12-06-8 — live-try release (old transports no longer hold generals)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `ffd9f416`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-06-7:
- A general transport is completed as soon as its generals are seen at their destination with no task, also after a
  restart; generals that came home long ago are no longer held by an old transport.
- When a run waits for a general that another open transport holds, the run overview names that transport.
