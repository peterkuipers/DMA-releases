/*
 * 000_dma_updater.js — the DMA release updater (Application layer) 0.5.9
 * Based on Wim's (Freque2000) installer / updater 0.1.0 and its Node self-check (Discord #test-corner, msg
 *   1576506690260701184, 2026-11-29; copied as docs/04-testing/feedback/1576506690260701184-000_dma_updater.js.txt and
 *   -updater.test.js.txt). His design, his zip reader, CRC check, plan, staged install, backup, restore and "keep my own"
 *   are the base of this module; thank you, Wim.
 * 0.5.9 (2027-01-01, ADR 0156, design review conditions 1 and 2; [impl]): ONE ISLAND INSTALLS. The userscripts, the release record, its backups and the cases of the record belong to one transaction book, that of
 *   the island whose documents stand next to the client. Started on another island of the same client the updater runs no agenda and touches no record; its window says from which island DMA is updated, for all.
 *   Unit: tests/unit/island-places.test.js. Integration: tests/integration/two-islands-one-client.test.js.
 * 0.5.8 (2026-12-12, the author: a button by the update to look things up, with search; design approved 2026-12-12 18:29 UTC,
 *   CLAUDE.md rule 7): the DMA Update window's footer offers "Manual..." beside Check now when the manual window is loaded
 *   (root.DMA_Manual, user_dma_manual.js 0.1.0); a click opens it. Nothing else changes; the updater stays loadable without it.
 *   Unit: tests/unit/dma-manual.test.js (the footer holds the button only with the window loaded).
 *   Integration: tests/integration/dma-manual-pack.test.js.
 * 0.5.7 (2026-12-12, change-set B58 developer build D1; the author 2026-12-11 12:04 UTC: "Als het gaat om de executie dan
 *   hoort het in de WIS"): the installer's own restart hold is no ARS clause any more but AR34's work instruction WIS-34-EX-1.
 *   The comments and the two declaration texts (declareInstall) name WIS-34-EX-1 instead of the retired
 *   restart-hold clause of ARS-34-04. No act, order or check changes. Unit: the declaration of an install names WIS-34-EX-1 and no retired
 *   clause. Integration: the conformance gate C4 finds no retired clause in the updater (drift entry removed).
 * 0.5.6 (2026-12-08, author's client 2026-12-07: "the installation of 2026-12-07-2 was interrupted (a restart came in between)
 *   and is closed. You are running 2026-12-07-2" while -2 had installed and ran fine; a defect, no model change): the notice of
 *   0.5.4 fired for every adopted promised installation (heldAdopted) past its 15 min, without reading whether the release had
 *   in fact arrived - a restart after the files were written but before TK34/da was recorded left the case promised in the
 *   book. Now reachedTarget(o) reads the running release (DFS-91) and the installed stamp (DFS-83): when either is the
 *   installation's release the install completed - the case still ends by D-REL-GIVE-UP at its limit (the model's only end for
 *   an adopted promise), but quietly: no notice, not noted as failed (R-REL-NOT-FAILED), and the player reads "<name> is
 *   installed - nothing to do." The notice fires only when neither the running release nor the installed files are the target.
 *   Unit: tests/unit/dma-updater.test.js 16.5b (the false notice reproduced: running = target, no notice, not failed) and 16.5
 *   (kept). Integration: tests/integration/dma-updater-install.test.js (16) (a restart after a completed install: no notice; a
 *   restart mid-install with the old release running: the notice).
 * 0.5.5 (2026-12-07, author 02:34 Berlin, UI change asked for every screen; the CX principle docs/01-architecture/cx-player-status.md,
 *   ADR 0118): the dialog's activity line says in one sentence what the updater does now - "Checking for a new release…",
 *   "Downloading <file>…", "Installing <release>: writing <file>…" with a turning ring while it works (blue), "Waiting: <the reason>"
 *   in amber when an installation is postponed - in the console's status colours; "unpacked 3 / 12" (a bare fraction) is gone.
 *   Display only (msg texts and render); no act, fact or rule changes. Unit: tests/unit/dma-updater.test.js (kept, all sections) and
 *   tests/unit/console-cx-status.test.js (the updater's line: statusLine). Integration: tests/integration/dma-updater-install.test.js.
 * 0.5.4 (2026-12-06, author's live try: a restart cut the installation of 2026-12-06-9 after its pack was accepted; the record
 *   lost its handle, the case was adopted and given up past its 15 min with "is given up - dma-update.json was lost while it was
 *   promised", which read as an alarm while 2026-12-06-10 installed fine afterwards): the notice says in plain words what happened,
 *   which release runs, that nothing is lost and nothing needs doing (display only, no model change). Unit:
 *   tests/unit/dma-updater.test.js 16.5. Integration: tests/integration/dma-updater-install.test.js (11).
 * 0.5.3 (2026-12-06, author's live try: after a hand install of 2026-12-06-4 the open installation of the same release showed in
 *   red "ended declined ... R-REL-NOT-OLDER"): the decline stays (ARS-34-02.T4, no model change), but when the installed release
 *   IS the requested one the player reads "<name> is already installed - nothing to do." (not an error) and it is not noted as
 *   a failed installation. Unit: tests/unit/dma-updater.test.js (as before; display only). Integration: the author's client.
 * 0.5.2 (2026-12-06, author's live try: install postponed "not on his home island" while he was home; a defect, no model change):
 *   ARS-34-02.T2 D-REL-NOT-NOW reads where the player is; DMA_Control.atHome() is also false while DMA's own visit hold is set
 *   (an adventure run visiting its island), so a visit hold with the game on the home zone no longer counts as away. The reason
 *   for the player is plain: "you are not on your home island - it installs by itself once you are home".
 *   Unit: tests/unit/dma-updater.test.js (7: a visit hold at home does not defer; away still does). Integration: the author's
 *   client installs 2026-12-06-3 at home during a resumed run.
 * 0.5.1 (2026-11-30, code review docs/04-testing/code-review/2026-11-30-f3-f1-delta.md, CR-F1-1 and CR-F1-2; B33d-Q1 ... Q3
 *   answered yes by the author). No clause, fact or transaction kind changes. CR-F1-1: a release stamp that exists but cannot
 *   be read or does not parse is the means state "the installed release stamp cannot be read": installed() answers none and
 *   the installed release is unknown (DFS-97) - never the release record's release - so nothing is offered or installed
 *   automatically and ARS-34-02.T4 declines an update; the dialog says so. CR-F1-2: installing a pack without a stamp (published
 *   before B33d) backs up and removes an existing stamp (planFiles), so no older stamp is left naming another release; after
 *   TK34/ac a stamp that does not name the installed release is shown.
 *   Unit expectation: tests/unit/dma-updater.test.js section 19 (an unreadable and a damaged stamp beside a record naming an
 *   older release: unknown, the label says the stamp cannot be read, no TK34 in mode install; a pack without a stamp puts the
 *   old stamp in the remove list, a stamped pack does not).
 *   Integration expectation: tests/integration/dma-updater-install.test.js section 15 (unchanged; the stamped pack path).
 * 0.5.0 (2026-11-30, change-set B33d, backbone v3.52, docs/05-ontology/dma/changesets/B33d-release-name.md; UAT 2026-11-30
 *   F1; author instruction 1 of 2026-11-30: "the pack carries its own release name and sha. The updater offers only a newer
 *   release, never an older or a merely different one."). The author's questions B33d-Q1 ... Q3 are taken as the modeller's
 *   recommended answers, each in one place: REL_ORDER / newer() (Q3: newer = the release name order; Q1: the same name is
 *   never newer) and UNKNOWN_MAY_INSTALL (Q2: an unknown installed release is never updated automatically; Install stays the
 *   player's click, with a warning).
 *     DFS-83 the installed release: the release the installed release stamp names (userscripts/000_dma_release.js, written
 *       into every pack by build/build.js 0.1.5; parseStamp is the one reader, build.js checks its stamp with it), read at
 *       DMA's start, after every TK34/ac and by ARS-34-02.T4; the release record (the latest accepted installation) only when
 *       no stamp is installed. DFS-91 the running release: root.DMA_RELEASE as loaded at the start (the stamp sorts and loads
 *       before this module), else the installed release at the start; DFS-84 a restart is needed compares the two by name
 *       and source commit (ARS-35-05.T1's comparison; TK35 itself is not built in this module yet).
 *     DFS-96 [release] is newer than [release] (newer): the release name order, date then sequence (none = 1, -2, -3 ...).
 *     DFS-97 the installed release is unknown: DMA documents are installed (DMA_MARK, which every pack ships) and there is no
 *       installed release. DFS-82 an update is available (available, isNew): the first install (nothing of DMA), or the
 *       published release is newer than the installed one; a same name with another sha256 or commit is never available.
 *     ARS-33-03 (offer) requests and announces only when available; ARS-33-03-CLICK.T1 R-REL-CLICK allows update only when
 *       newer and install only when no installed release is known (nothing of DMA, or unknown - Q2).
 *     ARS-34-02.T4 R-REL-NOT-OLDER (new): at the request the installer reads the installed stamp again and declines an update
 *       whose release is not newer, or an install while a release is known ("<name> is not newer than the installed
 *       <name>"); R-REL-NOT-FAILED counts the decline.
 *     ARS-90-05-PTR.T1 R-REL-POINTER-VALID (restated): the pointer's name is in the release name order (else rejected: "the
 *       published pointer names no ordered release: <name>"), and its source commit, when it names one, is 40 hex digits.
 *     ARS-90-05-PACK.T3 D-REL-STAMP (new): the pack's stamp is read from the zip before anything else is unpacked and must
 *       name the release of [installation] and, when the pointer names one, its source commit; else the pack is rejected
 *       ("the pack calls itself <x>, the pointer <y>"), as D-REL-INTEGRITY (once more, then D-REL-GIVE-UP). A pack published
 *       before B33d (its pointer has no source commit) may have no stamp; a pointer with a commit needs exactly one.
 *     The period clock (B33d section 1 row 8, a defect, no model change): isoMs is the one reader of every ISO time the
 *       release record (and the restart hold file and the book's held time) holds - never Date.parse alone, which the client
 *       does not read ISO-8601 with, and never a fallback to 0 (the 1970 startedAt). An unreadable start of the pending period
 *       is the means state "record": it is not taken. A period is never taken before its start: a period due earlier (Check
 *       now, or a direct watch) revokes the pending one (AR32 allows its own) and requests a fresh one beginning now, so no
 *       period key is in the future of its own promise, and the next period begins 6 h after the start.
 *     The dialog: Installed "<name> (<commit, 8>)", "unknown - this DMA does not say which release it is" or "not installed";
 *       Latest with "update available", "up to date", "up to date - newer than the published release" or "the same release
 *       rebuilt (not offered)"; with the installed release unknown, Install with the warning "the installed release is
 *       unknown; this may be older than what you run". The menu notice only when an update is available.
 *   Unit expectation: tests/unit/dma-updater.test.js section 18 (B33d: an installed stamp 2026-11-30 and a published
 *   2026-11-27 - up to date, nothing requested in mode install, the click refused; the same name with another sha256 and
 *   commit not available; 2026-11-30-2 available and 2026-12-01 newer than 2026-11-30-9; unknown - nothing offered, the click
 *   install allowed, ARS-33-03 requests nothing; a pointer named "latest" rejected with the reason; a pack whose stamp names
 *   another release rejected before any document is written; a requested update declined by ARS-34-02.T4 after the stamp was
 *   replaced by a newer one; with Date.parse returning NaN for ISO strings, a pending period at +6 h not taken at the next
 *   tick, Check now opens one with startedAt now (not 1970) and the next one starts 6 h later).
 *   Integration expectation: tests/integration/dma-updater-install.test.js section 15 (a tester pack built by build.js 0.1.5,
 *   stamped 2026-11-30, copied by hand into a fake client folder; a published 2026-11-27 - Installed 2026-11-30, up to date, no
 *   menu notice, no TK34 in mode install; then a published 2026-11-30-2 - installed by the updater in mode install, the
 *   installed stamp reads 2026-11-30-2, a restart is needed, and after a simulated restart it is not).
 * 0.4.4 (2026-11-30, the architect's construction review docs/reviews/construction/2026-11-30-b33-build-round3.md section 3,
 *   required changes 4 and 5; tester re-test round 6 B33-T22). No clause, fact or transaction kind changes: B33a section 4 (a
 *   failed read of the means is a means state) applied to the book's own state. 0.4.3 said the clocks pause while the book is
 *   held because MEANS_WHY maps the gateway's held refusal to "book"; they did not, because while held the agenda attempts no
 *   act, so no refusal ever reached clockOn. The means state is the book's, not an act's, and bookHeldNow() tells it:
 *   while DMA_Tx.held() is true every clock the release record holds for TK32, TK33, TK34 and TK90 (eachClock: next, period,
 *   pointer, open, packs, keeping - their clock and ask) is paused on the means state "book", from DMA_Tx.status().held.since
 *   (the start of the hold; the first tick that sees it when the book gives no time; never before the clock's own start); a
 *   clock that runs again while held (another means state ended) is paused from that tick. The clock carries book: 1 while so
 *   paused. At the first tick after the book reads, those clocks run again. The held time is in pausedMs, so in data.meansMs of
 *   the act that ends the case, and I6 sees means time, not an overrun. A clock already paused on another means state stays
 *   paused on it (no time counted twice). A record that cannot be read while held is the means state "record", which already
 *   pauses (recordDown).
 *   Unit expectation: tests/unit/b33-book-held-clocks-run.test.js (moved from tests/known-failing/, header only: a TK34 whose
 *   promise is refused on a rule, the book held from the restart to +31 h, is not declined before about +54 h and its
 *   decline records meansMs of about 30 h; without the hold it is declined at +24 h); tests/unit/dma-updater.test.js (the
 *   version). Integration expectation: tests/integration/dma-updater-install.test.js section 14 (U6: the real store, policy,
 *   gateway and book 0.4.33 - a requested TK34 whose promise is refused on a rule, the book held over its 24 h answer limit:
 *   not declined while held nor at the release, declined 24 h of running time after its request with the held time as
 *   meansMs).
 * 0.4.3 (2026-11-30, the architect's construction review docs/reviews/construction/2026-11-30-b33-build-round2.md, required
 *   changes 3 and 4; tester re-test round 5 B33-T18, B33-T19). No clause, fact or transaction kind changes: section 1 applies
 *   B33a section 4 (a failed read of the means is a means state) and the gateway's rule 0.1.1 (3); section 2 applies A5.3 and R1.
 *   B33-T18, the book held (section 1): while DMA_Tx.held() is true (book 0.4.32: its file exists but cannot be read) the state
 *     of every case is unknown. bookCase, caseView and stateOf answer undefined (never null, "no case"); bookOpen answers
 *     null, so agendaBook adopts nothing and drops no handle; openInstallation keeps the record's handle (isOpenCase counts
 *     undefined as open) and, without a handle, answers "unknown" ({unknown: true}), which R-REL-ONE-OPEN counts as one open;
 *     the click is refused with "R-REL-ONE-OPEN cannot be assessed: the transaction book cannot be read"; ARS-33-03 (offer)
 *     requests nothing ("book held"); no TK32 period is requested (ARS-32-14-LIMIT.T2 cannot be assessed). MEANS_STATES.book
 *     reads "a failed read or write of the means: the transaction book could not be read or could not record the C-fact", and
 *     MEANS_WHY maps the gateway's held refusal (transaction-framework.js 0.1.3: "the transaction book cannot be read (held):
 *     ...") to it, so the clocks of TK32/33/34/90 pause while the book is held (corrected by 0.4.4: they did not - no act is
 *     attempted while held, so no refusal reaches the clocks; 0.4.4 pauses them on the book's held state itself). A held()
 *     that throws counts as held.
 *   B33-T19, no record booking beside a loaded book (section 2): bootstrap means that DMA_Tx is not loaded. With DMA_Tx loaded
 *     and no gateway or catalogue, tx books no new case in the release record: the act answers "the coordination gateway or
 *     the backbone catalogue is not loaded: ..." - the means state "not loaded" - and is postponed; caseView answers undefined
 *     for a case the record does not hold (unknown, not "no case"). The one-open rules read DMA_Tx.list without the gateway
 *     (bookOpen needs the book loaded and not held, no longer gw()); the adoption (agendaBook) still needs the gateway, whose
 *     acts the adopted case takes. A bootstrap case the record already holds stays in the record (A5.3, D-1).
 *   Unit expectation: tests/unit/dma-updater.test.js section 17 (the held book: undefined views, the handle kept, the click
 *   and ARS-33-03 refused, no period, no C-act, the installation goes on once it reads; the means texts; the catalogue missing
 *   with the book loaded: nothing booked in the record, "not loaded"), tests/unit/b33-book-held-second-installation.test.js and
 *   tests/unit/b33-catalogue-missing-record-lost-bootstrap-second.test.js (moved from tests/known-failing/; every check
 *   unchanged, the first one's set-up reads the held book's undefined as the ruling requires).
 *   Integration expectation: tests/integration/dma-updater-install.test.js section 13 (real store, policy, gateway 0.1.3 and
 *   book 0.4.32: dma-transactions.json held at a restart while TK34 is promised - the click refused, nothing requested, one
 *   installation, every case ended by a C-act once the file reads).
 * 0.4.2 (2026-11-30, change-set B33 / amendment B33a; the architect's ruling docs/reviews/construction/2026-11-30-b33-build-
 *   ruling.md, build conditions R1-R4, R6, R8, R9; tester round 4 B33-T16; code review round 3 CR-B33-24..27). No clause, fact
 *   or transaction kind changes: every ending is a clause B33/B33a already has (ruling section 1, ADR 0110 section 1, DFS-86).
 *   R1 (B33-T16) the book is the case state for every open case of TK32, TK33, TK34 and TK90, not only an open revocation:
 *     caseView/stateOf read the state from the transaction book (the record's index only for a bootstrap case, A5.3); the
 *     updater's agenda is the book's open cases of its four kinds (one DMA_Tx.list({open: true}) per tick and at the start,
 *     agendaBook). An open case without a handle in the release record (the record was lost - B3 reads a record that does not
 *     parse as empty - or its handle was dropped) is ADOPTED: its handle is rebuilt from the book's case (key, state, the
 *     C-fact data) and marked rebuilt; no C-act is booked. Its clock counts from the book's time of the C-fact of its current
 *     state, with no means time recovered (the loss of the record is no means state, B3). A pending TK32 period gets its clock
 *     at its start, as every pending period (ARS-32-14-LIMIT counts from max(the start of [period], the client start)). An
 *     adopted revocation carries the ending it belongs to (TK32 limit, TK33 ending, TK34 give-up or withdraw, TK90 ending), so
 *     its answer is followed by the rest of its clause.
 *   R2 an adopted case ends by the existing clause of its state, within its limit: TK32 ARS-32-14-LIMIT, TK33 ARS-33-14-LIMIT,
 *     TK34 requested ARS-34-14-ANSWER, TK90 requested ARS-90-14-ANSWER, TK90 promised ARS-90-04-LIMIT, declared the initiator's
 *     accept or reject, revocations as 0.4.1. A step that needs an i-fact only the lost record held has its truth clause false
 *     (never guessed) and its reason names the lost record: an adopted declared TK34 is rejected (ARS-34-05.T1: the documents
 *     of the installation, AT161, were in the record); an adopted promised TK34 is never continued (its backup stamp and commit
 *     journal were in the record) - it ends by ARS-34-04-REVOKE.T1 D-REL-GIVE-UP past its 15 min, and the player is shown that
 *     DMA did not restore documents automatically and that the backups are in dma-backup\; an adopted requested TK34 is
 *     promised only when its release (name, sha256) is the published and kept release (its pack can then be fetched by a new
 *     TK90 case), else its promise is refused with that reason and ARS-34-14-ANSWER declines it at 24 h; an adopted pack whose
 *     sha256 is not known is rejected by ARS-90-05-PACK.T1 with the reason.
 *   R3 the one-open rules read the book: DFS-86 / R-REL-ONE-OPEN (openInstallation) answers an open TK34 of the book even
 *     without its handle (a second click after a lost record is refused); ARS-32-14-LIMIT.T2 and ARS-32-10 (requestPeriod)
 *     never request a second period while one is requested in the book, and never replace a next period whose case is open
 *     (CR-B33-25, ruling section 5); ARS-90-05-PTR.T2 (requestKeeping) requests no TK33 while a keeping of that name and
 *     sha256 is open in the book.
 *   R4 an act the book did not take: when the gateway answers ok but the book's state is not the state the act leads to (or
 *     the revocation it opens or answers), the act is recorded as not booked ("the book did not take the act"), shown with the
 *     act and the book's state, and not booked again for that case until the book's state changes. It is no means state (A3):
 *     the time runs.
 *   R6 the refusal texts of TK32, TK33 and TK90: a refusal on a rule names the limit clause that ends the case and when (hh:mm,
 *     ARS-32-14-LIMIT / ARS-33-14-LIMIT / ARS-90-14-ANSWER), never "taken up again on the next tick"; a refused limit act says
 *     that clause is booked again; the means-refusal texts stay.
 *   R8 CR-B33-24: a withdraw mark of ARS-33-14-NEWER whose revoke the book does not hold (its removal write was lost) is
 *     dropped by allowWithdrawal and ARS-33-14-NEWER is re-assessed (newerDue), so the installation is taken up again; a revoke
 *     refused on a named means state sets newerDue (ADR 0110). CR-B33-25 see R3. CR-B33-26: PK33 [release] is kept is also
 *     read from TK33/ac in the book (its open set and closed list) when the record does not hold acceptedAt; no mark is
 *     written before the accept (ruling section 5). Where the book cannot answer, a second keeping case is requested (B33a
 *     B4). CR-B33-27: the record keeps the last 10 client sessions (sessions [{start, alive}]) so the live check counts a
 *     TK32 period from the client start of the session it fell in.
 *   Unit expectation: tests/unit/dma-updater.test.js section 16 (an adopted case of each of the four kinds in each state
 *   ends by its clause; a second TK34 click after a lost record is refused; a not-booked act is not repeated; CR-B33-24 /
 *   -25 / -26 each; the refusal texts), and tests/unit/b33-record-lost-orphans-book-cases.test.js and
 *   tests/unit/b33a-record-lost-book-cases-orphaned.test.js (moved from tests/known-failing/, every assertion unchanged).
 *   Integration expectation: tests/integration/dma-updater-install.test.js section 11 (real store, policy, gateway and book:
 *   dma-update.json replaced by "{" while TK34 is promised, its TK90 pack promised and the next TK32 period requested - every
 *   case in the book ends by a C-act, and only one installation is ever open).
 * 0.4.1 (2026-11-30, change-set B33 / amendment B33a; the tester's re-test round 3 docs/04-testing/2026-11-29-b33-v-model.md
 *   and the code review round 2 docs/reviews/code/2026-11-29-b33-build.md on PR #795): the error paths of 0.4.0. No clause,
 *   fact or transaction kind changes; every fix applies a clause B33/B33a already has, or ADR 0110 (a means state postpones).
 *   B33-T11 = CR-B33-13 (the book is the case state): for a case booked through the gateway the state AND the open
 *     revocation are read from the transaction book (caseView: GCAF_Transactions.state, DMA_Tx.open's revoking), never
 *     inferred from the release record's index; who answers a revocation is taken from the record when it holds it, else
 *     derived from the book (the party that did not revoke: the executor for an initiator's revocation, else the case's
 *     requester; the clause is the revocation's own; ARS-33-14-LIMIT's withdraw of the kept entry from the act's release and
 *     sha256), and answerRevocations also answers the book's open revocations of TK32/33/34/90. So a record write lost after
 *     a booked act (revoke, allow, request) leaves no case without its ending. Every handle (next, pointer, open, packs,
 *     keeping) and every ending mark (keeping/limit, open.ending, pointer/pack ending) is written BEFORE its act is booked; a
 *     failed write postpones the act (the record means state), so a booked case always has its handle (TK34 s.open, TK32
 *     next, TK90 pointer and packs). A promised next period whose move to period was lost is taken up as the period. A
 *     promised TK90 or TK34 whose clock was lost gets one from now (it never decides earlier).
 *   B33-T10 = CR-B33-16: an unreadable release record is a named means state on every clock, as a failed write: from the last
 *     successful read of the record (or, at a start that finds it unreadable, from its aliveAt) to the next successful write;
 *     while it lasts pausedOf counts it (so no limit decides on it), the next successful write books it into the clocks.
 *     With or without a restart the same time is taken off. The record clocks use the agenda's time (nowMs: the now of the
 *     tick, the start or the period), so a test's injected clock is the clock of recordDown (B33-T14 b).
 *   CR-B33-14: PK33 [release] is kept reads acceptedAt only; the entries of 0.3.x are marked acceptedAt "legacy" once at the
 *     first start of 0.4.1 (no keeping open in the record or the book); a TK33 found accepted in the book sets acceptedAt and
 *     drops the handle (never a second request, ELS-42); the accept's acceptedAt and the handle's drop are one write.
 *   CR-B33-15: a TK32 period that ARS-32-14-LIMIT marked is never promised or accepted by watch(): the limit is resumed first.
 *   CR-B33-17: a TK33 request refused on a rule drops its handle (the next period's pointer asks again, ARS-90-05-PTR.T2); a
 *     handle of a release that is no longer the published one and has no open case is dropped.
 *   CR-B33-18: answerRev answers why it failed (answerWhy); a failed allow records that reason, not an older lastErr.
 *   CR-B33-19: a record that does not parse or has the wrong shape is copied to .bad-<ms> once per content.
 *   CR-B33-20: the start's clock adjustment runs in its own try: a throw there never skips D-REL-RECOVER.
 *   CR-B33-23: a backup stamp read from the record must have the shape freshStamp makes before any file act on
 *     dma-backup/<stamp>/ (restore, rollback, D-REL-INTEGRITY-RESTORE); a stamp that fails counts as no backup.
 *   ARS-33-14-NEWER's response is retried by the tick when its mark could not be written (ADR 0110).
 *   Unit expectation: tests/unit/dma-updater.test.js section 15 (each finding; B33-T11 one failed write after a booked
 *   revoke of TK33, TK32, TK90 and TK34 and after a TK34 request: the revocation is answered and the case ends; B33-T10 a
 *   record unreadable 30 min and 25 h decides nothing, with and without a restart; 14.2b the locked time left out after the
 *   unlock) and tests/unit/b33a-revoke-booked-record-lost.test.js, tests/unit/b33a-record-unreadable-time-counted.test.js
 *   (moved from tests/known-failing/). Integration expectation: tests/integration/dma-updater-install.test.js section 10
 *   (real store, policy, gateway and book: a gateway refusing AR34's promise and AR90's pack promise, a store whose write
 *   fails once after a booked revoke; every TK32, TK33, TK34 and TK90 case in the book ends by a C-act).
 * 0.4.0 (2026-11-29, change-set amendment B33a, backbone v3.48, docs/05-ontology/dma/changesets/B33a-release-limits.md;
 *   the architect's review docs/reviews/construction/2026-11-29-b33a-release-limits.md, build conditions B1-B10): every
 *   state of a TK32, TK33, TK34 and TK90 case has its limit and an ending C-act (ADR 0113 A1-A4). The clauses, per act:
 *     MEANS_STATES (section 4, row 3): the named means states as one closed table; a clock stops only in one of them. A
 *       C-act the gateway refuses on a rule of the pattern (performer, state, case key, revoking), a throw, or a release
 *       record that reads but does not parse (or parses to a shape the updater cannot use) is no means state: the time runs
 *       (B2, B3; the D-REL-RECORD ruling). DMA not running is a means state: at start the time since the last tick
 *       (record.aliveAt) is taken off every running clock.
 *     TK33: ARS-33-14-LIMIT.T1 R-REL-KEEP-LIMIT closes the seam R5 of 0.3.4: a keeping not accepted within 3 min of running
 *       time from its request (the clock keeping[key].clock) is revoked by AR32 through the gateway with "not kept within
 *       3 min: <the act that was refused, and why>"; AR33 withdraws the kept entry its execution wrote and then allows (a
 *       failed write of the record postpones the allow, a means state; the revocation stays on the agenda); the handle
 *       goes; no TK33 for that release before the next period's pointer (B1). ARS-90-05-PTR.T2 R-REL-NOT-KEPT: no request
 *       while a keeping of that name and sha256 is open (its ending is resumed instead). PK33 [release] is kept holds from
 *       TK33/ac: the entry carries acceptedAt (keptAccepted).
 *     TK32: ARS-32-14-LIMIT.T1 R-REL-WATCH-LIMIT: a period not accepted within 3 min of running time from max(its start,
 *       the client start) (the clock next.clock / period.clock; record.clientStart) is revoked by AR32 and allowed by
 *       itself; .T2 R-REL-WATCH-GOES-ON requests the next period when none is pending and the mode is not off. ARS-32-10
 *       else: a period whose start finds the update mode off is revoked at once with data.mode "off" (B7; the promise
 *       records the mode it read, as before); before its start the revoke stays ARS-32-02-OFF.
 *     TK90: ARS-90-14-ANSWER.T1 D-TRANSPORT-NOT-ANSWERED: a request not promised or declined within 5 min of running time
 *       (the clock pointer.ask / packs[].ask) is declined by AR90 with the refused act and the gateway's reason (B8); a
 *       pointer is asked again by the next period, a pack ends its installation. A refused promise keeps the handle (0.3.4
 *       dropped the pointer handle and left the case open). The promise and the decline record data.meansMs.
 *     TK34: ARS-34-14-ANSWER.T1 D-REL-NOT-ANSWERED: the request clock (open.ask) counts running time only - a D-REL-NOT-NOW
 *       deferral or a D-REL-RECORD deferral (the record unreadable: the means reports the read failed) stops it; past 24 h
 *       AR34 declines with the refused act or the clause it could not assess (B8). The promise's deferredMs is that clock's
 *       paused time. ARS-34-04-REVOKE on TK90/dc: a declined pack transport (ARS-90-02.T1, or ARS-90-14-ANSWER) gives the
 *       installation up at once (D-REL-GIVE-UP, then ARS-34-07), also when the decline was found after a restart.
 *     AR33: ARS-33-03.T6 R-REL-KEPT-FIRST (no automatic request for a release whose keeping is not accepted) and .T5
 *       R-REL-NOT-FAILED counts a decline (record.failed how "declined"); ARS-33-03-CLICK.T1 asks "kept" for install and
 *       update; ARS-34-02.T1 R-REL-KEPT reads the accepted keeping.
 *   Unit expectation: tests/unit/dma-updater.test.js section 14 (the eight cases of B33a section 11: a refused TK33 declare
 *   revoked after 3 min and asked again once by the next period; the record unwritable stops the clock; a TK32 period
 *   whose promise is refused revoked after 3 min and the next one requested, one found off at its start revoked with no next
 *   one; T5 with a decline and T6 with an open keeping, a click for an unkept release says why; a 30 h deferral not
 *   declined, 24 h of refused promises declined; a declined pack gives up at once; a TK90 promise refused 5 min declined
 *   and the next period asks again; B33-T3 unchanged). Integration expectation: tests/integration/dma-updater-install.test.js
 *   section 9 (real store, policy, gateway and book with a gateway refusing AR33's declare: the keeping ends revoked within
 *   its limit, the next period keeps the release and installs it in mode install, and every TK32, TK33, TK34 and TK90 case
 *   in the book has ended by a C-act).
 * 0.3.4 (2026-11-29, change-set B33, the code review docs/reviews/code/2026-11-29-b33-build.md on PR #795): the error paths.
 *   No clause, fact or transaction kind changes; every fix applies a clause B33 already has, or the agenda (ADR 0110).
 *   CR-B33-1 (ADR 0046): setOwnHold keeps a flat hold {by, why, setAt, until} of another session as an entry of the list
 *     (never removed), and the hold is checked again at the commit: notNow() before the first backup copy and, in
 *     setOwnHold itself, another session's valid hold (or an unreadable hold file) refuses the own hold; the commit is then
 *     postponed as "not now" (means hold), nothing changed.
 *   CR-B33-2: rollBack answers the names it could not put back (a document that already reads as its backup counts as put
 *     back). When that list is not empty the record keeps state committing and pending (with pending.mixed), the player
 *     is told the pack is mixed (the dialog, a notification), and ARS-34-14-RECOVER.T1 D-REL-RECOVER takes it up again on
 *     the next tick; the attempt is never recorded as rolled back.
 *   CR-B33-3: the journal answers {ok}; a "committing" that is not recorded stops the commit before the first move (own
 *     hold dropped, staged files removed, nothing moved). A crash after it is recovered by D-REL-RECOVER.
 *   CR-B33-4 (ADR 0113, ADR 0110 section 6): the release keeper's agenda. requestKeeping keeps a handle of the TK33 case
 *     (record.keeping) and never requests an open case again: an open case is taken up from its state (requested ->
 *     ARS-33-02.R1, promised -> ARS-33-04, declared -> ARS-33-05) by requestKeeping, by the tick and at the start. The seam R5
 *     of 0.3.4 (a TK33 case whose C-acts keep being refused past its 3 min had no ending clause) is closed in 0.4.0 by
 *     B33a's ARS-33-14-LIMIT.
 *   CR-B33-5: every allow is checked. A revoked case remembers who answers it (case.answer) and stays "revoking" in the
 *     updater's view (also in the transaction book), the agenda answers it (answerRevocations), and every ending
 *     (endTransport, D-REL-GIVE-UP, the withdrawal of ARS-34-06/-07) is marked on its handle (ending) and resumed from the
 *     case state, so a handle (s.open, s.pointer, the pack entry) goes only when its case has ended, and a TK34 whose
 *     revoke request was refused is never promised again.
 *   CR-B33-6: a recovery whose completion fails rolls back from the backup; a recovery that leaves the pack mixed keeps
 *     state committing and pending (as CR-B33-2).
 *   CR-B33-7: nothing of the agenda runs before startUp (D-REL-RECOVER first): the dialog's commands, "Check now", the mode
 *     change and the timer run startUp first when it has not run yet; the agenda also takes up a committing record before
 *     it executes an installation.
 *   CR-B33-8: the release notes come through transport.fetchNotes, a rendering-only fetch from the registered source of the
 *     document kind release notes (ARS-90-02.T1 read, no TK90 case: nothing is decided or installed on it).
 *   CR-B33-9: every name read from the release record (files, kept, lastInstall, pending) passes the safe-name rule before
 *     any file act; a name that fails is skipped and reported (and counts as not in place for ARS-34-05.T1).
 *   CR-B33-10: bootIo removes <name>.tmp when a write or its move fails (the store's F4).
 *   CR-B33-11: the pointer's release name and zip name are [A-Za-z0-9._-]+, never "." or ".." (latest.json and README).
 *   Unit expectation: tests/unit/dma-updater.test.js section 13 (each finding: a flat hold kept and a hold set during
 *   staging refuses the commit; a failed rollback keeps committing/pending/mixed and the tick restores it; a failed
 *   "committing" moves nothing; an open TK33 case is resumed and ends accepted; a refused allow is answered by the agenda
 *   and the cases end; nothing runs before startUp; fetchNotes through the transport; unsafe record names skipped; no .tmp
 *   left by bootIo; unsafe pointer names refused). Integration expectation: tests/integration/dma-updater-install.test.js
 *   section 8 (real store, policy, gateway and book: a commit whose rollback fails is mixed, shown, and restored by the next
 *   tick; a refused TK33 declare is taken up by the tick and every case ends).
 * 0.3.3 (2026-11-29, change-set B33, tester re-test of PR #795, nit): the ARS-34-04-REVOKE.T1 D-REL-GIVE-UP reason past
 *   the 15 min says what the clock counts: the time postponed for a limit of the means and the pack transport are not
 *   counted, a read-back mismatch (B33-T3, 0.3.2) is. Text only: no clause, fact, transaction kind or behaviour changes.
 *   Unit expectation: tests/unit/dma-updater.test.js 12.5 (the lasting read-back fault is given up with a reason that
 *   names the read-back as counted and no longer says all postponed time is not counted). Integration expectation:
 *   tests/integration/dma-updater-install.test.js (unchanged behaviour).
 * 0.3.2 (2026-11-29, change-set B33, batch 3 round 2; the tester's V-model report docs/04-testing/2026-11-29-b33-v-model.md on
 *   PR #795): B33-T2: ARS-34-02.T2 D-REL-NOT-NOW applies ADR 0046's cap: a hold of another session counts at most 6 h after its
 *   setAt (setAtMs), whatever until says - the same rule as user_dma_control.js restartHold() and the watchdog (one fact, one
 *   reading). B33-T3: a document that is written but does not read back as the pack's (staged or after the move; ARS-34-04.T4
 *   D-REL-ATOMIC) is postponed with means "read-back" and the TK34 clock running: the write succeeded, so it is no limit of
 *   the means (construction.time_limits TK34 not_running), and a lasting fault ends by ARS-34-04-REVOKE.T1 D-REL-GIVE-UP ("past
 *   the time limit of release installing from its promise") and ARS-34-07. A failing write (an I/O error) stays a limit of the
 *   means and pauses the clock, as before. B33-T1 is the bindings' (DFS-01 bound in dma-rules.bindings.yaml), no code change.
 *   No clause, fact or transaction kind changes.
 *   Unit expectation: tests/unit/dma-updater.test.js section 12 (the 6 h cap; the failure branches of R-REL-KEPT, D-REL-RECORD,
 *   R-REL-INSTALLED-AS-PLANNED, R-REL-POINTER-VALID and D-REL-SCOPE with hostile entry names; a lasting read-back fault given up
 *   by the limit, a failing write paused) and tests/unit/b33-hold-six-hour-cap.test.js (moved from tests/known-failing/).
 *   Integration expectation: tests/integration/dma-updater-install.test.js (real store, policy, gateway and book: unchanged
 *   behaviour; another session's valid hold still defers).
 * 0.3.1 (2026-11-29, change-set B33, batch 3; backbone v3.45 r4, ADR 0112 r3/r4, ADR 0113; the modeller's seam table on PR
 *   #791 after construction review rounds 2 and 3): the five seams of 0.3.0 filled, and G1/G2.
 *     ARS-32-10 also requests the next period (beginning one AT166 period after the start, data.start): it is the pending
 *       next period. ARS-32-02-OFF.T1 R-REL-WATCH-OFF: with the mode off the watcher revokes the pending next period (and
 *       allows it, its own) and every open pointer request (not yet accepted, declined, rejected or revoked; AR90 allows).
 *       ARS-32-02-ON.R2 R-REL-WATCH-BACK-ON / .T1 R-REL-WATCH-FRESH: on again, a fresh period now.
 *     TK90: ARS-90-04.T1 postpones only on a network error or a timeout; a 404 is the source's answer:
 *       ARS-90-04-ABSENT.T1 D-TRANSPORT-ABSENT revokes the promise at once; ARS-90-04-LIMIT.T1 D-TRANSPORT-LIMIT revokes it
 *       past 7 h from the promise, the postponed time not counted. The initiator allows and revokes its request:
 *       ARS-90-07.T1 R-REL-POINTER-ENDED (AR32; the next period asks again) and ARS-90-07-AR34.T1 R-REL-PACK-ENDED (AR34; then
 *       ARS-34-04-REVOKE: its transport is revoked).
 *     A reject ends the case (r4 G2, ADR 0113 section 2): a rejected pointer is ended for ARS-32-11.T1 R-REL-POINTER, so the
 *       next period asks again; a rejected pack is ended: on the first reject ARS-34-03-AGAIN.T1 R-REL-PACK-AGAIN requests a
 *       new pack case, on the second ARS-34-04-REVOKE.T1 D-REL-GIVE-UP revokes the TK34 promise (no re-declaration of the same
 *       case, and no decline any more); a rejected installation is ended (DFS-86).
 *     ARS-34-07.R1 R-REL-GIVE-UP-REVOKER / .T1 R-REL-GIVE-UP-WITHDRAW (r4 G1): on the revoked TK34 promise (allowed) AR33
 *       revokes its request with the reason of the revoke; AR34 allows. ARS-34-06.T1 R-REL-PACK-WITHDRAWN: allowing a TK34
 *       rv-rq (ARS-33-14-NEWER or ARS-34-07), AR34 revokes its open pack request (AR90 allows); a rejected pack is not open.
 *     ARS-33-03 re-assessed on the TK34 endings (ac, dc, rj, an allowed rv-rq, rv-pm), with .T5 R-REL-NOT-FAILED: in mode
 *       install no request for the published release when an installation of it (install or update) was rejected or had its
 *       promise revoked; the player's click is not bound by it, a newer release goes as usual. A decline is re-assessed by
 *       the next tick of the agenda (not in the same call, so a failing R-REL-KEPT cannot loop).
 *     The time limits (construction.time_limits): TK32 from the start of [period]; TK90 from the promise, not running while
 *       postponed for a limit of the means (the clock {from, pausedMs, pausedSince} of the pointer and of each pack); TK34 24 h
 *       to the promise, not running while deferred (shown, not decided), then 15 min to the declaration, not running while
 *       postponed or while the pack transport is open - past it ARS-34-04-REVOKE.T1 D-REL-GIVE-UP. The promise records
 *       deferredMs and the declaration pausedMs (the live check I6 / I25 subtracts them).
 *   Means: "Check now" takes up the pending period at once (it begins now). A transport that is cut by OFF is not declared.
 *   Construction review round 4 (5f047f34) N2: when T5 holds, the dialog names the failed installation case (rejected, or
 *   promise revoked) and offers the player's command (ADR 0113 section 4). N1: T5 reads the kind (AT160) and the release
 *   (PT48) of each failed installation from record.failed.
 *   Unit expectation: tests/unit/dma-updater.test.js section 11 (each new clause; a lasting 404 ends by a C-act and the next
 *   period requests again). Integration expectation: tests/integration/dma-updater-install.test.js section 7 (with a newer
 *   release in mode install, the old pack case ends and the newer release is requested and installed).
 * 0.3.0 (2026-11-29, change-set B33, batch 2; backbone v3.45, ADR 0112; the modeller's clause table on PR #791): the rules.
 *   Every coordination act of TK32 release watching, TK33 release keeping, TK34 release installing and TK90 document
 *   transporting is booked through the coordination gateway GCAF_Transactions.act (A5.1) with its clause id and name; the
 *   player's click is booked by AR33 with data.madeFor "player" (A5.2, AT164 the maker of [installation]). Without the
 *   gateway (bootstrap: the first install, before DMA exists) the release record dma-update.json keeps every act in its
 *   full pattern (acts, cases; A5.3), and a case stays in the book it began in: a bootstrap case is never replayed into the
 *   transaction book. ADR 0113 (R-COMPLETE-PATTERN): every case ends by a C-act; an implementation limitation postpones
 *   (ADR 0110: the case keeps its last C-act state and carries postponed {since, reason, means, tries}); a wait reads only
 *   C-facts (TK90/ac before the commit, the TK34 state for one open installation).
 *   The clauses, per act (clause-ids.yaml, B33 section 3):
 *     TK32 (AR32, self-activating; one period every 6 h, the first 60 s after start): ARS-32-10.T1 R-REL-WATCH-ON (mode not
 *       off, else no period is opened), ARS-32-11.T1 R-REL-POINTER (one pointer transport at a time; an open one is taken up),
 *       ARS-32-12 (declare, no wait link on TK90, r2 X2), ARS-32-13 (accept).
 *     TK90 (AR90; the pointer by AR32, the pack by AR34): ARS-90-02.T1 D-TRANSPORT-SOURCE (the registered source of the
 *       document kind), ARS-90-04.T1 D-TRANSPORT-WHOLE (received whole; a network error postpones: the pointer to the next
 *       period, the pack with a back-off); AR32's answer ARS-90-05-PTR.T1 R-REL-POINTER-VALID and .T2 R-REL-NOT-KEPT; AR34's
 *       answer ARS-90-05-PACK.T1 D-REL-INTEGRITY (the zip's SHA-256 before anything is unpacked) and .T2
 *       D-REL-INTEGRITY-ENTRY (CRC32 and size per entry, the pack manifest per file).
 *     TK33 (AR33, requested by AR32): ARS-33-02.R1 R-REL-FROM-WATCHER, ARS-33-04 (keep and declare, ELS-42), ARS-33-05
 *       (AR32 accepts). On TK33/ac: ARS-33-14-NEWER.T1 R-REL-NEWER (AR33 revokes an open installation of another release whose
 *       pack is not accepted) and ARS-33-03.T1 G-REL-NEW, .T2 R-REL-AUTO, .T3 R-REL-NOT-RESTORED-AWAY, .T4 R-REL-ONE-OPEN (mode
 *       "install when no hold": AR33 requests TK34 made for the release keeper), re-assessed when the mode becomes install and
 *       when DMA starts. The dialog's command: ARS-33-03-CLICK.T1 R-REL-CLICK (made for the player).
 *     TK34 (AR34, requested by AR33): ARS-34-02.T1 R-REL-KEPT (else decline), .T2 D-REL-NOT-NOW and .T3 D-REL-RECORD (else the
 *       promise is deferred: the request stays on the agenda, never declined); ARS-34-03.T1 R-REL-FETCH (the pack, not for a
 *       restore); ARS-34-04.T1 D-REL-SCOPE, .T2 D-REL-OWN, .T3 D-REL-BACKUP, .T4 D-REL-ATOMIC, .T5 D-REL-INTEGRITY-RESTORE,
 *       .T6 R-REL-RECORD-AFTER, and AR34's work instruction WIS-34-EX-1 (the installer's own restart hold while it executes; its
 *       former ARS clause retired by change-set B58); ARS-34-04-REVOKE.T1
 *       D-REL-GIVE-UP (after a second integrity reject: revoke TK90, then the TK34 promise); ARS-34-14-RECOVER.T1
 *       D-REL-RECOVER (a commit cut by a restart, before anything else); AR33's answer ARS-34-05.T1
 *       R-REL-INSTALLED-AS-PLANNED (every document read back against the pack manifest, the kept own documents unchanged).
 *   The source constant SOURCE is the registered source of the document kinds release pointer, release notes and release
 *   pack (A1.3; ADR 0042: its watcher is tests/unit/dma-updater.test.js section 1, against the change-set's document_kinds).
 *   Kept open for the author, each a marked seam (no rule invented): "TODO B33 Q2" every backup is kept, none destroyed;
 *   "TODO B33 Q3" no automatic restart, the dialog asks the player; "TODO B33 Q4" no signature, SHA-256 only.
 *   The seams of the construction review of PR #791 (R2 F1/F3/F4, R3 F2/F5) are filled in 0.3.1. "TODO B31-Q12": TK34 and
 *   TK90 move to the blue book when it exists (now booked one by one in the transaction book, A5.4).
 *   Changed against 0.2.0: the dialog's command is the TK34 request itself (no pack download before the request; the pack is
 *   TK90's, requested by AR34 after its promise); the "keep my own" ticks go with the request and a document of the player's
 *   that the dialog did not list is kept (D-REL-OWN); "Reinstall" is gone (ARS-33-03-CLICK.T1 asks for an update); with the
 *   mode off a click on "Check now" opens no period either (ARS-32-10.T1); one 5-minute session timer takes up the agenda and
 *   starts a period when one is due (was a 6 h timer); the record keeps the sha256 of every installed and backed-up document
 *   (AT161, the source of D-REL-INTEGRITY-RESTORE and R-REL-INSTALLED-AS-PLANNED); the player's location is read from the
 *   location manager's picture (DMA_Control.atHome; away counts as not now, fail closed); a backup folder and a case key are
 *   never shared by two installations or two cases (0.2.0 stamped the folder to the second: a second install in the same
 *   second found its backup target taken).
 *   Unit expectation: tests/unit/dma-updater.test.js (sections 1-9 of 0.2.0, plus 10: the C-acts of TK32, TK90, TK33, TK34 in
 *   their full pattern with their clause ids, through a fixture gateway and the real catalogue; bootstrap acts in the record;
 *   R-REL-AUTO, R-REL-NOT-RESTORED-AWAY, R-REL-ONE-OPEN, R-REL-NEWER, D-REL-GIVE-UP, D-REL-RECOVER; SOURCE equals the
 *   registered source).
 *   Integration expectation: tests/integration/dma-updater-install.test.js (the real store, policy, gateway 0.1.2, catalogue
 *   and transaction book: a first install in bootstrap with every act in the record; an update booked in the book, made for
 *   the player, accepted; restore previous; a damaged pack rejected twice and given up, every case ended; another session's
 *   hold defers the promise; mode install requests by itself, and not again after a restore).
 * 0.2.0 (2026-11-29, change-set B33, batch 1; author decision 2026-11-29 "Put Wim's update into the new release, in the DEMO
 *   architecture", docs/proposals/2026-11-29-updater-in-release.md; architect [I]/[D] A1-A8): Wim's 0.1.0 built into the DMA
 *   structure as the means: one agent for four roles, green (watcher, keeper, dialog, record) and blue (transporter,
 *   installer) apart (A2); the zip's SHA-256 in ES5 before unpacking, CRC32 + size per entry, the pack manifest per file
 *   (A4a: decode once, write as text); latest.json from build.js 0.1.4, the README and SHA256SUM.txt as fallback; every
 *   file act through DMA_File whenever it is loaded, chosen per call, only the first install through bootIo, A7; self-update
 *   only from the verified pack (A6); the commit under the installer's own restart hold and the record's state staged ->
 *   committing -> committed (ADR 0046); no install while another session's hold is set or an adventure window is alive; in
 *   an adventure window nothing at all (A1.1); never a game object (A1).
 */
(function (root) {
    "use strict";
    if (root.DMA_Updater && root.DMA_Updater.version) return;   // reload guard (ADR 0108)
    if (inAdventureWindow()) return;   // A1.1: the window role is the updater's own first act; no timer, menu or dialog there
    var VERSION = "0.5.9", FORMAT = "dma-update/2";
    var SOURCE = "https://raw.githubusercontent.com/peterkuipers/DMA-releases/main/";   // ARS-90-02.T1 D-TRANSPORT-SOURCE (A1.3)
    var REGISTERED = { "release pointer": SOURCE, "release notes": SOURCE, "release pack": SOURCE };   // the document kinds of TK90 and their source
    var SELF = "000_dma_updater.js", RECORD = "dma-update.json", BACKUP_DIR = "dma-backup", HOLD_FILE = "dma-restart-hold.json";
    var HOLD_BY = "release installer", HOLD_MS = 10 * 60000, HOLD_CAP_MS = 6 * 3600000;   // HOLD_CAP_MS: ADR 0046 (6 h after setAt)
    var PERIOD_MS = 6 * 3600000, TICK_MS = 5 * 60000, START_MS = 60000;   // AT166 the release watching period; the agenda's tick (means)
    var TK90_MS = 7 * 3600000, TK34_WAIT_MS = 24 * 3600000, TK34_RUN_MS = 15 * 60000;   // construction.time_limits TK90, TK34 (r3 F5); TK34_WAIT_MS: the answer limit (B33a: running time only)
    var TK32_MS = 3 * 60000, TK33_MS = 3 * 60000, TK90_ANSWER_MS = 5 * 60000;   // 0.4.0 (B33a): TK32 3 min from its start, TK33 3 min from its request, TK90 the answer limit 5 min
    /* 0.4.0 (B33a section 4, row 3; construction.time_limits not_running of TK32, TK33, TK34, TK90): the named means states, one
       closed table. A clock stops only in one of these. Not a means state, so the time runs: a C-act the gateway refuses on a
       rule of the pattern (the performer, the state, the case key, a revocation not yet answered), a throw, a read-back
       mismatch after a successful write (B33-T3), and a release record that reads but does not parse (the D-REL-RECORD
       ruling of the architect, B3). */
    var MEANS_STATES = {
        "not running": "DMA not running (the client closed) or restarting (ADR 0046)",
        "not loaded": "the coordination gateway, the backbone catalogue or the transaction book not loaded (DMA starting)",
        "book": "a failed read or write of the means: the transaction book could not be read or could not record the C-fact",   // 0.4.3 (B33 round 2 section 1): the read too
        "record": "a failed read or write of the means: the release record could not be read or written",
        "network": "TK90 promised: the execution postponed for a network error or a timeout (not a 404, not a short body the means reported complete)",
        "hold": "TK34: a deferral or a postponed commit by D-REL-NOT-NOW (another session's restart hold, at most setAt + 6 h; an adventure window; the player away from home)",
        "write": "TK34 promised: a refused or failed write, move or copy of a document (DMA_File answers an error)",
        "pack": "TK34 promised: the pack transport open (TK90 not yet ended)",
        "restart": "TK34 promised: a commit cut by a restart, rolled back and executed again",
        "recover": "TK34 promised: a recovery pending (D-REL-RECOVER)"
    };
    var MEANS_WHY = [[/is not loaded/, "not loaded"], [/could not be recorded|the transaction book cannot be read/, "book"], [/the release record (cannot be read \(unreadable\)|could not be written)/, "record"]];
    /* the means state a refusal or failure names, or null (a rule of the pattern, or anything else: the time runs) */
    function meansOf(why) { var t = String(why || ""), i; for (i = 0; i < MEANS_WHY.length; i++) if (MEANS_WHY[i][0].test(t)) return MEANS_WHY[i][1]; return null; }
    var SAFE = /^userscripts\/([A-Za-z0-9_.\- ()]+\.js)$/, SAFE_NAME = /^[A-Za-z0-9_.\- ()]+\.js$/;   // 0.3.4 (CR-B33-9): SAFE_NAME for names read from the record
    var REL_NAME = /^[A-Za-z0-9._-]+$/;   // 0.3.4 (CR-B33-11): a release name and a zip name in the pointer
    var STAMP = /^[A-Za-z0-9_-]{1,64}$/;   // 0.4.1 (CR-B33-23): one folder name of the shape freshStamp makes (digits, T, -, undo) - no ".", "..", "/" or "\", so never outside dma-backup/
    function stampOk(s) { return typeof s === "string" && STAMP.test(s); }
    var REL_TKS = { TK32: 1, TK33: 1, TK34: 1, TK90: 1 };   // the updater's kinds (its roles AR32, AR33, AR34, AR90)
    /* 0.5.0 (B33d). B33d-Q3 (the modeller's recommended answer, in this one place): the release name order - a date
       YYYY-MM-DD, then the sequence number -n with n >= 2 (none counts as 1). ELS-54 R-REL-NAME-ORDERED; build/build.js
       RELEASE_NAME is the same order (tests/unit/build-pack.test.js reads both on the same names). */
    var REL_ORDER = /^(\d{4})-(\d\d)-(\d\d)(?:-([2-9]|[1-9]\d+))?$/;
    /* B33d-Q2 (the recommended answer, in this one place): with the installed release unknown (DFS-97) nothing is offered or
       installed automatically, and the player's click Install stays allowed, with a warning. false would refuse the click. */
    var UNKNOWN_MAY_INSTALL = true;
    var STAMP_FILE = "000_dma_release.js";   // the release stamp (B31 document kind "release stamp"), generated by build/build.js 0.1.5
    /* DFS-97's "DMA documents are installed": the control module, which every DMA pack ships (source: build/pack-manifest.json;
       watcher: tests/integration/build-tester-pack.test.js asserts that the tester pack ships it) */
    var DMA_MARK = "user_dma_control.js";
    var READ_BACK = /does not read back as the pack's/;   // 0.3.2 (B33-T3): the install errors of a read-back mismatch (staged or committed)
    var MIXED = "the pack is mixed: ";   // 0.3.4 (CR-B33-2): the install error of a commit whose rollback could not put every document back
    var MODAL = "DMAU_modal";
    var NAMES = { AR32: "release watcher", AR33: "release keeper", AR34: "release installer", AR90: "document transporter" };

    function inAdventureWindow() {   // the same source 00_dma_window.js reads: the client sets expZone in an adventure window
        try { var z = (typeof expZone !== "undefined") ? expZone : root.expZone; return !(z == null || z === ""); } catch (_) { return false; }
    }
    function A() { try { return (typeof air !== "undefined") ? air : root.air; } catch (_) { return root.air || null; } }
    function iso(ms) { return new Date(ms).toISOString(); }
    /* 0.5.0 (B33d section 1 row 8, architect A3): the one reader of every ISO time the updater stored or reads (the release
       record, the restart hold file, the book's held time). The client's Date.parse does not read ISO-8601, so the ISO form
       is read first; Date.parse only for another form. A number is taken as milliseconds. Answers null when the time cannot
       be read - never 0 (a clock from 1970). */
    var ISO_RE = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,9}))?)?(Z|[+-]\d\d:?\d\d)?$/;
    function isoMs(t) {
        if (typeof t === "number") return isFinite(t) && t > 0 ? t : null;
        if (t == null || t === "") return null;
        var s = String(t), m = ISO_RE.exec(s), ms, z, p;
        if (m) {
            ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], m[6] ? +m[6] : 0, m[7] ? +((m[7] + "00").slice(0, 3)) : 0);
            z = m[8];
            if (z && z !== "Z") { var zz = /^([+-])(\d\d):?(\d\d)$/.exec(z); ms -= (zz[1] === "-" ? -1 : 1) * (+zz[2] * 60 + +zz[3]) * 60000; }
            return ms > 0 ? ms : null;
        }
        p = Date.parse(s);
        return p > 0 ? p : null;
    }

    /* ================= pure means (tested in Node) ================= */

    /* SHA-256 (FIPS 180-4) in ES5, over a binary string (one char per byte) or an array-like of bytes (a Buffer in tests) */
    var SHA_K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
        0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
        0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70,
        0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
        0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    function sha256(data) {
        var isStr = typeof data === "string", n = data.length, total = Math.ceil((n + 9) / 64) * 64;
        var hi = Math.floor(n / 0x20000000), lo = (n * 8) >>> 0;   // the message length in bits, as two 32-bit words
        var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], W = new Array(64);
        function at(p) {
            if (p < n) return isStr ? (data.charCodeAt(p) & 0xff) : (data[p] & 0xff);
            if (p === n) return 0x80;
            if (p >= total - 8) { var k = p - (total - 8), v = k < 4 ? hi : lo; return (v >>> (8 * (3 - (k & 3)))) & 0xff; }
            return 0;
        }
        var off, j, p, a, b, c, d, e, f, g, h, s0, s1, t1, t2;
        for (off = 0; off < total; off += 64) {
            for (j = 0; j < 16; j++) { p = off + j * 4; W[j] = ((at(p) << 24) | (at(p + 1) << 16) | (at(p + 2) << 8) | at(p + 3)) | 0; }
            for (j = 16; j < 64; j++) {
                s0 = ((W[j - 15] >>> 7) | (W[j - 15] << 25)) ^ ((W[j - 15] >>> 18) | (W[j - 15] << 14)) ^ (W[j - 15] >>> 3);
                s1 = ((W[j - 2] >>> 17) | (W[j - 2] << 15)) ^ ((W[j - 2] >>> 19) | (W[j - 2] << 13)) ^ (W[j - 2] >>> 10);
                W[j] = (W[j - 16] + s0 + W[j - 7] + s1) | 0;
            }
            a = H[0]; b = H[1]; c = H[2]; d = H[3]; e = H[4]; f = H[5]; g = H[6]; h = H[7];
            for (j = 0; j < 64; j++) {
                s1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
                t1 = (h + s1 + ((e & f) ^ (~e & g)) + SHA_K[j] + W[j]) | 0;
                s0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
                t2 = (s0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
                h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
            }
            H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
            H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
        }
        var out = "", i;
        for (i = 0; i < 8; i++) out += ("00000000" + (H[i] >>> 0).toString(16)).slice(-8);
        return out;
    }
    /* a JS string as UTF-8 bytes (a binary string); null for a string that has no UTF-8 form (a lone surrogate) */
    function utf8(text) { try { return unescape(encodeURIComponent(String(text))); } catch (_) { return null; } }
    function sha256Text(text) { if (text == null) return null; var b = utf8(text); return b == null ? null : sha256(b); }

    function relNameOk(n) { n = String(n == null ? "" : n); return REL_NAME.test(n) && n !== "." && n !== ".."; }
    /* 0.5.0 (B33d): the place of a release name in the release name order [year, month, day, sequence], or null (ELS-54) */
    function relOrder(n) { var m = REL_ORDER.exec(String(n == null ? "" : n)); return m ? [+m[1], +m[2], +m[3], m[4] ? +m[4] : 1] : null; }
    function relOrdered(n) { return !!relOrder(n); }
    /* DFS-96 [release] A is newer than [release] B (B33d-Q3): A's name is later in the release name order. Two releases with the
       same name are never newer than each other, whatever their sha256 or source commit (B33d-Q1); a name outside the order is
       newer than nothing and nothing is newer than it. a, b: a name or a release {name}. */
    function newer(a, b) {
        var x = relOrder(a && typeof a === "object" ? a.name : a), y = relOrder(b && typeof b === "object" ? b.name : b), i;
        if (!x || !y) return false;
        for (i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] > y[i];
        return false;
    }
    function commitOk(c) { return /^[0-9a-f]{40}$/.test(String(c == null ? "" : c)); }
    /* 0.5.0 (B33d): the one reader of the release stamp (userscripts/000_dma_release.js, written by build/build.js 0.1.5, which
       checks its stamp with this function): {name, commit, builtAt}, or null when the text is no stamp of an ordered release.
       The stamp is read as data, never executed. */
    function parseStamp(text) {
        var m = /\bDMA_RELEASE\s*=\s*\{([^\n{}]*)\}/.exec(String(text == null ? "" : text));
        if (!m) return null;
        function field(k) { var r = new RegExp("\\b" + k + "\\s*:\\s*(null|\"([^\"\\\\]*)\")").exec(m[1]); return r ? (r[2] === undefined ? null : r[2]) : null; }
        var name = field("name"), commit = field("commit");
        if (!name || !relNameOk(name) || !relOrdered(name)) return null;
        if (commit != null && !commitOk(commit)) return null;
        return { name: name, commit: commit || null, builtAt: field("builtAt") };
    }
    /* the pointer: latest.json {name, zip, sha256[, commit][, updaterSha256]} (build.js 0.1.5); the README link is the fallback.
       0.5.0 (B33d, ARS-90-05-PTR.T1 restated): the name is in the release name order; a source commit, when named, is 40 hex
       digits (a pointer published before B33d has none and stays valid) */
    function parsePointer(text) {
        var j; try { j = JSON.parse(String(text || "")); } catch (_) { return null; }
        if (!j || typeof j !== "object" || !j.name || !j.zip || !/^[0-9a-f]{64}$/i.test(String(j.sha256 || ""))) return null;
        var path = String(j.zip), m = /^releases\/([^\/\s]+)\/([^\/\s]+\.zip)$/.exec(path);
        if (!m || m[1] !== String(j.name) || !relNameOk(m[1]) || !relNameOk(m[2])) return null;   // R-REL-POINTER-VALID: releases/<name>/<zip> (0.3.4 CR-B33-11: safe names)
        if (!relOrdered(j.name)) return null;   // 0.5.0 (B33d, ELS-54)
        if (j.commit != null && !commitOk(String(j.commit).toLowerCase())) return null;   // 0.5.0 (B33d)
        return { name: String(j.name), zip: m[2], path: path, dir: "releases/" + m[1] + "/", sha: String(j.sha256).toLowerCase(),
                 commit: j.commit != null ? String(j.commit).toLowerCase() : null,
                 updaterSha: /^[0-9a-f]{64}$/i.test(String(j.updaterSha256 || "")) ? String(j.updaterSha256).toLowerCase() : null, from: "latest.json" };
    }
    function parseLatest(readme) {   // Wim's: the README's "## Latest release" link
        var s = String(readme || ""), i = s.search(/^##\s*Latest release/im);
        if (i < 0) return null;
        var sec = s.slice(i).split(/\n##\s/)[0];
        var m = /\((releases\/([^\/\s)]+)\/([^\/\s)]+\.zip))\)/.exec(sec);
        if (m && (!relNameOk(m[2]) || !relNameOk(m[3]) || !relOrdered(m[2]))) return null;   // 0.3.4 (CR-B33-11); 0.5.0 (B33d): an ordered name
        return m ? { name: m[2], zip: m[3], path: m[1], dir: "releases/" + m[2] + "/", commit: null, from: "README" } : null;
    }
    /* 0.5.0 (B33d): why ARS-90-05-PTR.T1 fails on a transported pointer document (the reject's reason) */
    function pointerWhy(doc) {
        var n = null, j;
        if (doc && doc.text != null) { try { j = JSON.parse(String(doc.text)); n = j && typeof j === "object" && j.name != null ? String(j.name) : null; } catch (_) { n = null; } }
        else if (doc && doc.readme != null) { var mm = /\(releases\/([^\/\s)]+)\/[^\/\s)]+\.zip\)/.exec(String(doc.readme)); n = mm ? mm[1] : null; }
        if (n != null && !relOrdered(n)) return "the published pointer names no ordered release: " + n.slice(0, 60) + " (ARS-90-05-PTR.T1, ELS-54; " + (doc && doc.from) + ")";
        if (j && j.commit != null && !commitOk(String(j.commit).toLowerCase())) return "the published pointer's source commit is not 40 hex digits (" + (doc && doc.from) + ")";
        return "the pointer names no release name, pack releases/<name>/<zip> and sha256 of 64 hex digits (" + (doc && doc.from) + ")";
    }
    function parseSum(text, zip) {   // Wim's: a SHA256SUM.txt line "<sha>  [*]<zip>"
        var lines = String(text || "").split(/\r?\n/), i, m;
        for (i = 0; i < lines.length; i++) { m = /^([0-9a-f]{64})\s+\*?(.+)$/i.exec(lines[i].trim()); if (m && (!zip || m[2] === zip)) return m[1].toLowerCase(); }
        return null;
    }
    /* ARS-90-05-PTR.T1 R-REL-POINTER-VALID over the transported document: latest.json, or the README link with SHA256SUM.txt;
       a name, a pack releases/<name>/<zip> and a sha256 of 64 hex digits, or null (never a part of it) */
    function pointerOf(doc) {
        if (!doc) return null;
        if (doc.text != null) return parsePointer(doc.text);
        var l = parseLatest(doc.readme); if (!l) return null;
        l.sha = parseSum(doc.sum, l.zip);
        return l.sha ? l : null;
    }
    /* DFS-82 an update is available (ARS-33-03.T1 G-REL-NEW). 0.5.0 (B33d, redefined): the published release exists and either
       no installed release is known and it is not unknown (nothing of DMA is installed: the first install), or the published
       release is newer than the installed release (DFS-96). A same name with another sha256 or commit is never available
       (B33d-Q1); an unknown installed release is never updated automatically (B33d-Q2). record: the release record. */
    function isNew(record, latest) {
        if (!latest || !latest.name) return false;
        var inst = installed(record);
        if (!inst) return !unknownInstalled(record);
        return newer(latest.name, inst.name);
    }

    var CRC_T = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    function crc32(bin) { var c = 0xFFFFFFFF, i; for (i = 0; i < bin.length; i++) c = CRC_T[(c ^ bin.charCodeAt(i)) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
    /* R: { length, u16(o), u32(o), slice(o, n), inflate(b), size(b), bin(b), text(b)[, binExact(b), all()] } over the zip bytes
       (a ByteArray in AIR, a Buffer in the tests) - Wim's reader, with text() (UTF-8, A4a) and all() (the exact bytes, for SHA-256) */
    function zipEntries(R) {
        var eocd = -1, i, min = Math.max(0, R.length - 65557);
        for (i = R.length - 22; i >= min; i--) if (R.u32(i) === 0x06054b50) { eocd = i; break; }
        if (eocd < 0) throw new Error("not a zip file");
        var n = R.u16(eocd + 10), off = R.u32(eocd + 16), out = [], k;
        for (k = 0; k < n; k++) {
            if (R.u32(off) !== 0x02014b50) throw new Error("broken zip directory");
            var nl = R.u16(off + 28), xl = R.u16(off + 30), cl = R.u16(off + 32);
            out.push({ name: R.bin(R.slice(off + 46, nl)), method: R.u16(off + 10), crc: R.u32(off + 16), csize: R.u32(off + 20), usize: R.u32(off + 24), lho: R.u32(off + 42) });
            off += 46 + nl + xl + cl;
        }
        return out;
    }
    /* ARS-90-05-PACK.T2 D-REL-INTEGRITY-ENTRY: CRC32 and size of each inflated entry (Wim's) */
    function zipRead(R, e) {
        if (R.u32(e.lho) !== 0x04034b50) throw new Error(e.name + ": broken zip entry");
        var raw = R.slice(e.lho + 30 + R.u16(e.lho + 26) + R.u16(e.lho + 28), e.csize), b;
        if (e.method === 8) b = R.inflate(raw); else if (e.method === 0) b = raw; else throw new Error(e.name + ": unsupported compression " + e.method);
        if (R.size(b) !== e.usize) throw new Error(e.name + ": wrong size after unpacking");
        if (crc32(R.bin(b)) !== e.crc && !(R.binExact && crc32(R.binExact(b)) === e.crc)) throw new Error(e.name + ": checksum does not match (damaged download)");
        return b;
    }
    /* FQ-39: what the updater recognises as DMA (Wim's rule; build.js 0.1.4 evaluates THIS function on every pack file) */
    function looksDma(name, head) { return /^(\d+_dma_|user_dma_|user_gcaf_)/i.test(String(name)) || /\bDMA\b|GCAF|\bPBC\b|ADR \d{4}|Drunken Miner Auto/.test(String(head || "").slice(0, 4000)); }

    /* ARS-90-05-PACK.T1 D-REL-INTEGRITY: the zip's SHA-256 first (nothing is unpacked before), then .T2 D-REL-INTEGRITY-ENTRY per
       entry CRC32 + size, and per document the sha256 of its UTF-8 text against the pack's own pack-manifest.json (the source of
       AT161 the documents of [installation], A4a). Answers { files: [{ name, text, sha }], manifest, packVersion } or throws;
       the error's clause is "T1" (the zip's sha256) or "T2" (an entry or the manifest).
       TODO B33 Q4 (open for the author): no signature is checked; integrity is the SHA-256 only, there is no D-REL-SIGNED. */
    /* 0.5.0 (B33d): want {name, commit} - ARS-90-05-PACK.T3 D-REL-STAMP: the pack's release stamp, read from the zip's
       directory after the zip's sha256 and before any other entry is unpacked, names the release of [installation] and, when
       the pointer names one, its source commit; the error's clause is then "T3". A pointer without a source commit (published
       before B33d) may point to a pack without a stamp; a pointer with one needs exactly one stamp. Without want (a test's
       read of a pack) T3 is not assessed. */
    function unpack(R, wantSha, want) {
        function bad(clause, text) { var e = new Error(text); e.clause = clause; return e; }
        if (!wantSha) throw bad("T1", "no sha256 for the zip: nothing is unpacked");
        var got = sha256(R.all());
        if (got !== String(wantSha).toLowerCase()) throw bad("T1", "the zip's sha256 " + got.slice(0, 12) + " is not the published " + String(wantSha).slice(0, 12) + " (damaged or changed download)");
        var entries, files = [], man = null, i, e, m;
        try { entries = zipEntries(R); } catch (x0) { throw bad("T2", String(x0 && x0.message || x0)); }
        if (want) {   // ARS-90-05-PACK.T3 D-REL-STAMP, before anything else is unpacked
            var se = entries.filter(function (x) { return x.name === "userscripts/" + STAMP_FILE; }), st = null, wn = String(want.name || ""), wc = want.commit || null;
            if (se.length > 1) throw bad("T3", "the pack holds " + se.length + " release stamps (D-REL-STAMP: exactly one)");
            if (!se.length && wc) throw bad("T3", "the pack holds no release stamp, but the pointer names the source commit " + String(wc).slice(0, 8) + " (D-REL-STAMP)");
            if (se.length) {
                try { st = parseStamp(R.text(zipRead(R, se[0]))); } catch (x1) { throw bad("T2", String(x1 && x1.message || x1)); }
                var calls = st ? st.name + (st.commit ? " (" + st.commit.slice(0, 8) + ")" : "") : "no release (the stamp cannot be read)";
                if (!st || !wn || st.name !== wn || (wc && st.commit !== wc)) throw bad("T3", "the pack calls itself " + calls + ", the pointer " + (wn || "?") + (wc ? " (" + String(wc).slice(0, 8) + ")" : "") + " (D-REL-STAMP)");
            }
        }
        try {
            for (i = 0; i < entries.length; i++) {
                e = entries[i];
                if (e.name === "pack-manifest.json") { man = JSON.parse(R.text(zipRead(R, e))); continue; }
                m = SAFE.exec(e.name);   // ARS-34-04.T1 D-REL-SCOPE: only userscripts/<safe name>.js, no sub-folders, no ".."
                if (m) files.push({ name: m[1], text: R.text(zipRead(R, e)) });
            }
        } catch (x) { throw bad("T2", String(x && x.message || x)); }
        if (!files.length) throw bad("T2", "no userscripts in the zip");
        if (!man || !man.files || !man.files.length) throw bad("T2", "the zip has no pack-manifest.json");
        var shaOf = {};
        man.files.forEach(function (f) { if (f && f.as) shaOf[String(f.as)] = String(f.sha256 || "").toLowerCase(); });
        files.forEach(function (f) {
            if (!shaOf[f.name]) throw bad("T2", f.name + " is not in the pack manifest");
            f.sha = sha256Text(f.text);
            if (f.sha !== shaOf[f.name]) throw bad("T2", f.name + ": its text is not the pack manifest's file (sha256)");
        });
        return { files: files, manifest: man, packVersion: man.packVersion || null };
    }

    /* the plan of an install (Wim's planFiles, over texts). io: { exists(n), readText(n) } on userscripts/<n> */
    function planFiles(pack, record, io) {
        var prev = safeNames(record && record.files, "files"), kept = safeNames(record && record.kept, "kept"), names = {};   // 0.3.4 (CR-B33-9)
        var plan = { add: [], change: [], same: [], conflict: [], remove: [], files: pack.files, packVersion: pack.packVersion };
        pack.files.forEach(function (f) {
            names[f.name] = true;
            if (!io.exists(f.name)) { plan.add.push(f); return; }
            var cur = io.readText(f.name);
            if (cur != null && cur === f.text) { plan.same.push(f); return; }
            /* ARS-34-04.T2 D-REL-OWN: a document this updater did not install and that does not look like DMA is the player's (the
               updater's own file is never the player's, A6) */
            if (f.name !== SELF && (kept.indexOf(f.name) >= 0 || (prev.indexOf(f.name) < 0 && !looksDma(f.name, cur)))) { plan.conflict.push(f); return; }
            plan.change.push(f);
        });
        prev.forEach(function (n) { if (!names[n] && n !== SELF && kept.indexOf(n) < 0 && io.exists(n)) plan.remove.push(n); });
        /* 0.5.1 (CR-F1-2): a pack without a release stamp (published before B33d) never leaves an older stamp behind - one a pack
           copied by hand put there names another release than the one installed; it is backed up and removed like any document */
        if (!names[STAMP_FILE] && plan.remove.indexOf(STAMP_FILE) < 0 && kept.indexOf(STAMP_FILE) < 0 && io.exists(STAMP_FILE)) plan.remove.push(STAMP_FILE);
        return plan;
    }
    /* 0.3.4 (CR-B33-9): a list of names read from the release record, only the safe ones (userscripts/<safe name>.js, no
       "/", "\" or sub-folder); a name that fails is skipped and reported (unsafeSeen, lastErr) */
    var unsafeSeen = [];
    function nameOk(n) { return typeof n === "string" && SAFE_NAME.test(n); }
    function safeNames(list, where) {
        var out = [];
        ((list && Object.prototype.toString.call(list) === "[object Array]") ? list : []).forEach(function (n) {
            if (nameOk(n)) { out.push(n); return; }
            var t = String(where || "record") + ": " + String(n).slice(0, 80);
            if (unsafeSeen.indexOf(t) < 0) { unsafeSeen.push(t); if (unsafeSeen.length > 20) unsafeSeen.shift(); }
            lastErr = "a name in dma-update.json is not a safe userscript name and is skipped (" + t + ")";
        });
        return out;
    }
    function safeKeys(o, where) { return safeNames(o && typeof o === "object" ? Object.keys(o) : [], where); }
    function stampOf(ms) { return new Date(ms).toISOString().replace(/[:.]/g, "-").slice(0, 19); }
    /* a backup folder name that no backup has yet (two installations in one second never share one; ELS-45: none is written over) */
    function freshStamp(suffix) { var base = stampOf(Date.now()) + (suffix || ""), s = base, n = 1; while (io("exists", BACKUP_DIR + "/" + s)) s = base + "-" + (n++); return s; }

    /* ================= file means: the store, or bootIo before DMA exists ================= */

    /* store acts on names under the client folder; userscripts are "userscripts/<n>" */
    function storeIo(op, a, b, c) {
        var F = root.DMA_File;
        if (op === "exists") return F.exists(a);
        if (op === "readText") return F.readText(a);
        if (op === "writeText") return F.writeText(a, b);
        if (op === "move") return F.move(a, b, c);
        if (op === "copy") return F.copy(a, b);
        if (op === "remove") { F.remove(a); return F.exists(a) ? { ok: false, error: F.lastError(a) || "not removed" } : { ok: true }; }
        return { ok: false, error: "unknown file act " + op };
    }
    /* Bootstrap exception (author 2026-11-29, proposal 3.2; architect B33 A7): the only raw file access in the pack outside the
       store, used only while DMA_File is not loaded (the first install). Every call is guarded by !root.DMA_File. */
    /* bootstrap-io:begin */
    function bootIo(op, a, b, c) {
        var x = A();
        function none() { return op === "exists" ? false : (op === "readText" ? null : { ok: false, error: "no AIR file API" }); }
        if (!x || !x.File || !x.FileStream || !x.FileMode) return none();
        function f(n) { return new x.File(x.File.applicationDirectory.resolvePath(String(n)).nativePath); }
        function parentOf(d) { try { var p = d.parent; if (p && !p.exists) p.createDirectory(); } catch (_) {} }
        var st, opened = false;
        try {
            if (op === "exists") return f(a).exists;
            if (op === "readText") {
                var fr = f(a); if (!fr.exists) return null;
                st = new x.FileStream();
                try { st.open(fr, x.FileMode.READ); opened = true; return st.readUTFBytes(st.bytesAvailable); }
                finally { if (opened) { try { st.close(); } catch (_) {} } }
            }
            if (op === "writeText") {   // text first, <name>.tmp, closed in finally, moved over the target (the store's rules)
                if (typeof b !== "string") return { ok: false, error: "text is not a string" };
                var ft = f(a), tmp = f(String(a) + ".tmp");
                parentOf(ft);
                st = new x.FileStream();
                try {
                    try { st.open(tmp, x.FileMode.WRITE); opened = true; st.writeUTFBytes(b); }
                    finally { if (opened) { try { st.close(); } catch (_) {} } }
                    tmp.moveTo(ft, true);
                } catch (we) { try { if (tmp.exists) tmp.deleteFile(); } catch (_) {} throw we; }   // 0.3.4 (CR-B33-10): no <name>.tmp left (the store's F4)
                return { ok: true };
            }
            if (op === "move" || op === "copy") {
                var s = f(a), d = f(b);
                if (!s.exists) return { ok: false, error: op + ": no source " + a };
                if (d.exists && (op === "copy" || !c)) return { ok: false, error: op + ": the target exists" };
                parentOf(d);
                if (op === "move") s.moveTo(d, !!c); else s.copyTo(d, false);
                return { ok: true };
            }
            if (op === "remove") { var r = f(a); if (r.exists) r.deleteFile(); return { ok: true }; }
            return { ok: false, error: "unknown file act " + op };
        } catch (e) { return op === "exists" ? false : (op === "readText" ? null : { ok: false, error: String(e && e.message || e).slice(0, 200) }); }
    }
    /* bootstrap-io:end */
    function io(op, a, b, c) { return !root.DMA_File ? bootIo(op, a, b, c) : storeIo(op, a, b, c); }   // A1.2: chosen per call
    function us(n) { return "userscripts/" + n; }
    /* the installer's view of userscripts/ */
    var scripts = {
        exists: function (n) { return !!io("exists", us(n)); },
        readText: function (n) { return io("readText", us(n)); }
    };

    /* a JSON file next to the client: { state: ok|missing|unreadable|corrupt, value } (a corrupt one of the updater's own is
       kept as .bad-<ms>; another's file, the restart hold, is only read) */
    function readJsonFile(name, readOnly) {
        if (!io("exists", name)) return { state: "missing" };
        var t = io("readText", name);
        if (t == null) return { state: "unreadable" };
        try { return { state: "ok", value: JSON.parse(t), text: t }; }
        catch (_) { if (!readOnly) keepBad(name, t); return { state: "corrupt" }; }
    }
    /* 0.4.1 (CR-B33-19): a damaged file of the updater's own is copied to <name>.bad-<ms> once per content (a tick reads the
       record many times; a lock on writing must not pile up copies) */
    var badSeen = {};
    function keepBad(name, text) {
        var h = sha256Text(String(text == null ? "" : text));
        if (badSeen[name] === h) return;
        var w = io("copy", name, name + ".bad-" + Date.now());
        if (w && w.ok === true) badSeen[name] = h;
    }

    /* ================= the release record (AR33's document; the facts of RELEASE and INSTALLATION) ================= */

    /* ARS-34-02.T3 D-REL-RECORD: the record reads (ok, missing, or corrupt and kept as .bad); unreadable holds every write.
       0.4.0 (B33a, the architect's D-REL-RECORD ruling, B3): only "unreadable" (the means reports the read failed) is a means
       state; a record that reads but does not parse, or parses to a shape the updater cannot use (not an object), is kept
       as .bad and read as empty - it is no deferral, its time runs */
    function readRecord() {
        var r = readJsonFile(RECORD), now = nowMs();
        /* 0.4.1 (B33-T10, CR-B33-16): a failed read is the record means state too - from the last successful read of the
           record (the means worked until then), or, when this session has not read it yet (a start that finds it
           unreadable), from the record's own aliveAt once it reads again; taken off the clocks like a failed write */
        if (r.state === "unreadable") { if (!recordDown) { if (recordOkAt) recordDown = recordOkAt; else recordDownFromAlive = true; } return { ok: false, value: null, state: "unreadable" }; }
        if (recordDownFromAlive && !recordDown) recordDown = (r.state === "ok" && r.value && typeof r.value === "object" && isoMs(r.value.aliveAt)) || now;   // 0.5.0 (B33d): isoMs
        recordDownFromAlive = false; recordOkAt = now;
        if (r.state === "ok" && (!r.value || typeof r.value !== "object" || isArr(r.value))) { keepBad(RECORD, r.text); return { ok: true, value: null, state: "shape" }; }
        return r.state === "ok" ? { ok: true, value: r.value } : { ok: r.state === "missing" || r.state === "corrupt", value: null, state: r.state };
    }
    /* 0.4.0 (B33a section 4): a failed write of the release record is a named means state - the time from the first failed
       write to the next one that succeeds is taken off every running clock of the record in that write. 0.4.1 (B33-T10): a
       failed read as well (readRecord), and while it lasts pausedOf counts it, so no limit decides on it before that write */
    var recordDown = 0, recordDownFromAlive = false, recordOkAt = 0;
    function writeRecord(v) {
        if (v && !v.format) v.format = FORMAT;
        var now = nowMs();
        if (recordDown && v && typeof v === "object") { var down = Math.max(0, now - recordDown); eachClock(v, function (c) { if (!c.pausedSince) c.pausedMs = (c.pausedMs || 0) + Math.min(down, Math.max(0, now - (c.from || now))); }); }
        var w = io("writeText", RECORD, JSON.stringify(v, null, 1));
        if (!w || w.ok !== true) { if (!recordDown) recordDown = recordWrittenAt || now; }   // 0.4.1: from the last successful write (the means worked until then; at most one tick more, as DMA not running counts from aliveAt)
        else { recordDown = 0; recordOkAt = now; recordWrittenAt = now; }
        return w;
    }
    var recordWrittenAt = 0;
    /* 0.4.1 (B33-T14 b): the agenda's time - the now of the tick, the start or the period that runs (a test injects it), else
       the wall clock; the record means state (recordDown) is measured on it */
    var agendaNow = null;
    function nowMs() { return agendaNow != null ? agendaNow : Date.now(); }
    function atNow(now, fn) { var prev = agendaNow; agendaNow = now; try { return fn(); } finally { agendaNow = prev; } }
    function edit(fn) {   // read, change, write the record in one go (every caller re-reads: no stale copy is written back)
        var r = readRecord(); if (!r.ok) return { ok: false, error: "the release record cannot be read (" + r.state + ")" };
        var s = r.value || {}; fn(s); return writeRecord(s);
    }
    function rec() { return readRecord().value || {}; }
    var INSTALL_FIELDS = ["name", "sha", "packVersion", "installedAt", "files", "kept", "own", "docs", "keptSha", "kind", "madeFor", "acceptedAt"];
    function installFacts(s) { var o = {}; INSTALL_FIELDS.forEach(function (k) { if (s && s[k] !== undefined) o[k] = s[k]; }); return JSON.parse(JSON.stringify(o)); }
    /* ELS-42 R-REL-KEPT-ONCE: a release (name and sha256) is kept at most once */
    function isKept(s, rel) { return !!rel && (s.releases || []).some(function (r) { return r.name === rel.name && r.sha === rel.sha; }); }
    /* 0.4.0 (B33a section 5): PK33 [release] is kept holds from TK33/ac - the entry carries acceptedAt. 0.4.1 (CR-B33-14):
       once 0.4.1 has marked the record (keptFrom) only acceptedAt is read (a missing handle proves nothing); the entries of
       0.3.x are marked acceptedAt "legacy" once (markLegacyKept: at the start, and before 0.4.1 writes an entry of its own);
       a record not marked yet is read by 0.4.0's migration rule */
    function keptAccepted(s, rel) { return !!rel && (keptInRecord(s, rel) || keptInBook(s, rel)); }
    function keptInRecord(s, rel) {
        return !!rel && (s.releases || []).some(function (r) { return r.name === rel.name && r.sha === rel.sha && (!!r.acceptedAt || (!s.keptFrom && !(s.keeping || {})[relKey(rel)])); });
    }
    /* 0.4.2 (CR-B33-26, ruling section 5): TK33/ac read from the book where it can answer (the latest case of the release key:
       its open set, else its closed list); a bootstrap case from the record (A5.3). No mark is written before the accept: an
       intention is not the C-fact. When the book cannot answer (a closed case after a restart, debt D-3), the release is not
       known to be kept. */
    function keptInBook(s, rel) {
        var key = relKey(rel), c = (s.cases || {})["TK33@" + key], G;
        if (c && c.book === "record") return c.state === "accepted";
        G = gw(); if (!G) return false;
        try { return G.state("TK33", key) === "accepted"; } catch (_) { return false; }
    }
    /* the 0.3.x migration rule of 0.4.0 (an entry without acceptedAt counts when no keeping of it is open), applied once and
       recorded (keptFrom), so that 0.4.1's own entries without acceptedAt never count; the book is asked as well */
    function markLegacyKept(s) {
        if (s.keptFrom) return;
        (s.releases || []).forEach(function (r) {
            if (!r || r.acceptedAt || !r.name) return;
            var k = relKey(r), st = stateOf("TK33", k);
            if (!(s.keeping || {})[k] && (st === null || st === "accepted")) r.acceptedAt = "legacy";
        });
        s.keptFrom = VERSION;
    }

    /* ================= the C-acts: the gateway, or the release record in bootstrap (A5) ================= */

    var AFTER = { request: "requested", promise: "promised", decline: "declined", declare: "declared", accept: "accepted", reject: "rejected" };
    var BACK = { "revoke request": "initial", "revoke promise": "requested", "revoke declare": "promised", "revoke accept": "declared" };
    var ENDED = { accepted: 1, declined: 1, initial: 1, rejected: 1 };   // r4 G2: a reject ends the case (TK90, TK34; TK32 and TK33 have none)
    function gw() {
        try { var G = root.GCAF_Transactions, R = root.DMA_Rules, T = root.DMA_Tx;
              return G && typeof G.act === "function" && R && typeof R.roles === "function" && R.roles("TK34") && T && typeof T.state === "function" ? G : null; } catch (_) { return null; }
    }
    var refusals = [];
    /* 0.4.3 (B33 round 2 section 1, B33-T18): the transaction book's file exists but cannot be read (DMA_Tx.held(), book 0.4.32):
       the state of every case is unknown - the updater's view answers undefined, no one-open rule answers "none open". A
       held() that throws counts as held (fail closed). */
    var HELD_ONE_OPEN = "R-REL-ONE-OPEN cannot be assessed: the transaction book cannot be read";
    function bookHeldNow() { try { var T = root.DMA_Tx; return !!(T && typeof T.held === "function" && T.held()); } catch (_) { return true; } }
    /* 0.4.4 (round 3 section 3, B33-T22): when the book was first held - DMA_Tx.status().held.since, else null (the caller
       takes the tick) */
    function bookHeldSince() {
        try {
            var h = root.DMA_Tx.status().held;
            return h && h.since ? isoMs(h.since) : null;   // 0.5.0 (B33d, architect A3): the one ISO reader (its parser moved out to isoMs)
        } catch (_) { return null; }
    }
    /* 0.4.3 (section 2, B33-T19): bootstrap means that the transaction book (DMA_Tx) is not loaded; once it is, a case is the book's */
    function txLoaded() { try { var T = root.DMA_Tx; return !!(T && typeof T.list === "function"); } catch (_) { return false; } }
    /* one C-act of tk on the case key, performed by role `by`, naming its clause (rule) and, for a decline, reject or revocation,
       its reason. A case is booked where its first act was booked: the transaction book through the gateway whenever it is
       loaded, else the release record (bootstrap); a bootstrap case is never replayed into the book (A5.3).
       TODO B31-Q12: the blue cases (TK34, TK90) go to the blue book once it exists; until then the transaction book, one by one. */
    /* answer (0.3.4, CR-B33-5): on a revocation, {who, rule} of the party that answers it; kept on the case until it is
       answered, so the agenda (answerRevocations) answers a revocation whose allow was refused */
    function tx(tk, act, key, by, rule, data, reason, answer) {
        var r0 = readRecord(); if (!r0.ok) return { ok: false, why: "the release record cannot be read (" + r0.state + ")" };
        var s = r0.value || {}, id = tk + "@" + key, cases = s.cases || {}, c = cases[id], G = gw(), d = {}, k, now = Date.now();
        for (k in (data || {})) if (data.hasOwnProperty(k) && data[k] != null && typeof data[k] !== "object") d[k] = data[k];
        if (rule) d.rule = rule;
        if (!c && !G && txLoaded()) return { ok: false, why: "the coordination gateway or the backbone catalogue is not loaded: the transaction book is loaded, so no new case is booked in the release record (B33 round 2 section 2)" };   // 0.4.3 (B33-T19): postponed on the means state "not loaded"
        if (!c) c = cases[id] = { book: G ? "gateway" : "record", tk: tk, key: key, at: now };
        if (c.book === "gateway") {
            if (!G) return { ok: false, why: "the coordination gateway is not loaded (the case is in the transaction book)" };
            var o = { by: by, data: d }; if (reason) o.reason = reason;
            /* 0.4.2 (R4): an act the book did not take is not booked again for that case until the book's state changes */
            var nb = unbooked[id];
            if (nb && nb.act === act && nb.sig === bookSig(tk, key)) return { ok: false, notBooked: true, why: nb.why };
            var r = G.act(tk, act, key, o);
            if (!r.ok) { refusals.push({ at: now, tk: tk, act: act, key: key, why: r.why }); if (refusals.length > 20) refusals.shift(); lastErr = tk + " " + act + " refused by the gateway: " + r.why; return r; }
            if (!bookTook(tk, key, act)) {   // 0.4.2 (R4): the means reported success, the book did not take the act - no means state (A3), the time runs
                var sig = bookSig(tk, key), nbw = "the book did not take the act: the " + act + " of " + tk + " " + key + " was answered ok by the gateway, but the transaction book's case is " + sig + " (not booked)";
                unbooked[id] = { act: act, sig: sig, why: nbw, at: iso(now) };
                refusals.push({ at: now, tk: tk, act: act, key: key, why: nbw }); if (refusals.length > 20) refusals.shift();
                lastErr = nbw;
                return { ok: false, notBooked: true, why: nbw };
            }
            delete unbooked[id];
            c.state = r.state; c.at = now;
            if (BACK[act]) c.revoking = act; else if (act === "allow" || act === "refuse") c.revoking = null;   // 0.3.4 (CR-B33-5): the book's state does not name a revocation
        } else {
            if (act === "request" && c.state && !ENDED[c.state]) return { ok: false, refused: true, why: "a request for an open case (" + c.state + ")" };
            if (BACK[act]) c.revoking = act;
            else if (act === "allow") { c.state = BACK[c.revoking] || c.state; c.revoking = null; }
            else if (act === "refuse") c.revoking = null;
            else if (AFTER[act]) c.state = AFTER[act];
            c.at = now;
            var line = { t: iso(now), tk: tk, act: act, caseId: key, role: by, actor: NAMES[by] || by };
            if (reason) line.reason = reason;
            for (k in d) if (!(k in line)) line[k] = d[k];
            s.acts = (s.acts || []).concat([line]).slice(-300);
        }
        if (BACK[act]) {
            c.answer = answer && answer.who ? { who: answer.who, rule: String(answer.rule || "") } : null;
            if (c.answer && answer.withdraw) c.answer.withdraw = { name: String(answer.withdraw.name || ""), sha: String(answer.withdraw.sha || "") };   // 0.4.0 (B33a, ARS-33-14-LIMIT): the kept entry the allow withdraws
        }
        else if (act === "allow" || act === "refuse") delete c.answer;
        s.cases = cases; prune(s);
        var w = writeRecord(s);
        if (!w || w.ok !== true) return { ok: c.book === "gateway", state: c.state, why: "the release record could not be written: " + (w && w.error) };
        return { ok: true, state: c.state, book: c.book };
    }
    /* 0.4.2 (R4): the acts the book did not take, per case ({act, sig: the book's state then, why, at}); shown in the dialog */
    var unbooked = {};
    function bookSig(tk, key) { var b = bookCase(tk, key); return b ? (b.state || "none") + (b.revoking ? " (" + b.revoking + ")" : "") : "unknown"; }
    /* did the book take the act: the state it leads to, the revocation it opens, or the revocation it answers (a book without
       open() is not asked: as before) */
    function bookTook(tk, key, act) {
        var b = bookCase(tk, key);
        if (!b || !b.known) return true;
        if (AFTER[act]) return b.state === AFTER[act] && !b.revoking;
        if (BACK[act]) return b.revoking === act;
        if (act === "allow" || act === "refuse") return !b.revoking;
        return true;
    }
    function prune(s) {   // ended cases are kept a day, then only the act lines (bootstrap) stay as evidence
        var now = Date.now(); Object.keys(s.cases || {}).forEach(function (id) { var c = s.cases[id]; if (c && ENDED[c.state] && now - (c.at || 0) > 86400000) delete s.cases[id]; });
    }
    /* 0.4.1 (B33-T11, CR-B33-13): the book is the case state. A case booked through the gateway is read from the transaction
       book - its state (GCAF_Transactions.state) and its open revocation (DMA_Tx.open's revoking, with the act in its
       history) - never inferred from the release record's index, which a failed write can leave behind; undefined when the
       book cannot be read now. A case the record has not indexed is the book's whenever the gateway is loaded. */
    function bookOf() { try { var T = root.DMA_Tx; return T && typeof T.open === "function" ? T : null; } catch (_) { return null; } }
    function bookCase(tk, key) {
        if (bookHeldNow()) return undefined;   // 0.4.3 (B33-T18): the book is held - unknown
        var G = gw(); if (!G) return undefined;
        var st, T = bookOf(), e = null, rev = null, i, h;
        try { st = G.state(tk, key); } catch (_) { return undefined; }
        if (T) { try { e = T.open(tk, key); } catch (_) { e = null; } }
        if (e && e.revoking) for (h = e.history || [], i = h.length - 1; i >= 0; i--) if (h[i] && h[i].act === e.revoking) { rev = h[i]; break; }
        return { state: (e && e.state) || st || null, known: !!T, revoking: (e && e.revoking) || null, rev: rev, entry: e };
    }
    /* the case as the updater sees it: {state, revoking, answer, c (the record's index entry), b (the book's case)} */
    function caseView(tk, key) {
        if (bookHeldNow()) return undefined;   // 0.4.3 (B33-T18): the book is held - the state of every case is unknown
        var c = (rec().cases || {})[tk + "@" + key] || null;
        if (c && c.book === "record") return { state: c.state || null, revoking: c.revoking || null, answer: c.revoking ? (c.answer || null) : null, c: c, b: null };   // bootstrap: the record is the book (A5.3)
        if (!c && !gw()) return txLoaded() ? undefined : { state: null, revoking: null, answer: null, c: null, b: null };   // 0.4.3 (B33-T19): with the book loaded and no gateway the state is unknown, not "no case"
        var b = bookCase(tk, key); if (b === undefined) return undefined;
        var revoking = b.known ? b.revoking : ((c && c.revoking) || null);   // a book without open(): the record's view (0.3.4)
        var answer = !revoking ? null : (c && c.revoking === revoking && c.answer && c.answer.who) ? c.answer : answerFromBook(tk, b);
        return { state: b.state, revoking: revoking, answer: answer, c: c, b: b };
    }
    /* who answers an open revocation the record lost (its write failed after the act was booked): the party that did not
       revoke - the executor answers the initiator's revocations (revoke request, accept, reject), the case's requester the
       executor's (the backbone's roles; the requester from the book's request act); the clause is the revocation's own, and
       for ARS-33-14-LIMIT.T1 AR33's withdraw of the kept entry the act names (release, sha) */
    function answerFromBook(tk, b) {
        if (!b || !b.revoking) return null;
        var R = root.DMA_Rules, roles = null; try { roles = R && typeof R.roles === "function" ? R.roles(tk) : null; } catch (_) { roles = null; }
        if (!roles || !roles.executor) return null;
        var who = null, rule = String((b.rev && b.rev.rule) || (b.entry && b.entry.data && b.entry.data.rule) || ""), d = (b.entry && b.entry.data) || {};
        if (/^revoke (request|accept|reject)$/.test(b.revoking)) who = roles.executor.id;
        else {
            var h = (b.entry && b.entry.history) || [], rq = null, i, ids = (roles.initiators || []).concat(roles.selfActivating ? [roles.executor] : []);
            for (i = 0; i < h.length; i++) if (h[i] && h[i].act === "request") { rq = h[i]; break; }
            ids.forEach(function (r) { if (!who && r && rq && (String(rq.actor) === String(r.name) || String(rq.actor) === String(r.id))) who = r.id; });
            if (!who && ids.length === 1) who = ids[0].id;
        }
        if (!who) return null;
        var an = { who: who, rule: (rule || "the revocation") + " (the " + (NAMES[who] || who) + " allows; answerer from the transaction book)" };
        if (tk === "TK33" && /^ARS-33-14-LIMIT/.test(rule) && d.release) an.withdraw = { name: String(d.release), sha: String(d.sha || "") };
        return an;
    }
    /* the state of a case: the book's (gateway) or the record's (bootstrap); "revoking" while a revocation is open; undefined
       when its book cannot be read now */
    function stateOf(tk, key) {
        if (!key) return null;
        var v = caseView(tk, key);
        if (v === undefined) return undefined;
        return v.revoking ? "revoking" : v.state;
    }
    function revokingOf(tk, key) { var v = caseView(tk, key); return (v && v.revoking) || null; }
    /* 0.3.4 (CR-B33-5): answer the open revocation of a case by the party recorded with it (true when none is open). 0.4.1:
       the open revocation is the book's, the answerer the record's or else the book's (B33-T11); answerWhy says why an
       answer failed (CR-B33-18) */
    var answerWhy = "";
    function answerRev(tk, key) {
        answerWhy = "";
        var v = caseView(tk, key);
        if (v === undefined) { answerWhy = "the coordination gateway is not loaded (the case is in the transaction book)"; return false; }
        if (!v.revoking) {   // nothing open: the record's view follows the book
            if (v.c && v.c.revoking && v.c.book !== "record") edit(function (s) { var x = (s.cases || {})[tk + "@" + key]; if (x) { x.revoking = null; delete x.answer; } });
            return true;
        }
        var an = v.answer;
        if (!an || !an.who) { answerWhy = "no party is known to answer the " + v.revoking + " of " + tk + " " + key; return false; }
        if (an.withdraw) {   // 0.4.0 (B33a, ARS-33-14-LIMIT.T1; B1): AR33 withdraws the kept entry in the step of its allow; a failed write postpones the allow (a means state) and the revocation stays on the agenda
            var wd = an.withdraw, w0 = edit(function (s) { s.releases = (s.releases || []).filter(function (r) { return !(r.name === wd.name && r.sha === wd.sha && !r.acceptedAt); }); });
            if (!w0 || w0.ok !== true) { answerWhy = "the release record could not be written: the kept entry of " + wd.name + " could not be withdrawn (" + ((w0 && w0.error) || "not written") + "); the allow is taken up again on the next tick"; lastErr = answerWhy; return false; }
        }
        var r = tx(tk, "allow", key, an.who, an.rule || "the revocation is allowed");
        if (!r.ok && (!v.c || v.c.book !== "record") && /without a revocation to answer/.test(String(r.why || ""))) {   // the book has no open revocation: the updater's view follows it
            edit(function (s) { var x = (s.cases || {})[tk + "@" + key]; if (x) { x.revoking = null; delete x.answer; } });
            return true;
        }
        if (!r.ok) answerWhy = String(r.why || "the allow was not booked");
        return !!r.ok;
    }
    /* the agenda: every revocation of the updater that is not yet answered is answered (its allow was refused or cut); 0.4.1
       (B33-T11): also an open revocation of TK32/33/34/90 the book holds and the record lost */
    function answerRevocations(list) {
        var cs = rec().cases || {}, seen = {};
        Object.keys(cs).forEach(function (id) { var c = cs[id]; if (c && c.revoking && c.tk && c.key) { seen[id] = 1; answerRev(c.tk, c.key); } });
        var open = list === undefined ? bookOpen() : list;
        (open || []).forEach(function (t) { if (t && t.revoking && REL_TKS[t.tk] && !seen[t.tk + "@" + t.key]) { seen[t.tk + "@" + t.key] = 1; answerRev(t.tk, t.key); } });
    }
    /* 0.4.2 (R1, R3): the book's open cases of the updater's four kinds (of one kind with tk); null when the book cannot be listed.
       0.4.3 (B33 round 2 sections 1 and 2): read through DMA_Tx.list whenever the book is loaded and not held - without the
       gateway (B33-T19); null while the book is held (B33-T18) */
    function bookOpen(tk) {
        var T = bookOf(), l = null;
        if (!T || typeof T.list !== "function" || bookHeldNow()) return null;
        try { l = T.list(tk ? { open: true, tk: tk } : { open: true }); } catch (_) { return null; }
        return (l || []).filter(function (t) { return t && REL_TKS[t.tk] && t.key != null; });
    }
    /* open as DFS-86 and the one-open rules read it: not yet accepted, declined, rejected or revoked (the book keeps a declined
       or rejected instance in its open set until it archives it), or with a revocation open */
    function openInBook(t) { return !!t && (!!t.revoking || !ENDED[t.state]); }
    /* 0.4.2 (R1): the updater's agenda reads the book - once per tick and at the start: every open case of TK32/33/34/90
       without a handle is adopted, then every open revocation is answered (answerRevocations) */
    function agendaBook(now) {
        var list = gw() ? bookOpen() : null;   // 0.4.3: adoption needs the gateway (the adopted case's acts go through it); null while the book is held
        if (list && list.length) adoptFromBook(list, now);
        answerRevocations(list || []);
    }
    var REC_LOST = "the release record (dma-update.json) no longer held its handle (lost: B3 reads a record that does not parse as empty); the handle was rebuilt from the transaction book";
    /* the book's time of the C-fact that led to the case's current state (A2: counted from something that happened) */
    function stateTime(t) {
        var want = { requested: "request", promised: "promise", declared: "declare" }[t.state], h = t.history || [], i;
        for (i = h.length - 1; i >= 0; i--) if (h[i] && (h[i].act === want || h[i].act === "allow") && Number(h[i].at)) return Number(h[i].at);
        return Number(t.at) || Number(t.since) || nowMs();
    }
    /* the revocation's act line in the book's history (its rule and reason) */
    function revOf(t) { var h = t.history || [], i; for (i = h.length - 1; i >= 0; i--) if (h[i] && h[i].act === t.revoking) return h[i]; return {}; }
    function hasHandle(s, t) {
        var k = t.key;
        if (t.tk === "TK32") return !!((s.next && s.next.key === k) || (s.period && s.period.key === k));
        if (t.tk === "TK33") return !!(s.keeping && typeof s.keeping === "object" && s.keeping[k]);
        if (t.tk === "TK34") return !!(s.open && s.open.key === k);
        if (t.tk === "TK90") return !!((s.pointer && s.pointer.key === k) || (s.packs || []).some(function (p) { return p && p.key === k; }));
        return true;
    }
    /* a slot (next, period, open, pointer) is free when it holds no handle, or the handle of a case that is not open (neither
       in the book nor, for a bootstrap case, in the record) */
    function slotFree(s, h, tk, openKeys) {
        if (!h || !h.key) return true;
        var c = (s.cases || {})[tk + "@" + h.key];
        if (c && c.book === "record") return !!ENDED[c.state] && !c.revoking;
        return !openKeys[tk + "@" + h.key];
    }
    /* 0.4.2 (R1, R2): adopt the book's open cases that have no handle. No C-act is booked; each handle is marked rebuilt
       {at, state, why}; its clock counts from the book's time of its current state, with no means time recovered. A case
       whose slot is taken by another open case (one period, one installation, one pointer at a time) is adopted once the
       slot is free: its clock has run meanwhile, so its limit ends it then. */
    function adoptFromBook(list, now) {
        var s0 = rec(), openKeys = {}, todo;
        list.forEach(function (t) { if (openInBook(t)) openKeys[t.tk + "@" + t.key] = 1; });
        todo = list.filter(function (t) { return openInBook(t) && !hasHandle(s0, t); });
        if (!todo.length) return 0;
        var n = 0, names = [];
        var w = edit(function (s) {
            n = 0; names = [];
            todo.sort(function (a, b) { return (Number(a.since) || 0) - (Number(b.since) || 0); }).forEach(function (t) {
                if (hasHandle(s, t)) return;
                if (adoptOne(s, t, now, openKeys, list)) { n += 1; names.push(t.tk + " " + t.key + " (" + (t.revoking || t.state) + ")"); }
            });
        });
        if (!w || w.ok !== true || !n) return 0;
        lastErr = "adopted from the transaction book: " + names.slice(0, 4).join(", ") + (names.length > 4 ? " (+" + (names.length - 4) + ")" : "") + " - " + REC_LOST;
        return n;
    }
    function adoptOne(s, t, now, openKeys, list) {
        var d = t.data || {}, at = stateTime(t), st = t.state, rv = t.revoking ? revOf(t) : null;
        var mark = { at: iso(now), state: st, why: REC_LOST };
        if (t.revoking) mark.revoking = t.revoking;
        if (t.tk === "TK32") {
            var start = d.start || iso(Number(t.since) || at);
            if (st === "requested" && !t.revoking) {
                if (!slotFree(s, s.next, "TK32", openKeys)) return false;
                s.next = { key: t.key, start: start, at: iso(Number(t.since) || at), rebuilt: mark };   // a pending period: its clock is set at its start (ARS-32-14-LIMIT counts from max(start, client start))
                return true;
            }
            var h = { key: t.key, startedAt: start, start: start, clock: clockNew(at), rebuilt: mark };
            if (t.revoking) h.limit = { why: String((rv && rv.reason) || "revoked") + " (" + REC_LOST + ")", at: iso(now) };   // its revocation is answered, then T2 (periodLimit)
            if (st === "requested") { if (!slotFree(s, s.next, "TK32", openKeys)) return false; s.next = h; return true; }
            if (!slotFree(s, s.period, "TK32", openKeys)) return false;
            s.period = h;
            return true;
        }
        if (t.tk === "TK33") {
            var nm = d.release || (/^rel:(.+)@[0-9a-f]+$/.exec(String(t.key)) || [])[1] || "";
            s.keeping = s.keeping && typeof s.keeping === "object" && !isArr(s.keeping) ? s.keeping : {};
            var k = { key: t.key, name: nm, sha: d.sha || "", zip: "", path: "", dir: "", since: iso(at), clock: clockNew(at), rebuilt: mark };
            if (t.revoking) k.ending = { why: String((rv && rv.reason) || "revoked") + " (" + REC_LOST + ")", at: iso(now) };   // ARS-33-14-LIMIT resumed (keepLimit)
            s.keeping[t.key] = k;
            return true;
        }
        if (t.tk === "TK34") {
            if (!slotFree(s, s.open, "TK34", openKeys)) return false;
            var o = { key: t.key, kind: d.kind || "install", name: d.release || "", sha: d.sha || "", commit: d.commit || null, zip: "", path: "", madeFor: d.madeFor || "", replaceMine: [],
                      at: iso(Number(t.since) || at), ask: clockNew(st === "requested" ? at : (Number(t.since) || at)), rebuilt: mark };
            if (st === "promised" || st === "declared") { o.promisedAt = iso(at); o.clock = clockNew(at); }
            if (t.revoking === "revoke promise") o.ending = { how: "give-up", reason: String((rv && rv.reason) || "the promise was revoked") + " (" + REC_LOST + ")" };   // D-REL-GIVE-UP resumed, then ARS-34-07
            else if (t.revoking) o.ending = { how: "withdraw", rule: String((rv && rv.rule) || "the revocation") + " (the installer allows)", event: "TK34/rv-rq" };
            s.open = o;
            return true;
        }
        if (t.tk === "TK90") {
            var src = String(d.source || ""), pack = d.docKind === "release pack" || !!d.installation;
            var x = { key: t.key, at: iso(Number(t.since) || at), source: src, rebuilt: mark };
            if (st === "requested") x.ask = clockNew(at); else x.clock = clockNew(at);
            if (t.revoking) x.ending = { rule: String((rv && rv.rule) || "the revocation"), reason: String((rv && rv.reason) || "revoked") + " (" + REC_LOST + ")", after: "" };   // endTransport resumed
            if (!pack) {
                if (!slotFree(s, s.pointer, "TK90", openKeys)) return false;
                s.pointer = x;
                return true;
            }
            var inst = String(d.installation || ""), i34 = (list || []).filter(function (y) { return y.tk === "TK34" && y.key === inst; })[0];
            x.inst = inst; x.name = d.release || ((i34 && i34.data) || {}).release || ""; x.sha = d.sha || ((i34 && i34.data) || {}).sha || ""; x.commit = d.commit || ((i34 && i34.data) || {}).commit || null;
            x.path = src.indexOf(SOURCE) === 0 ? src.slice(SOURCE.length) : "";
            s.packs = (isArr(s.packs) ? s.packs : []).concat([x]);
            return true;
        }
        return false;
    }
    function isOpenCase(tk, key) { var st = stateOf(tk, key); return st === undefined || (!!st && !ENDED[st]); }
    function isEnded(tk, key) { var st = stateOf(tk, key); return st !== undefined && (!st || !!ENDED[st]); }
    /* a case key no case of tk has had (two requests in one millisecond never share a case) */
    function freshKey(tk, base) { var cs = rec().cases || {}, k = base, n = 1; while (cs[tk + "@" + k] || stateOf(tk, k)) k = base + "-" + (n++); return k; }
    function postpone(o, reason, means, retryMs) {   // ADR 0110: the case keeps its state; the means are taken up again
        var now = Date.now(), p = o.postponed || { since: iso(now), tries: 0 };
        p.reason = String(reason || "").slice(0, 240); p.means = means; p.tries = (p.tries || 0) + 1; p.next = now + (retryMs || 0);
        o.postponed = p;
        if (MEANS_STATES[means]) clockPause(o.clock, now); else clockRun(o.clock, now);   // 0.4.0 (B33a section 4): only a named means state stops the clock (a read-back mismatch does not, B33-T3)
        return p;
    }
    /* the clock of a time limit (construction.time_limits, r3 F5): {from, pausedMs, pausedSince}; it does not run while paused
       (postponed for a limit of the means, deferred, or waiting for the pack transport) */
    function clockNew(now, paused) { return { from: now, pausedMs: 0, pausedSince: paused ? now : null }; }
    function clockPause(c, now) { if (c && !c.pausedSince) c.pausedSince = now; }
    function clockRun(c, now) { if (c && c.pausedSince) { c.pausedMs = (c.pausedMs || 0) + Math.max(0, now - c.pausedSince); c.pausedSince = null; } }
    /* 0.4.1 (B33-T10): while the release record cannot be read or written (recordDown) that time does not run either; the next
       successful write books it into pausedMs (writeRecord) and ends recordDown, so it is counted once */
    function pausedOf(c, now) {
        if (!c) return 0;
        var down = recordDown && !c.pausedSince ? Math.max(0, Math.min(now - recordDown, now - (c.from || now))) : 0;
        return (c.pausedMs || 0) + (c.pausedSince ? Math.max(0, now - c.pausedSince) : 0) + down;
    }
    function clockAge(c, now) { return c ? Math.max(0, now - c.from - pausedOf(c, now)) : 0; }
    /* 0.4.0 (B33a): a refusal or failure on a case's clock - a named means state stops it, anything else lets it run */
    function clockOn(c, why, now) { if (meansOf(why)) clockPause(c, now); else clockRun(c, now); }
    /* every clock of the record (DMA not running: at start the time since the last tick is taken off the running ones) */
    function eachClock(s, fn) {
        var hs = [s.next, s.period, s.pointer, s.open].concat(s.packs || []), ks = s.keeping || {};
        Object.keys(ks).forEach(function (k) { hs.push(ks[k]); });
        hs.forEach(function (h) { if (h && typeof h === "object") { if (h.clock) fn(h.clock); if (h.ask) fn(h.ask); } });
    }
    /* 0.4.4 (round 3 section 3, B33-T22): the book held is a means state of every case at once (B33a section 4) - while
       bookHeldNow() every running clock of the record is paused on "book" (c.book = 1): from the start of the hold on the
       first tick that sees it (never before the clock's own start), from the tick on a later one; at the first tick after the
       book reads they run again. A clock paused on another means state is left as it is. bookPaused: null = not yet looked
       at this session (a pause a restart left in the record is ended once the book reads), false = nothing paused on it */
    var bookPaused = null;
    function bookClocks(now) {
        var held = bookHeldNow();
        if (!held && bookPaused === false) return;
        var need = false;
        eachClock(rec(), function (c) { if (held ? !c.pausedSince : c.book) need = true; });
        if (need) {
            var since = held && !bookPaused ? bookHeldSince() : null;
            edit(function (s) { eachClock(s, function (c) {
                if (held && !c.pausedSince) { c.pausedSince = Math.min(now, Math.max(since != null ? since : now, Number(c.from) || 0)); c.book = 1; }
                else if (!held && c.book) { clockRun(c, now); delete c.book; }
            }); });
        }
        bookPaused = held;
    }
    /* why a case past its limit was not done: the last act refused on a rule (a refusal on a means state is not named) */
    function refusedWhy(h, none) { return h && h.refused && !meansOf(h.refused.why) ? "the " + h.refused.act + " was refused (" + String(h.refused.why || "").slice(0, 160) + ")" : none; }

    /* ================= blue: the document transporter (AR90; TK90) ================= */

    /* a transport error: a limit of the means (network error, timeout) postpones; absent (the source answers 404) is the
       source's answer, ARS-90-04-ABSENT (r3 F1) */
    function absentErr(url) { return { absent: true, message: "the source answers that " + url + " is not there" }; }
    function isAbsent(err) { return !!(err && typeof err === "object" && err.absent); }
    function errText(err) { return String(err && err.message || err); }
    function getText(url, done) {
        try {
            root.jQuery.ajax({ url: url, dataType: "text", cache: false, global: false, timeout: 20000 })
                .done(function (t) { done(null, t); }).fail(function (x) { done(x && x.status === 404 ? absentErr(url) : "HTTP " + (x && x.status) + " " + url); });
        } catch (e) { done("no transport: " + e); }
    }
    function getBinary(url, done) {
        var a = A(), called = false, status = 0;
        function once(err, data) { if (!called) { called = true; done(err, data); } }
        try {
            var l = new a.URLLoader();
            l.dataFormat = a.URLLoaderDataFormat.BINARY;
            if (a.HTTPStatusEvent && a.HTTPStatusEvent.HTTP_STATUS) l.addEventListener(a.HTTPStatusEvent.HTTP_STATUS, function (e) { status = Number(e && e.status) || 0; });
            l.addEventListener(a.Event.COMPLETE, function () { if (status === 404) once(absentErr(url)); else once(null, l.data); });
            l.addEventListener(a.IOErrorEvent.IO_ERROR, function (e) { once(status === 404 ? absentErr(url) : "download failed: " + (e && e.text)); });
            l.addEventListener(a.SecurityErrorEvent.SECURITY_ERROR, function (e) { once("download blocked: " + (e && e.text)); });
            l.load(new a.URLRequest(url + "?t=" + Date.now()));
        } catch (e2) { once("no transport: " + e2); }
    }
    function airReader(ba) {   // Wim's ByteArray reader, with text() and all()
        var a = A(); ba.endian = a.Endian.LITTLE_ENDIAN;
        function exact(b) {   // byte by byte: the exact bytes (a charset read may map some)
            var out = [], chunk = [], i; b.position = 0;
            for (i = 0; i < b.length; i++) { chunk.push(b.readUnsignedByte()); if (chunk.length === 8192) { out.push(String.fromCharCode.apply(null, chunk)); chunk = []; } }
            out.push(String.fromCharCode.apply(null, chunk)); return out.join("");
        }
        return { length: ba.length,
            u16: function (o) { ba.position = o; return ba.readUnsignedShort(); },
            u32: function (o) { ba.position = o; return ba.readUnsignedInt(); },
            slice: function (o, n) { var out = new a.ByteArray(); if (n) { ba.position = o; ba.readBytes(out, 0, n); } return out; },
            inflate: function (b) { b.inflate(); return b; },
            size: function (b) { return b.length; },
            bin: function (b) { b.position = 0; return b.readMultiByte(b.length, "iso-8859-1"); },
            binExact: exact,
            text: function (b) { b.position = 0; return b.readUTFBytes(b.length); },
            all: function () { return exact(ba); } };
    }
    /* the means of ARS-90-04.T1 D-TRANSPORT-WHOLE (replaced in the tests): the pointer document (latest.json, else the README
       with SHA256SUM.txt) and the pack as a zip reader; an error is a means reason (postponed), never a decline, except the
       source's answer that the document is not there ({absent: true}: ARS-90-04-ABSENT) */
    var transport = {
        fetchPointer: function (done) {
            getText(SOURCE + "latest.json", function (err, t) {
                if (!err) return done(null, { text: t, from: "latest.json" });
                getText(SOURCE + "README.md", function (e2, readme) {
                    if (e2) return done(isAbsent(err) && isAbsent(e2) ? absentErr(SOURCE + "latest.json and " + SOURCE + "README.md") : errText(err) + "; " + errText(e2));
                    var l = parseLatest(readme);
                    if (!l) return done(null, { readme: readme, sum: "", from: "README" });
                    getText(SOURCE + l.dir + "SHA256SUM.txt", function (e3, sum) { done(null, { readme: readme, sum: e3 ? "" : sum, from: "README" }); });
                });
            });
        },
        fetchPack: function (p, done) { getBinary(SOURCE + p.path, function (err, ba) { done(err, err ? null : airReader(ba)); }); },
        /* 0.3.4 (CR-B33-8): the release notes, a rendering-only fetch (no TK90 case: nothing is decided or installed on it)
           from the registered source of the document kind release notes (ARS-90-02.T1 D-TRANSPORT-SOURCE is read) */
        fetchNotes: function (pub, done) {
            var url = SOURCE + String(pub && pub.dir || "") + "RELEASE-NOTES.md";
            if (!pub || !pub.dir || !sourceOk("release notes", url)) return done("not the registered source of the release notes");
            getText(url, done);
        }
    };
    /* ARS-90-02.T1 D-TRANSPORT-SOURCE: the source of [document] is the registered source of its document kind */
    function sourceOk(kind, url) { var s = REGISTERED[kind]; return !!s && String(url || "").indexOf(s) === 0; }
    /* AR90 on a TK90 request: promise, or decline when the source is not the registered one */
    /* 0.4.0 (B33a): ask is the request's clock (the answer limit); the act records its paused time (data.meansMs, I6) */
    function transporterAssess(key, kind, url, ask, now) {
        var d = { docKind: kind, meansMs: pausedOf(ask, now || Date.now()) };
        if (sourceOk(kind, url)) return tx("TK90", "promise", key, "AR90", "ARS-90-02.T1 D-TRANSPORT-SOURCE", d);
        return tx("TK90", "decline", key, "AR90", "ARS-90-02.T1 D-TRANSPORT-SOURCE", d, "the source " + url + " is not the registered source of the document kind " + kind);
    }
    /* the handle of a TK90 case: the pointer or a pack entry */
    function transportHandle(s, kind, key) { return kind === "release pointer" ? (s.pointer && s.pointer.key === key ? s.pointer : null) : (s.packs || []).filter(function (x) { return x.key === key; })[0] || null; }
    /* 0.4.0 (B33a): a refused answer of AR90 keeps its handle (0.3.4 dropped the pointer's and left the case open); a named
       means state stops the answer clock, a refusal on a rule lets it run */
    function transportRefused(kind, key, act, why, now) {
        edit(function (s) { var h = transportHandle(s, kind, key); if (h) { h.refused = { act: act, why: String(why || "").slice(0, 200), at: iso(now) }; if (!h.ask) h.ask = clockNew(isoMs(h.at) || now); clockOn(h.ask, why, now); } });
        var R14 = "ARS-90-14-ANSWER.T1 D-TRANSPORT-NOT-ANSWERED", h1 = transportHandle(rec(), kind, key);
        lastErr = "document transporting (TK90 " + key + "): the " + act + " was refused (" + String(why || "").slice(0, 120) + "); "
            + (meansOf(why) ? "taken up again on the next tick"   // a named means state: postponed (the means text stays, R6)
               : act === "decline" ? "past its limit, " + R14 + " books its decline again on the next tick"
               : "it is declined past its limit at " + hhmm(limitAt(h1 && h1.ask, TK90_ANSWER_MS, now)) + ", " + R14);   // 0.4.2 (R6): a refusal on a rule names the limit clause that ends the case
    }
    /* ARS-90-14-ANSWER.T1 D-TRANSPORT-NOT-ANSWERED (B33a, type 14, AR90): a request not promised or declined within the
       answer limit (5 min of running time) is declined, with the act that was refused and the gateway's reason (B8) */
    function declineUnanswered(kind, key, now) {
        var h = transportHandle(rec(), kind, key) || {};
        var r = tx("TK90", "decline", key, "AR90", "ARS-90-14-ANSWER.T1 D-TRANSPORT-NOT-ANSWERED", { docKind: kind, meansMs: pausedOf(h.ask, now) }, "not answered within 5 min: " + refusedWhy(h, "the request was not assessed"));
        if (!r.ok) { transportRefused(kind, key, "decline", r.why, now); return false; }
        return true;
    }

    /* ================= green: the release watcher (AR32; TK32) ================= */

    var busy = false, msg = "", lastErr = "", doneMsg = "", notes = "", latest = null, inflight = {}, modeSeen = null;
    function updateMode() {   // AT156 the update mode of [player] (policy 0.2.97, A3); notify without a policy (bootstrap)
        try { var p = root.GCAF_PlayerPolicyInstance, v = p && typeof p.get === "function" ? p.get("update.mode") : null; return v === "install" || v === "off" ? v : "notify"; } catch (_) { return "notify"; }
    }
    /* one release watching period (ARS-32-10 .. 13): the pending next period (requested by the watcher itself; ARS-32-10
       requests it when a period is promised) is promised while the mode is not off (ARS-32-10.T1), the pointer is asked for
       (ARS-32-11.T1), and the period is declared at once (ARS-32-12, no wait link on TK90) and accepted (ARS-32-13). The
       first period (none pending) is the self-starter's own request; after ARS-32-02-OFF it is ARS-32-02-ON's fresh one. A
       call is a period that is due: the tick calls it at the start of the pending period, "Check now" (manual) at once. */
    var clientStart = 0;   // 0.4.0 (B33a): the client start (startUp); TK32 counts from max(the start of [period], the client start)
    function watch(manual, now) { now = now || Date.now(); return atNow(now, function () { return watchNow(manual, now); }); }
    function watchNow(manual, now) {
        if (updateMode() === "off") { switchOff(now); if (manual) { lastErr = "ARS-32-10.T1 R-REL-WATCH-ON: the update mode is off, no release watching period is opened"; render(); } return "off"; }
        periodLimits(now);   // ARS-32-14-LIMIT first: a period past its 3 min ends before another is acted on
        var s1 = rec();
        /* 0.4.1 (CR-B33-15): a period ARS-32-14-LIMIT marked is never promised or accepted here - its limit is resumed first
           (periodLimits, on every tick) until the case has ended */
        if ((s1.period && s1.period.key && s1.period.limit) || (s1.next && s1.next.key && s1.next.limit)) { if (manual) render(); return "limit"; }
        adoptPromisedNext(now);   // 0.4.1 (B33-T11): a promised next period whose move to period was lost is the period
        var p0 = rec().period, st0 = p0 && p0.key ? stateOf("TK32", p0.key) : null;
        if (st0 === "promised" || st0 === "declared") {   // a period a restart or a refusal cut: taken up and ended first
            if (!closePeriod(p0.key, now)) { if (manual) render(); return "refused"; }   // one period at a time: the open one goes first (its limit ends it)
        }
        var n = pendingPeriod();
        /* 0.5.0 (B33d section 1 row 8): a period is never taken before its start (nor with a start that cannot be read): the
           pending one is revoked (AR32 allows its own) and a period beginning now is requested under a fresh key */
        if (n && (n.start == null || now < n.start)) {
            if (!replacePending(n, now)) { if (manual) render(); return "refused"; }
            n = null; var early = true;
        }
        if (!n) {
            var s0 = rec();
            n = requestPeriod(now, s0.offAt ? "ARS-32-02-ON.R2 R-REL-WATCH-BACK-ON; ARS-32-02-ON.T1 R-REL-WATCH-FRESH" : early ? R_EARLY : "ARS-32-10 the first release watching period (self-activation)");
            if (!n) { lastErr = "the release watching period could not be opened: " + lastErr; render(); return "refused"; }
        }
        var key = n.key, start = n.start;   // 0.5.0 (B33d): taken at or after its start (0.4.x took it early: start min(start, now), from 1970 when the start was misread)
        edit(function (s) { if (s.next && s.next.key === key && !s.next.clock) s.next.clock = clockNew(Math.max(start, clientStart)); });   // the period's clock (B33a: from max(start, client start))
        var pm = tx("TK32", "promise", key, "AR32", "ARS-32-10.T1 R-REL-WATCH-ON", { mode: updateMode() });   // B7: the promise records the mode it read
        if (!pm.ok) { periodRefused(key, "promise", pm.why, now); lastErr = "the release watching period could not be promised - " + lastErr; render(); return "refused"; }   // 0.4.2 (R6): periodRefused names the limit
        edit(function (s) { var ck = s.next && s.next.key === key ? s.next.clock : null; s.period = { key: key, startedAt: iso(start), start: iso(start), clock: ck || clockNew(Math.max(start, clientStart)) }; s.next = null; delete s.offAt; });
        requestPeriod(Math.max(start + PERIOD_MS, now + START_MS), "ARS-32-10 the next release watching period");   // ARS-32-10: the next period, one AT166 after the start
        var ptr = rec().pointer;
        if (!ptr || !ptr.key || !isOpenCase("TK90", ptr.key)) requestPointer(now);
        else takePointer(ptr.key, now);   // ARS-32-11.T1 R-REL-POINTER: one at a time; the open one (postponed) is taken up
        closePeriod(key, now);
        if (manual) { msg = "checked " + new Date(now).toTimeString().slice(0, 5); render(); }
        return "declared";
    }
    /* the pending next period: requested and not yet promised (its start in data.start; I6 counts TK32 from it) */
    function pendingPeriod() {
        var n = rec().next;
        if (!n || !n.key) return null;
        var st = stateOf("TK32", n.key);
        if (st === "requested") return { key: n.key, start: isoMs(n.start) };   // 0.5.0 (B33d): null when its start cannot be read (the means state "record"), never 0
        if ((st === null || (st && ENDED[st])) && !n.limit) edit(function (s) { if (s.next && s.next.key === n.key) s.next = null; });   // 0.3.4: a revoking one is kept until it is answered; 0.4.0: one ended by ARS-32-14-LIMIT until T2 ran; 0.4.1: a promised one is adopted (adoptPromisedNext), never dropped
        return null;
    }
    /* 0.5.0 (B33d section 1 row 8, within ARS-32-10): a period due before the start of the pending one (Check now, or a
       direct watch) - the pending period is revoked in ARS-32-02-OFF's form (AR32 revokes its request and allows it, its own)
       and dropped once its case has ended; the caller then requests a period beginning now. True when it has ended. */
    var R_EARLY = "ARS-32-10 (a period due before the start of the pending one: the pending one is revoked and a period beginning now is requested; no period begins before its start)";
    function replacePending(n, now) {
        var st = stateOf("TK32", n.key);
        if (st === "requested") {
            var r = tx("TK32", "revoke request", n.key, "AR32", R_EARLY, { period: n.key, start: (rec().next || {}).start || "" }, "a release watching period is due now, before the start of " + n.key, { who: "AR32", rule: R_EARLY + " (the watcher allows its own)" });
            if (!r.ok) { periodRefused(n.key, "revoke request", r.why, now); return false; }
            st = "revoking";
        }
        if (st === "revoking" && !answerRev("TK32", n.key)) { periodRefused(n.key, "allow", answerWhy, now); return false; }
        if (!isEnded("TK32", n.key)) return false;
        edit(function (s) { if (s.next && s.next.key === n.key) s.next = null; });
        return true;
    }
    /* 0.4.1 (B33-T11): the promise of the pending next period was booked but the record write that moves it to period failed:
       it is the period now (closed by watch, or ended by its limit), never dropped and orphaned in the book */
    function adoptPromisedNext(now) {
        var s = rec(), n = s.next, p = s.period, pst = p && p.key ? stateOf("TK32", p.key) : null;
        if (!n || !n.key || pst === "promised" || pst === "declared" || pst === "revoking") return;
        var st = stateOf("TK32", n.key);
        if (st !== "promised" && st !== "declared") return;
        edit(function (x) { if (x.next && x.next.key === n.key) { x.period = { key: n.key, startedAt: n.start, start: n.start, clock: n.clock || clockNew(Math.max(isoMs(n.start) || now, clientStart)) }; x.next = null; } });
    }
    /* 0.4.1 (B33-T11): the handle (next) is written before the request is booked; a failed write postpones the request (the
       record means state), so a booked period always has its handle */
    /* 0.4.2 (R3, CR-B33-25, ruling section 5): never a second period while one is requested in the book (ARS-32-14-LIMIT.T2,
       ARS-32-10), and never over a next period whose case is open (a promised one whose move to period was lost is adopted by
       adoptPromisedNext, a requested one is the pending period) */
    function requestPeriod(start, rule) {
        if (bookHeldNow()) { lastErr = "release watching: no period is requested while the transaction book cannot be read (" + rule + "; ARS-32-14-LIMIT.T2 cannot be assessed)"; return null; }   // 0.4.3 (B33-T18)
        var prev = rec().next || null;
        if (prev && prev.key && isOpenCase("TK32", prev.key)) { lastErr = "release watching: the next period " + prev.key + " is open (" + (stateOf("TK32", prev.key) || "?") + "); no second period is requested (" + rule + ")"; return null; }
        var other = (bookOpen("TK32") || []).filter(function (t) { return openInBook(t) && t.state === "requested"; })[0];
        if (other) { lastErr = "release watching: the period " + other.key + " is requested in the transaction book; no second period is requested (" + rule + "; it is taken up from the book)"; return null; }
        var key = freshKey("TK32", "period:" + iso(start));
        var w0 = edit(function (s) { s.next = { key: key, start: iso(start), at: iso(nowMs()) }; });
        if (!w0 || w0.ok !== true) { lastErr = "the release record could not be written (" + ((w0 && w0.error) || "not written") + "): the release watching period is postponed"; return null; }
        var r = tx("TK32", "request", key, "AR32", rule, { period: key, start: iso(start) });
        if (!r.ok) { lastErr = String(r.why || ""); edit(function (s) { if (s.next && s.next.key === key) s.next = prev; }); return null; }
        return { key: key, start: start };
    }
    /* ARS-32-12 (declare), ARS-32-13 (accept), each from the case's state; a refusal is noted on the period's handle (its
       clock runs, unless the refusal names a means state) and the period's limit ends it. True when it is accepted. */
    function closePeriod(key, now) {
        now = now || Date.now();
        var st = stateOf("TK32", key), r, h = periodHandle(rec(), key);
        if (st === "promised") {
            r = tx("TK32", "declare", key, "AR32", "ARS-32-12 (no wait link on TK90)");
            if (!r.ok) { periodRefused(key, "declare", r.why, now); return false; }
            st = "declared";
        }
        if (st === "declared") {
            r = tx("TK32", "accept", key, "AR32", "ARS-32-13 release watching for [period] is done", { meansMs: pausedOf(h && h.clock, now) });   // B2: the means time of the case
            if (!r.ok) { periodRefused(key, "accept", r.why, now); return false; }
            st = "accepted";
        }
        return st === "accepted";
    }
    function periodHandle(s, key) { return s.next && s.next.key === key ? s.next : (s.period && s.period.key === key ? s.period : null); }
    function periodRefused(key, act, why, now) {
        edit(function (s) { var h = periodHandle(s, key); if (h) { h.refused = { act: act, why: String(why || "").slice(0, 200), at: iso(now) }; if (h.clock) clockOn(h.clock, why, now); } });
        var R14 = "ARS-32-14-LIMIT.T1 R-REL-WATCH-LIMIT", h1 = periodHandle(rec(), key);
        lastErr = "release watching (TK32 " + key + "): the " + act + " was refused (" + String(why || "").slice(0, 120) + ")"
            + (meansOf(why) ? "" : (act === "revoke request" || act === "allow") ? "; past its limit, " + R14 + " books its " + act + " again on the next tick"
               : "; it is revoked past its limit at " + (h1 && h1.clock ? hhmm(limitAt(h1.clock, TK32_MS, now)) : "3 min after its start") + ", " + R14);   // 0.4.2 (R6)
    }
    /* ARS-32-14-LIMIT (B33a, type 14, AR32) on the watcher's agenda: .T1 R-REL-WATCH-LIMIT a period not accepted within 3 min
       of running time from max(its start, the client start) is revoked by the watcher, which allows its own revocation; .T2
       R-REL-WATCH-GOES-ON then the next period is requested when none is pending and the mode is not off. Resumable: the
       handle is marked (limit) until the case has ended and T2 has run. */
    function periodLimits(now) {
        var s = rec();
        [s.period, s.next].forEach(function (h) {
            if (!h || !h.key) return;
            if (h.limit) { periodLimit(h.key, now); return; }
            var st = stateOf("TK32", h.key);
            if ((st === "requested" || st === "promised" || st === "declared") && h.clock && clockAge(h.clock, now) > TK32_MS) periodLimit(h.key, now);
        });
    }
    function periodLimit(key, now) {
        var R14 = "ARS-32-14-LIMIT.T1 R-REL-WATCH-LIMIT", h = periodHandle(rec(), key), st = stateOf("TK32", key);
        if (!h || st === undefined) return false;
        var why = h.limit ? h.limit.why : refusedWhy(h, "not accepted");
        if (!h.limit) {
            var mk = edit(function (s) { var x = periodHandle(s, key); if (x) x.limit = { why: why, at: iso(now) }; });
            if (!mk || mk.ok !== true) { lastErr = "release watching " + key + ": postponed - the release record could not be written (a named means state)"; return false; }
        }
        if (st === "requested" || st === "promised" || st === "declared") {
            var r = tx("TK32", "revoke request", key, "AR32", R14, { period: key, mode: updateMode(), meansMs: pausedOf(h.clock, now) }, "not done within 3 min: " + why, { who: "AR32", rule: R14 + " (the watcher allows its own)" });
            if (!r.ok) { periodRefused(key, "revoke request", r.why, now); return false; }
            st = "revoking";
        }
        if (st === "revoking" && !answerRev("TK32", key)) { periodRefused(key, "allow", answerWhy, now); return false; }   // 0.4.1 (CR-B33-18): the allow's own reason
        if (!isEnded("TK32", key)) return false;
        var start = isoMs(h.start || h.startedAt) || now;
        edit(function (s) { if (s.next && s.next.key === key) s.next = null; if (s.period && s.period.key === key) delete s.period.limit; });
        lastErr = "release watching " + key + ": not done within 3 min (" + why + ")";
        if (updateMode() !== "off" && !pendingPeriod()) requestPeriod(Math.max(start + PERIOD_MS, now + START_MS), "ARS-32-14-LIMIT.T2 R-REL-WATCH-GOES-ON");
        render();
        return true;
    }
    /* ARS-32-02-OFF.T1 R-REL-WATCH-OFF (on TK32/rq while TK01/ac: the mode is off): the watcher revokes the pending next period
       (its own, so it allows) and every pointer request of its that is not yet accepted, declined, rejected or revoked (AR90
       allows). Nothing is booked when nothing is pending or open. 0.4.0 (B33a): a pending period whose start has come is
       revoked by ARS-32-10's else (the mode is off at its start), with data.mode "off" (B7). */
    function switchOff(now) {
        now = now || Date.now();
        var s = rec(), n = s.next, ptr = s.pointer, did = false, why = "the update mode is off: no release watching period is kept";
        var R_OFF = "ARS-32-02-OFF.T1 R-REL-WATCH-OFF", R_10 = "ARS-32-10.T1 R-REL-WATCH-ON (else)";
        /* 0.3.4 (CR-B33-5): each allow is checked; a revocation whose allow is refused stays revoking with its answerer, the
           agenda answers it, and the handle (next, pointer) goes only when its case has ended */
        if (n && n.key) {
            var nst = stateOf("TK32", n.key), ns = isoMs(n.start), atStart = ns != null && now >= ns, rn = atStart ? R_10 : R_OFF;
            if (nst === "requested" && tx("TK32", "revoke request", n.key, "AR32", rn, { period: n.key, mode: "off" }, atStart ? "the update mode is off at the start of " + n.key : why, { who: "AR32", rule: rn + " (the watcher allows its own)" }).ok) { did = true; nst = "revoking"; }
            if (nst === "revoking") answerRev("TK32", n.key);
        }
        var pst = ptr && ptr.key ? stateOf("TK90", ptr.key) : null;
        if ((pst === "requested" || pst === "promised" || pst === "declared") && tx("TK90", "revoke request", ptr.key, "AR32", R_OFF, { docKind: "release pointer" }, "the update mode is off: switching it off is the release watcher's revoke", { who: "AR90", rule: R_OFF + " (the transporter allows)" }).ok) { did = true; pst = "revoking"; }
        if (pst === "revoking") answerRev("TK90", ptr.key);
        if (did) edit(function (x) { x.offAt = iso(now); });
        if ((n && n.key) || (ptr && ptr.key)) edit(function (x) {
            if (x.next && n && x.next.key === n.key && isEnded("TK32", n.key)) x.next = null;
            if (x.pointer && ptr && x.pointer.key === ptr.key && isEnded("TK90", ptr.key)) x.pointer = null;
        });
        return did;
    }
    function requestPointer(now) {
        var key = freshKey("TK90", "doc:pointer:" + now), url = SOURCE + "latest.json", prev = rec().pointer || null;
        /* 0.4.1 (B33-T11): the handle before the request; a failed write postpones the request (the record means state) */
        var w0 = edit(function (s) { s.pointer = { key: key, at: iso(now), source: url, ask: clockNew(now) }; });   // 0.4.0 (B33a): ask, the answer limit's clock
        if (!w0 || w0.ok !== true) { lastErr = "the release record could not be written (" + ((w0 && w0.error) || "not written") + "): the release pointer is asked for later"; return; }
        var r = tx("TK90", "request", key, "AR32", "ARS-32-11.T1 R-REL-POINTER", { docKind: "release pointer", source: url });
        if (!r.ok) { edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = prev; }); return; }
        takePointer(key, now);
    }
    /* AR90 revokes its promise (ARS-90-04-ABSENT / -LIMIT), the initiator allows and revokes its request (ARS-90-07 for the
       pointer by AR32, ARS-90-07-AR34 for a pack by AR34), and AR90 allows: the case ends (initial) */
    /* 0.3.4 (CR-B33-5): the ending is marked on its handle (pointer or pack: ending {rule, reason, after}) and resumed from the
       case state, so a refused act or allow is taken up by the agenda and the case is never promised again; true when ended */
    function endTransport(key, kind, rule, reason, after) {
        var by = kind === "release pointer" ? "AR32" : "AR34", r7 = by === "AR32" ? "ARS-90-07.T1 R-REL-POINTER-ENDED" : "ARS-90-07-AR34.T1 R-REL-PACK-ENDED";
        var mk = edit(function (s) {
            var h = kind === "release pointer" ? (s.pointer && s.pointer.key === key ? s.pointer : null) : (s.packs || []).filter(function (x) { return x.key === key; })[0];
            if (h && !h.ending) h.ending = { rule: rule, reason: String(reason || "").slice(0, 240), after: after || "" };
        });
        if (!mk || mk.ok !== true) { lastErr = "document transporting (TK90 " + key + "): postponed - the release record could not be written (a named means state)"; return false; }   // 0.4.1 (B33-T11): the mark before the act
        for (var n = 0; n < 6; n++) {
            var st = stateOf("TK90", key);
            if (st === undefined) return false;
            if (!st || ENDED[st]) return true;
            if (st === "revoking") { if (!answerRev("TK90", key)) return false; continue; }
            if (st === "promised") { if (!tx("TK90", "revoke promise", key, "AR90", rule, { docKind: kind }, reason, { who: by, rule: rule + " (the initiator allows)" }).ok) return false; continue; }
            if (st === "requested") { if (!tx("TK90", "revoke request", key, by, r7, { docKind: kind }, "the promise was revoked: " + reason, { who: "AR90", rule: r7 + " (the transporter allows)" }).ok) return false; continue; }
            return false;
        }
        return false;
    }
    /* AR90's agenda for the pointer: promise (ARS-90-02.T1), then transport (ARS-90-04.T1): a network error or a timeout
       postpones to the next period (the TK90 clock does not run), a 404 revokes at once (ARS-90-04-ABSENT), past 7 h from the
       promise it revokes (ARS-90-04-LIMIT); AR32 then revokes its request (ARS-90-07) and the next period asks again */
    function takePointer(key, now) {
        now = now || Date.now();
        var st = stateOf("TK90", key), ptr = rec().pointer || {};
        if (ptr.key === key && ptr.ending) {   // 0.3.4 (CR-B33-5): an ending that was cut is resumed, never promised again
            if (endTransport(key, "release pointer", ptr.ending.rule, ptr.ending.reason)) edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = null; });
            return;
        }
        if (st === "revoking") return;   // answered by the agenda (answerRevocations)
        if (st === "requested") {
            if (ptr.key === key && clockAge(ptr.ask || clockNew(isoMs(ptr.at) || now), now) > TK90_ANSWER_MS) {   // ARS-90-14-ANSWER.T1 (B33a): declined; the next period asks again
                if (declineUnanswered("release pointer", key, now)) { edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = null; }); lastErr = "the release pointer request was not answered within 5 min; declined, the next period asks again"; render(); }
                return;
            }
            var a = transporterAssess(key, "release pointer", ptr.source || SOURCE + "latest.json", ptr.ask, now);
            if (!a.ok) { transportRefused("release pointer", key, "promise", a.why, now); return; }   // 0.4.0: the handle stays, the agenda takes it up
            if (a.state !== "promised") { edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = null; }); return; }   // declined (D-TRANSPORT-SOURCE): ended, the next period asks again
            edit(function (s) { if (s.pointer && s.pointer.key === key) { clockRun(s.pointer.ask, now); s.pointer.clock = clockNew(now, false); delete s.pointer.refused; } });
            st = "promised";
        }
        if (st === "declared" && !inflight[key]) {   // declared before a restart: the document is not at hand, so it is not taken; the reject ends the case (r4 G2)
            tx("TK90", "reject", key, "AR32", "ARS-90-05-PTR.T1 R-REL-POINTER-VALID", { docKind: "release pointer" }, "the pointer document is not at hand after a restart (not read); the next period asks again");
            edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = null; });
            return;
        }
        if (st !== "promised" || inflight[key]) { if (st !== undefined && (!st || ENDED[st])) edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = null; }); return; }
        ptr = rec().pointer || {};
        if (ptr.key === key && !ptr.clock) { edit(function (s) { if (s.pointer && s.pointer.key === key && !s.pointer.clock) s.pointer.clock = clockNew(now); }); ptr = rec().pointer || ptr; }   // 0.4.1 (B33-T11): the promise's clock write was lost - from now (it never decides earlier)
        if (clockAge(ptr.clock, now) > TK90_MS) {   // ARS-90-04-LIMIT.T1 D-TRANSPORT-LIMIT
            if (endTransport(key, "release pointer", "ARS-90-04-LIMIT.T1 D-TRANSPORT-LIMIT", "not transported within 7 h of the promise (the postponed time not counted)")) edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = null; });
            return;
        }
        edit(function (s) { if (s.pointer && s.pointer.key === key) clockRun(s.pointer.clock, now); });
        inflight[key] = true; busy = true; msg = "Checking for a new release…"; render();
        transport.fetchPointer(function (err, doc) {
            inflight[key] = false; busy = false; msg = "";
            if (stateOf("TK90", key) !== "promised") return;   // revoked meanwhile (ARS-32-02-OFF): not declared
            if (isAbsent(err)) {   // ARS-90-04-ABSENT.T1 D-TRANSPORT-ABSENT: the source's answer, not a limit of the means
                if (endTransport(key, "release pointer", "ARS-90-04-ABSENT.T1 D-TRANSPORT-ABSENT", errText(err))) edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = null; });
                lastErr = "the release pointer is not at the source; the next period asks again"; render(); return;
            }
            if (err || !doc) {   // ARS-90-04.T1 D-TRANSPORT-WHOLE: postponed to the next period, never declined
                edit(function (s) { if (s.pointer && s.pointer.key === key) postpone(s.pointer, "transport failed: " + errText(err), "network", PERIOD_MS); });
                lastErr = "the release pointer could not be read (" + errText(err).slice(0, 120) + "); taken up again in the next period"; render(); return;
            }
            var d = tx("TK90", "declare", key, "AR90", "ARS-90-04.T1 D-TRANSPORT-WHOLE", { docKind: "release pointer", from: doc.from, pausedMs: pausedOf((rec().pointer || {}).clock, Date.now()) });
            if (!d.ok) return;
            watcherOnPointer(key, doc, now);
        });
    }
    /* AR32 on the pointer's declare: ARS-90-05-PTR.T1 R-REL-POINTER-VALID, then .T2 R-REL-NOT-KEPT; a reject ends the case
       (r4 G2: the next period asks again, ARS-32-11.T1) */
    function watcherOnPointer(key, doc, now) {
        var l = pointerOf(doc);
        if (!l) {
            var pw = pointerWhy(doc);   // 0.5.0 (B33d): the reason names an unordered release
            tx("TK90", "reject", key, "AR32", "ARS-90-05-PTR.T1 R-REL-POINTER-VALID", { docKind: "release pointer" }, pw);
            edit(function (s) { if (s.pointer && s.pointer.key === key) s.pointer = null; });
            lastErr = "the release pointer is not valid (" + pw + "); the next period asks again"; render(); return;
        }
        var a = tx("TK90", "accept", key, "AR32", "ARS-90-05-PTR.T1 R-REL-POINTER-VALID", { docKind: "release pointer", release: l.name, sha: l.sha, commit: l.commit || "" });
        if (!a.ok) return;
        latest = l; lastErr = "";
        edit(function (s) { s.pointer = null; s.published = { name: l.name, sha: l.sha, commit: l.commit || null, zip: l.zip, path: l.path, dir: l.dir, from: l.from, updaterSha: l.updaterSha || null, at: iso(now || Date.now()) }; });   // DFS-81 the published release; 0.5.0 (B33d): its source commit (AT184)
        if (!keptAccepted(rec(), l)) requestKeeping(l, now);   // ARS-90-05-PTR.T2 R-REL-NOT-KEPT (B33a: and no keeping of it open - an open one is taken up)
        else offer("pointer");
        render();
    }

    /* ================= green: the release keeper (AR33; TK33, and the request of TK34) ================= */

    /* 0.5.0 (B33d, ADR 0042): the installed release stamp - its source is the publisher (the release build stamps every pack),
       its watcher the release keeper: read at DMA's start, after every accepted installation (TK34/ac) and by the installer's
       ARS-34-02.T4 at the request. undefined = not read yet (read once on first use). */
    var installedStamp;
    /* 0.5.1 (CR-F1-1): a stamp that exists but cannot be read, or does not parse, is no "no stamp": it is {unreadable: true}, a
       named means state ("the installed release stamp cannot be read") - installed() answers none and the release is unknown
       (DFS-97), so nothing is offered or installed automatically and ARS-34-02.T4 declines an update; never the record's release */
    var STAMP_UNREADABLE = "the installed release stamp (userscripts/" + STAMP_FILE + ") cannot be read";
    function refreshStamp() {
        var t = null, ex = false;
        try { ex = !!io("exists", us(STAMP_FILE)); t = ex ? io("readText", us(STAMP_FILE)) : null; } catch (_) { t = null; }
        var p = t == null ? null : parseStamp(t);
        installedStamp = p || (ex ? { unreadable: true } : null);
        return installedStamp;
    }
    function stampNow() { if (installedStamp === undefined) refreshStamp(); return installedStamp; }
    /* DFS-83 the installed release (0.5.0, B33d, redefined): the release the installed release stamp names, with its source
       commit; when no stamp is installed, the release of the latest accepted installation (the release record: s.name, an
       ordered name). null when there is none. s: the release record. */
    function installed(s) {
        var st = stampNow();
        if (st && st.unreadable) return null;   // 0.5.1 (CR-F1-1): unknown, never the record's release
        if (st) return { name: st.name, commit: st.commit || null, sha: s && s.name === st.name ? (s.sha || null) : null, from: "stamp" };
        if (s && s.name && relOrdered(s.name)) return { name: String(s.name), commit: s.commit || null, sha: s.sha || null, from: "record" };
        return null;
    }
    /* DFS-97 the installed release is unknown: DMA documents are installed (DMA_MARK, or a release record that names a release
       outside the order) and there is no installed release - a pack from before B33d copied by hand (UAT F1) */
    function unknownInstalled(s) { var st = stampNow(); return !installed(s) && (!!(st && st.unreadable) || !!(s && s.name) || scripts.exists(DMA_MARK)); }
    /* DFS-91 the running release (0.5.0, B33d): the release the running stamp names - root.DMA_RELEASE as DMA loaded it at its
       start (the stamp sorts and loads before this module) - else the installed release at the latest start of DMA */
    var runningStamp = (function () { try { var r = root.DMA_RELEASE; return r && typeof r === "object" && relOrdered(r.name) ? { name: String(r.name), commit: commitOk(r.commit) ? String(r.commit) : null } : null; } catch (_) { return null; } })();
    var runningAtStart = null;
    function running() { return runningStamp || runningAtStart; }
    /* DFS-84 a restart is needed: the installed release differs from the running release - by name, or by source commit when
       both carry one (ARS-35-05.T1's comparison, restated by B33d) */
    function sameRelease(a, b) { return !!a && !!b && a.name === b.name && (!a.commit || !b.commit || a.commit === b.commit); }
    function restartNeeded(s) { var i = installed(s), r = running(); return !!i && !!r && !sameRelease(i, r); }
    /* the published release against the installed one, for the dialog (a rendering of DFS-82, DFS-96, DFS-97) */
    function relation(s, pub) {
        if (!pub) return "";
        if (isNew(s, pub)) return "update available";
        var inst = installed(s);
        if (!inst) return "installed release unknown";
        if (inst.name === pub.name) return (inst.commit && pub.commit && inst.commit !== pub.commit) || (inst.sha && pub.sha && inst.sha !== pub.sha) ? "the same release rebuilt (not offered)" : "up to date";
        return newer(inst.name, pub.name) ? "up to date \u2014 newer than the published release" : "up to date";
    }
    function relKey(l) { return "rel:" + l.name + "@" + String(l.sha).slice(0, 16); }
    /* ARS-90-05-PTR.T2 R-REL-NOT-KEPT -> TK33/rq. 0.3.4 (CR-B33-4, ADR 0110 section 6, ADR 0113): the keeper's agenda keeps a
       handle of each case (record.keeping {<key>: {key, name, sha, zip, path, dir, since, clock}}); an open case of the release
       is taken up from its state, never requested again (a request for an open case is refused); the handle goes when the
       case is accepted. 0.4.0 (B33a): ARS-90-05-PTR.T2 - no request while a keeping of that name and sha256 is open (one
       ended by ARS-33-14-LIMIT is resumed, never asked again before it ends); clock is TK33's (3 min from the request) */
    function requestKeeping(l, now) {
        now = now || Date.now();
        var key = relKey(l), st = stateOf("TK33", key);
        /* 0.4.1 (B33-T11, CR-B33-14 b): the handle is written before anything is booked; a failed write postpones (the record
           means state), so a booked keeping always has its handle */
        var w0 = edit(function (s) { s.keeping = s.keeping && typeof s.keeping === "object" && !isArr(s.keeping) ? s.keeping : {}; if (!s.keeping[key]) s.keeping[key] = { key: key, name: l.name, sha: l.sha, zip: l.zip || "", path: l.path || "", dir: l.dir || "", since: iso(now) }; });
        if (!w0 || w0.ok !== true) { lastErr = "release keeping " + l.name + ": postponed - the release record could not be written (a named means state)"; return; }
        var k = (rec().keeping || {})[key];
        if (k && k.ending) { keepLimit(key, now); return; }   // ARS-33-14-LIMIT resumed
        if (st === undefined) return;   // its book cannot be read now: the agenda takes it up
        if (st === "revoking") return;   // answered by the agenda (answerRevocations)
        if (st === "accepted") { keptFromBook(key, l, now); return; }   // 0.4.1 (CR-B33-14 a): TK33/ac in the book - [release] is kept; never a second request (ELS-42)
        if (!st || ENDED[st]) {
            var s0 = rec(), pub = s0.published;
            if (keptAccepted(s0, l)) { dropKeeping(key); return; }   // kept: the case was accepted (or pruned after it)
            if (!pub || pub.name !== l.name || pub.sha !== l.sha) { dropKeeping(key); return; }   // 0.4.1 (CR-B33-17): no longer the published release and no case open - the handle goes
            /* 0.4.2 (R3): ARS-90-05-PTR.T2 reads the book - no request while a keeping of that name and sha256 is open there */
            var ob = (bookOpen("TK33") || []).filter(function (t) { return openInBook(t) && t.key !== key && (t.data || {}).release === l.name && (t.data || {}).sha === l.sha; })[0];
            if (ob) { dropKeeping(key); lastErr = "release keeping " + l.name + ": the keeping " + ob.key + " is open in the transaction book (ARS-90-05-PTR.T2); it is taken up from the book"; return; }
            var r = tx("TK33", "request", key, "AR32", "ARS-90-05-PTR.T2 R-REL-NOT-KEPT", { release: l.name, sha: l.sha });
            if (!r.ok) {
                if (meansOf(r.why)) { keepingRefused(key, "request", r.why, now); return; }   // a named means state: postponed, taken up on the next tick
                dropKeeping(key);   // 0.4.1 (CR-B33-17): refused on a rule - no case, no clock: the next period's pointer asks again (ARS-90-05-PTR.T2)
                lastErr = "release keeping (TK33 " + key + "): the request was refused (" + String(r.why || "").slice(0, 120) + "); asked again by the next period's pointer";
                return;
            }
            edit(function (s) { var x = s.keeping && s.keeping[key]; if (x) { x.since = iso(now); x.clock = clockNew(now); delete x.refused; } });
            st = "requested";
        } else if (k && !k.clock) edit(function (s) { var x = s.keeping && s.keeping[key]; if (x) x.clock = clockNew(isoMs(x.since) || now); });   // a handle of 0.3.4, or a request whose clock write was lost: from its since
        k = (rec().keeping || {})[key];
        if (k && clockAge(k.clock, now) > TK33_MS) { keepLimit(key, now); return; }   // ARS-33-14-LIMIT.T1
        if (!l.sha || !l.name) { keepingRefused(key, "keeping", "the name or sha256 of the release is not known: " + REC_LOST, now); return; }   // 0.4.2 (R2): never guessed; ARS-33-14-LIMIT ends it
        keep(key, l, now);
    }
    function dropKeeping(key) { edit(function (s) { if (s.keeping && s.keeping[key]) delete s.keeping[key]; }); }
    /* 0.4.1 (CR-B33-14): PK33 from TK33/ac, recorded in one write with the drop of the handle: the entry gets acceptedAt (or
       is written, when the record lost it); true when written. When it was not recorded before, ARS-33-14-NEWER and
       ARS-33-03 follow now (they are on TK33/ac, which the record had not seen) */
    function keptFromBook(key, l, now) {
        var was = keptInRecord(rec(), l);   // 0.4.2: whether the record had it (the book has the accept already)
        var w = edit(function (s) {
            var hit = false;
            markLegacyKept(s);
            (s.releases || []).forEach(function (x) { if (x.name === l.name && x.sha === l.sha) { hit = true; if (!x.acceptedAt) x.acceptedAt = iso(now); } });
            if (!hit) s.releases = (s.releases || []).concat([{ name: l.name, sha: l.sha, zip: l.zip || "", path: l.path || "", dir: l.dir || "", keptAt: iso(now), acceptedAt: iso(now) }]).slice(-20);
            if (s.keeping && s.keeping[key]) delete s.keeping[key];
        });
        if (!w || w.ok !== true) { lastErr = "release keeping " + l.name + ": accepted; recording it is postponed - the release record could not be written (a named means state)"; return false; }
        if (!was) onKept(l);
        return true;
    }
    /* a refused act of the keeping: shown; 0.4.0 (B33a, B2): a named means state stops the TK33 clock, a refusal on a rule lets it run */
    function keepingRefused(key, act, why, now) {
        now = now || Date.now();
        edit(function (s) { var x = s.keeping && s.keeping[key]; if (x) { x.refused = { act: act, why: String(why || "").slice(0, 200), at: iso(now) }; if (x.clock) clockOn(x.clock, why, now); } });
        var R14 = "ARS-33-14-LIMIT.T1 R-REL-KEEP-LIMIT", k1 = (rec().keeping || {})[key];
        lastErr = "release keeping (TK33 " + key + "): the " + act + " was refused (" + String(why || "").slice(0, 120) + "); "
            + (meansOf(why) ? "taken up again on the next tick"   // a named means state: postponed (the means text stays, R6)
               : (act === "revoke request" || act === "allow") ? "past its limit, " + R14 + " books its " + act + " again on the next tick"
               : "it is revoked past its limit at " + hhmm(limitAt(k1 && k1.clock, TK33_MS, now)) + ", " + R14);   // 0.4.2 (R6)
    }
    function keepingRan(key, now) { edit(function (s) { var x = s.keeping && s.keeping[key]; if (x && x.clock) clockRun(x.clock, now); }); }
    /* ARS-33-02.R1 (requested -> promise), ARS-33-04 (promised -> keep and declare), ARS-33-05 (declared -> accept), each from
       the case's current state, so a case cut halfway is completed by the next call */
    function keep(key, l, now) {
        now = now || Date.now();
        var st = stateOf("TK33", key), r;
        keepingRan(key, now);   // the means are at hand: the clock runs (a refusal on a named means state stops it again)
        if (st === "requested") {
            r = tx("TK33", "promise", key, "AR33", "ARS-33-02.R1 R-REL-FROM-WATCHER", { release: l.name });
            if (!r.ok) return keepingRefused(key, "promise", r.why, now);
            st = "promised";
        }
        if (st === "promised") {
            edit(function (s) { markLegacyKept(s); if (!isKept(s, l)) s.releases = (s.releases || []).concat([{ name: l.name, sha: l.sha, zip: l.zip, path: l.path, dir: l.dir, keptAt: iso(Date.now()) }]).slice(-20); });
            if (!isKept(rec(), l)) return keepingRefused(key, "keeping (the record)", "the release record could not be written", now);
            r = tx("TK33", "declare", key, "AR33", "ARS-33-04 [release] is kept", { release: l.name });
            if (!r.ok) return keepingRefused(key, "declare", r.why, now);
            st = "declared";
        }
        if (st === "declared") {
            r = tx("TK33", "accept", key, "AR32", "ARS-33-05", { release: l.name, meansMs: pausedOf(((rec().keeping || {})[key] || {}).clock, now) });   // B2: the means time of the case
            if (!r.ok) return keepingRefused(key, "accept", r.why, now);
            keptFromBook(key, l, now);   // PK33 holds from TK33/ac (B33a section 5); 0.4.1 (CR-B33-14): acceptedAt and the drop of the handle in one write, then ARS-33-14-NEWER and ARS-33-03 (onKept); a failed write is taken up by requestKeeping (accepted in the book)
            return;
        }
        if (st === "accepted") dropKeeping(key);
    }
    /* ARS-33-14-LIMIT.T1 R-REL-KEEP-LIMIT (B33a, type 14, AR32; closes the seam R5 of 0.3.4): a keeping not accepted within its
       3 min of running time (requested, promised or declared) is revoked by AR32 through the gateway with the act that was
       refused and why; AR33 withdraws the kept entry its execution wrote and allows (answerRev, withdraw), so [release] is
       not kept; the handle goes, and the next period's pointer asks again (ARS-90-05-PTR.T2; the period is the back-off).
       Resumable: the handle carries ending {why} until the case has ended; a refused revoke or allow is shown (lastErr, the
       dialog) and taken up on the next tick (B1). */
    function keepLimit(key, now) {
        var R14 = "ARS-33-14-LIMIT.T1 R-REL-KEEP-LIMIT", k = (rec().keeping || {})[key], st = stateOf("TK33", key);
        if (!k || st === undefined) return false;
        var why = k.ending ? k.ending.why : refusedWhy(k, "not accepted");
        if (!k.ending) {
            var mk = edit(function (s) { var x = s.keeping && s.keeping[key]; if (x) x.ending = { why: why, at: iso(now) }; });
            if (!mk || mk.ok !== true) { lastErr = "release keeping " + k.name + ": postponed - the release record could not be written (a named means state; the clock does not run)"; return false; }
        }
        if (st === "requested" || st === "promised" || st === "declared") {
            var r = tx("TK33", "revoke request", key, "AR32", R14, { release: k.name, sha: k.sha, meansMs: pausedOf(k.clock, now) }, "not kept within 3 min: " + why + "; asked again next period",
                { who: "AR33", rule: R14 + " (the keeper allows and withdraws the kept entry)", withdraw: { name: k.name, sha: k.sha } });
            if (!r.ok) { keepingRefused(key, "revoke request", r.why, now); return false; }
            st = "revoking";
        }
        if (st === "revoking" && !answerRev("TK33", key)) { keepingRefused(key, "allow", answerWhy, now); return false; }   // 0.4.1 (CR-B33-18): the allow's own reason
        if (!isEnded("TK33", key)) return false;
        dropKeeping(key);
        lastErr = "release keeping " + k.name + ": not kept within 3 min: " + why + "; asked again next period";
        render();
        return true;
    }
    /* the keeper's agenda (the tick, the start): the open TK33 case of the handle is taken up, or ended past its limit
       (ARS-33-14-LIMIT, B33a) */
    function takeKeeping(now) {
        var ks = rec().keeping || {};
        Object.keys(ks).forEach(function (key) { var k = ks[key]; if (k && k.key === key && k.name) requestKeeping(k, now); });
    }
    /* TK33/ac: ARS-33-14-NEWER, then ARS-33-03 */
    function onKept(l) {
        var o = rec().open;
        if (o && (o.kind === "install" || o.kind === "update") && !o.packAccepted && (o.name !== l.name || o.sha !== l.sha) && isOpenCase("TK34", o.key)) {
            var st = stateOf("TK34", o.key);
            if (st === "requested" || st === "promised") {   // ARS-33-14-NEWER.T1 R-REL-NEWER: AR33 revokes, AR34 allows
                var rN = "ARS-33-14-NEWER.T1 R-REL-NEWER (the installer allows)";
                /* 0.4.1 (B33-T11): the withdrawal is marked on the handle before the revoke is booked; a failed write postpones
                   the response (ADR 0110: the tick takes it up again, newerDue) */
                var mk = edit(function (s) { if (s.open && s.open.key === o.key && !s.open.ending) s.open.ending = { how: "withdraw", rule: rN, event: "TK34/rv-rq" }; });
                if (!mk || mk.ok !== true) { newerDue = l; lastErr = "ARS-33-14-NEWER for " + o.key + ": postponed - the release record could not be written (a named means state)"; return; }
                newerDue = null;
                var rv = tx("TK34", "revoke request", o.key, "AR33", "ARS-33-14-NEWER.T1 R-REL-NEWER", { release: o.name }, "the published release changed to " + l.name + " before the pack of " + o.name + " was accepted", { who: "AR34", rule: rN });
                if (rv.ok) allowWithdrawal(o, rN, "TK34/rv-rq");
                else {
                    edit(function (s) { if (s.open && s.open.key === o.key && s.open.ending && s.open.ending.how === "withdraw" && stateOf("TK34", o.key) !== "revoking") delete s.open.ending; });   // refused: nothing booked, the mark goes (a lost write: allowWithdrawal drops it, CR-B33-24)
                    if (meansOf(rv.why)) { newerDue = l; lastErr = "ARS-33-14-NEWER for " + o.key + ": postponed - " + rv.why; return; }   // 0.4.2 (CR-B33-24): a named means state postpones the response (ADR 0110), retried by the tick
                }
            }
        }
        newerDue = null;
        offer("kept");
    }
    var newerDue = null;   // 0.4.1: an ARS-33-14-NEWER response postponed on the record means state (retried by the tick)
    /* AR34 allows the TK34 rv-rq of AR33 and, ARS-34-06.T1 R-REL-PACK-WITHDRAWN, revokes its pack request that is still open
       (requested and not yet accepted, declined, rejected or revoked; AR90 allows); the case ends; ARS-33-03 is re-assessed */
    /* 0.3.4 (CR-B33-5): resumable. The withdrawal is marked on the handle (open.ending), the allow and each pack's revocation
       are checked, and the handle (s.open, the pack entries) goes only when the TK34 case and its packs have ended; else the
       agenda (installerTake) resumes it. Answers true when the case has ended. */
    function allowWithdrawal(o, rule, event) {
        var R6 = "ARS-34-06.T1 R-REL-PACK-WITHDRAWN", st0 = stateOf("TK34", o.key);
        /* 0.4.2 (CR-B33-24): a withdraw mark whose revocation the book does not hold (ARS-33-14-NEWER's revoke was refused and the
           write that removes the mark was lost) is stale: it goes, and ARS-33-14-NEWER is re-assessed on the next tick (newerDue);
           the installation is taken up again from its state */
        if (event === "TK34/rv-rq" && (st0 === "requested" || st0 === "promised")) {
            var cur = rec().open, dw = edit(function (s) { if (s.open && s.open.key === o.key && s.open.ending && s.open.ending.how === "withdraw") delete s.open.ending; });
            if (dw && dw.ok === true && cur && cur.ending) { var pb = rec().published; if (pb && keptAccepted(rec(), pb)) newerDue = pb; lastErr = "the withdrawal of " + o.key + " was not booked (its revoke was refused); the mark is dropped and ARS-33-14-NEWER is assessed again"; }
            return false;
        }
        edit(function (s) { if (s.open && s.open.key === o.key && !s.open.ending) s.open.ending = { how: "withdraw", rule: rule, event: event }; });
        if (stateOf("TK34", o.key) === "revoking" && !answerRev("TK34", o.key)) { lastErr = "the withdrawal of the installation " + o.key + " is not answered yet; taken up again on the next tick"; return false; }
        if (!isEnded("TK34", o.key)) return false;
        var open = 0;
        (rec().packs || []).forEach(function (p) {
            if (p.inst !== o.key) return;
            var st = stateOf("TK90", p.key);
            if ((st === "requested" || st === "promised" || st === "declared") && tx("TK90", "revoke request", p.key, "AR34", R6, { docKind: "release pack", installation: o.key }, "the installation is withdrawn: " + (event === "TK34/rv-pm" ? "its promise was revoked" : "the published release changed"), { who: "AR90", rule: R6 + " (the transporter allows)" }).ok) st = "revoking";
            if (st === "revoking") { answerRev("TK90", p.key); st = stateOf("TK90", p.key); }
            if (st !== undefined && (!st || ENDED[st])) dropPack(p.key); else open += 1;
        });
        if (open) { lastErr = "the pack of the withdrawn installation " + o.key + " is not ended yet; taken up again on the next tick"; return false; }
        delete packs[o.key];
        edit(function (s) { if (s.open && s.open.key === o.key) s.open = null; });
        reassess(event);
        return true;
    }
    /* R-REL-NOT-FAILED's facts: an installation of kind install or update ended rejected, or had its promise revoked (TK34
       C-facts); once per case (0.3.4: an ending that is resumed notes it once) */
    function noteFailed(o, how) {
        if (!o || (o.kind !== "install" && o.kind !== "update")) return;
        edit(function (s) { if ((s.failed || []).some(function (f) { return f.key === o.key; })) return; s.failed = (s.failed || []).concat([{ key: o.key, name: o.name, sha: o.sha, kind: o.kind, how: how, at: iso(Date.now()) }]).slice(-20); });
    }
    function hasFailed(s, rel) { return !!rel && (s.failed || []).some(function (f) { return f.name === rel.name && f.sha === rel.sha; }); }
    /* DFS-86 an installation is open (ARS-33-03.T4 R-REL-ONE-OPEN, ELS-44): requested and not yet accepted, declined, rejected or revoked */
    /* 0.4.2 (R3, B33-T16): read from the book - an open TK34 of the book counts with or without its handle in the record */
    /* 0.4.3 (B33-T18, B33-T19): the handle is kept while the case's state is unknown (isOpenCase counts undefined as open); with
       the book held and no handle the answer is "unknown", which the one-open rules count as one open; the book is listed
       without the gateway */
    function openInstallation() {
        var o = rec().open;
        if (o && o.key) {
            if (isOpenCase("TK34", o.key)) return o;
            edit(function (s) { if (s.open && s.open.key === o.key) s.open = null; });
        }
        if (bookHeldNow()) return { key: "", unknown: true, why: HELD_ONE_OPEN };
        var t = (bookOpen("TK34") || []).filter(openInBook)[0];
        return t ? { key: t.key, kind: (t.data || {}).kind || "", name: (t.data || {}).release || "", sha: (t.data || {}).sha || "", fromBook: true } : null;
    }
    /* ARS-33-03 re-assessed on a TK34 ending (r3 F2, r4 G2: TK34/ac, dc, rj, an allowed rv-rq, rv-pm). A decline is taken up
       by the next tick of the agenda, the others at once (after the act that ended the case) */
    var reassessDue = null, offering = 0, offerAgain = null;
    function reassess(event) { if (event === "TK34/dc") { reassessDue = event; return; } offer(event); }
    /* ARS-33-03 (on TK33/ac, when the mode becomes install, when DMA starts, on the TK34 endings): T1 G-REL-NEW, T2
       R-REL-AUTO, T3 R-REL-NOT-RESTORED-AWAY, T4 R-REL-ONE-OPEN, T5 R-REL-NOT-FAILED -> request TK34 made for the release keeper;
       with T1 true and no request, the notice (a rendering). A call while one runs is taken up after it. */
    function offer(event) {
        if (offering) { offerAgain = event; return "later"; }
        offering += 1;
        var out;
        try { out = offerNow(event); } finally { offering -= 1; }
        if (offerAgain) { var e = offerAgain; offerAgain = null; offer(e); }
        return out;
    }
    function offerNow(event) {
        var s = rec(), pub = s.published;
        if (!pub || !isNew(s, pub)) { hideMenuItem(); return pub && unknownInstalled(s) ? "unknown" : "no update"; }   // 0.5.0 (B33d): DFS-82 redefined; an unknown installed release is never updated automatically (B33d-Q2), no notice
        var away = s.restoredAwayFrom && s.restoredAwayFrom.name === pub.name && s.restoredAwayFrom.sha === pub.sha;
        var failed = hasFailed(s, pub), kept = keptAccepted(s, pub);   // 0.4.0 (B33a): T5 counts a decline; T6 R-REL-KEPT-FIRST, the keeping accepted
        var oi = updateMode() === "install" ? openInstallation() : null;   // 0.4.3: "unknown" while the book is held counts as one open
        if (updateMode() === "install" && !away && !failed && kept && !oi) {
            requestInstall("release keeper", installed(s) ? "update" : "install", pub, [], "ARS-33-03.T1 G-REL-NEW; ARS-33-03.T2 R-REL-AUTO; ARS-33-03.T3 R-REL-NOT-RESTORED-AWAY; ARS-33-03.T4 R-REL-ONE-OPEN; ARS-33-03.T5 R-REL-NOT-FAILED; ARS-33-03.T6 R-REL-KEPT-FIRST (" + event + ")");
            return "requested";
        }
        announce(pub, s);
        return updateMode() === "install" ? (bookHeldNow() ? "book held" : away ? "restored away" : failed ? "failed" : !kept ? "not kept" : "one open") : "notice";
    }
    /* ARS-33-03-CLICK.T1 R-REL-CLICK: the dialog's command, a request made for the player (A5.2). replaceMine: the player's own
       documents he unticked (every other one of his is kept, ARS-34-04.T2 D-REL-OWN) */
    function click(command, replaceMine) {
        var s = rec(), pub = s.published, why = null;
        if (command === "restore") { if (!(s.lastInstall && s.lastInstall.backup && s.lastInstall.prev)) why = "no earlier installation with a backup"; }
        else if (!pub) why = "no published release is known yet (Check now)";
        else {   // 0.5.0 (B33d, ARS-33-03-CLICK.T1 restated): update only when the published release is newer; install only when no installed release is known
            var inst = installed(s);
            if (inst && !newer(pub.name, inst.name)) why = "no update is available (" + (pub.name === inst.name ? pub.name + " is installed" : pub.name + " is not newer than the installed " + inst.name) + ")";
            else if (!inst && unknownInstalled(s) && !UNKNOWN_MAY_INSTALL) why = "the installed release is unknown (B33d-Q2)";
        }
        if (!why && bookHeldNow()) why = HELD_ONE_OPEN;   // 0.4.3 (B33-T18): the state of every case is unknown
        else if (!why && command !== "restore" && !keptAccepted(s, pub)) why = "the published release " + pub.name + " is not kept yet (its release keeping is not accepted; Check now)";   // 0.4.0 (B33a): ARS-33-03-CLICK.T1 asks kept for install or update
        if (!why && openInstallation()) why = "an installation is open (R-REL-ONE-OPEN)";
        if (why) { lastErr = "ARS-33-03-CLICK.T1 R-REL-CLICK: " + why; render(); return { ok: false, why: why }; }
        var rel = command === "restore" ? { name: s.lastInstall.prev.name || "", sha: s.lastInstall.prev.sha || "" } : pub;
        return requestInstall("player", command === "restore" ? "restore" : (installed(s) ? "update" : "install"), rel, replaceMine || [], "ARS-33-03-CLICK.T1 R-REL-CLICK");
    }
    /* the TK34 request, booked by AR33 (A5.2): AT160 the kind, PT48 the release, AT164 the maker (data.madeFor) */
    function requestInstall(maker, kind, rel, replaceMine, rule) {
        var now = Date.now(), key = freshKey("TK34", "inst:" + now), prev = rec().open || null;
        /* 0.4.1 (B33-T11, CR-B33-13): the handle (s.open) before the request; a failed write postpones the request (the record
           means state), so a booked installation always has its handle and R-REL-ONE-OPEN reads it */
        var w0 = edit(function (s) { s.open = { key: key, kind: kind, name: rel.name, sha: rel.sha, commit: rel.commit || null, zip: rel.zip || "", path: rel.path || "", madeFor: maker, replaceMine: replaceMine, at: iso(now), ask: clockNew(now) }; });   // 0.4.0 (B33a): ask, the answer limit's clock
        if (!w0 || w0.ok !== true) { var why0 = "the release record could not be written (" + ((w0 && w0.error) || "not written") + ")"; lastErr = "the installation could not be requested: " + why0 + "; postponed"; render(); return { ok: false, why: why0 }; }
        var r = tx("TK34", "request", key, "AR33", rule, { kind: kind, release: rel.name, sha: rel.sha, commit: rel.commit || "", madeFor: maker, command: maker === "player" ? kind : "" });
        if (!r.ok) { edit(function (s) { if (s.open && s.open.key === key) s.open = prev; }); lastErr = "the installation could not be requested: " + r.why; render(); return r; }
        installerTake(now);
        return r;
    }
    /* AR33 on the TK34 declare: ARS-34-05.T1 R-REL-INSTALLED-AS-PLANNED (every document read back as recorded, the kept own
       documents unchanged) -> accept; else reject, which ends the case (r4 G2, DFS-86); ARS-33-03 is re-assessed either way */
    function keeperAssess(o) {
        var s = rec(), docs = s.docs || {}, bad = [];
        Object.keys(docs).forEach(function (n) { if (!nameOk(n)) bad.push(String(n).slice(0, 80) + " (not a safe name)"); else if (sha256Text(scripts.readText(n)) !== docs[n]) bad.push(n); });   // 0.3.4 (CR-B33-9)
        Object.keys(s.keptSha || {}).forEach(function (n) { if (!nameOk(n)) bad.push(String(n).slice(0, 80) + " (not a safe name)"); else if (sha256Text(scripts.readText(n)) !== s.keptSha[n]) bad.push(n + " (kept own)"); });
        if (o.rebuilt && o.rebuilt.state === "declared") bad = ["the documents of the installation (AT161) and the kept own documents were in the release record, which was lost - they cannot be read back (" + REC_LOST + ")"];   // 0.4.2 (R2): the truth clause is false, never guessed
        if (bad.length) {
            if (!tx("TK34", "reject", o.key, "AR33", "ARS-34-05.T1 R-REL-INSTALLED-AS-PLANNED", { kind: o.kind }, "not in place as planned: " + bad.slice(0, 5).join(", ")).ok) return false;
            noteFailed(o, "rejected");
            edit(function (x) { if (x.open && x.open.key === o.key) x.open = null; });
            lastErr = "the installation is not in place as planned (" + bad.slice(0, 3).join(", ") + "); it ended rejected"; render();
            reassess("TK34/rj");
            return false;
        }
        if (!tx("TK34", "accept", o.key, "AR33", "ARS-34-05.T1 R-REL-INSTALLED-AS-PLANNED", { kind: o.kind, release: s.name, sha: s.sha }).ok) return false;
        edit(function (x) { x.acceptedAt = iso(Date.now()); if (x.open && x.open.key === o.key) x.open = null; if (o.kind !== "restore") delete x.restoredAwayFrom; });   // DFS-83, DFS-85
        refreshStamp();   // 0.5.0 (B33d, DFS-83): the watcher reads the installed stamp after every TK34/ac
        var st1 = installedStamp;   // 0.5.1 (CR-F1-2): the installed stamp names the installed release - else it is shown
        if (o.kind !== "restore" && st1 && (st1.unreadable || st1.name !== s.name)) lastErr = "after the installation of " + (s.name || "?") + " the installed release stamp " + (st1.unreadable ? "cannot be read" : "names " + st1.name) + "; the installed release is taken from the stamp";
        hideMenuItem();
        doneMsg = (o.kind === "restore" ? "Restored " : "Installed ") + (s.name || "") + "." + (s.lastInstall && s.lastInstall.backup && (s.lastInstall.replaced || []).length && o.kind !== "restore" ?" Old files are in " + BACKUP_DIR + "\\" + s.lastInstall.backup + "." : "");
        /* TODO B33 Q3 (open for the author): no restart is requested after an install, also not in mode install; the dialog asks
           the player to restart (DFS-84 a restart is needed). How, when decided: only through ADR 0046 (read the hold, then
           dma-restart-request.json). */
        render();
        reassess("TK34/ac");
        return true;
    }

    /* ================= blue: the release installer (AR34; TK34, and the request of the pack) ================= */

    /* the holds of the restart hold file (ADR 0046): its holds list, or a flat hold {by, why, setAt, until} as one hold; null
       when it has neither (counts as held) */
    function isArr(x) { return Object.prototype.toString.call(x) === "[object Array]"; }
    function holdList(v) {
        if (v && v.holds !== undefined) return isArr(v.holds) ? v.holds : null;
        return (v && typeof v === "object" && (v.until || v.untilMs)) ? [v] : null;
    }
    /* the reason of the first valid hold of another session in the list, or null */
    function otherHold(list, now) {
        var i, x, until, set;
        for (i = 0; i < list.length; i++) {
            x = list[i] || {}; until = Number(x.untilMs) || isoMs(x.until) || 0;   // 0.5.0 (B33d): isoMs
            set = Number(x.setAtMs) || isoMs(x.setAt) || 0;
            if (set > 0) until = Math.min(until, set + HOLD_CAP_MS);   // 0.3.2 (B33-T2): ADR 0046, at most 6 h after setAt, whatever until says (as user_dma_control.js restartHold)
            if (until > now && String(x.by) !== HOLD_BY) return "a restart hold is set by " + String(x.by || "?") + (x.why ? " (" + x.why + ")" : "");
        }
        return null;
    }
    /* 0.5.2 (author's live try 2026-12-06: "Ik ben echter op mijn thuis eiland"): DMA_Control.atHome() also reads false while DMA's
       own visit hold is set (an adventure run visiting its island, control 0.2.51) - the player is then on his home island all the
       same. D-REL-NOT-NOW asks where the player is, so a visit hold with the game on the home zone is not "away". The install only
       writes files; the running scripts stay as loaded until the next client start. */
    function ownVisitAtHome(C) {
        var held = false, onHome = null;
        try { held = !!(C.visit && typeof C.visit.held === "function" && C.visit.held()); } catch (_) { held = false; }
        if (!held) return false;
        try { var g = root.game || (typeof game !== "undefined" ? game : null); onHome = g && g.gi && typeof g.gi.isOnHomzone === "function" ? !!g.gi.isOnHomzone() : null; } catch (_) { onHome = null; }
        return onHome === true;
    }
    /* ARS-34-02.T2 D-REL-NOT-NOW: { why, hold, advWindow, zone }; why null = it may install now */
    function notNow(now) {
        now = now || Date.now();
        var out = { why: null, hold: false, advWindow: false, zone: "" }, h = readJsonFile(HOLD_FILE, true);
        if (h.state === "unreadable" || h.state === "corrupt") { out.hold = true; out.why = "the restart hold file cannot be read (counts as held, ADR 0046)"; return out; }
        if (h.state === "ok") {
            var list = holdList(h.value), other;
            if (!list) { out.hold = true; out.why = "the restart hold file has no holds list (counts as held, ADR 0046)"; return out; }
            other = otherHold(list, now);
            if (other) { out.hold = true; out.why = other; return out; }
        }
        try { if (root.DMA_WINDOW && typeof root.DMA_WINDOW.advAlive === "function" && root.DMA_WINDOW.advAlive(now)) { out.advWindow = true; out.why = "an adventure window is open"; return out; } } catch (_) {}
        try { var C = root.DMA_Control; if (C && typeof C.atHome === "function" && C.atHome() === false && !ownVisitAtHome(C)) { out.zone = "away"; out.why = "you are not on your home island - it installs by itself once you are home"; return out; } } catch (_) {}   // the location manager's picture (ADR 0040)
        return out;
    }
    /* the installer's own hold (ADR 0046; work instruction WIS-34-EX-1 of AR34, change-set B58): set before the first backup copy, removed after the record */
    /* 0.3.4 (CR-B33-1, ADR 0046): another session's hold is never removed: a flat hold becomes an entry of the list, beside
       the own one. The hold is checked again here, at the commit: an unreadable file or another session's valid hold
       refuses the own hold ({ok: false, held: true}: not now, nothing changed) */
    function setOwnHold(now) {
        now = now || Date.now();
        var h = readJsonFile(HOLD_FILE, true);
        if (h.state !== "ok" && h.state !== "missing") return { ok: false, held: true, error: "the restart hold file cannot be read (counts as held, ADR 0046)" };
        var list = h.state === "ok" ? holdList(h.value) : [];
        if (!list) return { ok: false, held: true, error: "the restart hold file has no holds list (counts as held, ADR 0046)" };
        var other = otherHold(list, now);
        if (other) return { ok: false, held: true, error: other };
        var v = h.state === "ok" && h.value && isArr(h.value.holds) ? h.value : { holds: list.slice() };
        v.holds = v.holds.filter(function (x) { return !(x && x.by === HOLD_BY); });
        v.holds.push({ by: HOLD_BY, why: "release commit", setAt: iso(now), until: iso(now + HOLD_MS) });
        return io("writeText", HOLD_FILE, JSON.stringify(v, null, 1));
    }
    function dropOwnHold() {
        var h = readJsonFile(HOLD_FILE, true);
        if (h.state !== "ok" || !h.value || !h.value.holds) return;
        var rest = h.value.holds.filter(function (x) { return !(x && x.by === HOLD_BY); });
        if (rest.length === h.value.holds.length) return;
        h.value.holds = rest;   // only the own entry goes; another session's hold is never removed (ADR 0046)
        io("writeText", HOLD_FILE, JSON.stringify(h.value, null, 1));
    }
    function must(r, what) { if (!r || r.ok !== true) throw new Error(what + ": " + ((r && r.error) || "failed")); }
    /* put the backup copy of name back (copy to .dmaupd, then move over): the backup itself stays */
    function putBack(stamp, n) {
        if (!stampOk(stamp) || !nameOk(n)) return false;   // 0.4.1 (CR-B33-23): only a backup folder freshStamp made, never "." or ".." from the record
        var b = BACKUP_DIR + "/" + stamp + "/" + n;
        if (!io("exists", b)) return false;
        io("remove", us(n) + ".dmaupd");
        must(io("copy", b, us(n) + ".dmaupd"), "restore copy " + n);
        must(io("move", us(n) + ".dmaupd", us(n), true), "restore " + n);
        return true;
    }
    /* roll a cut or failed commit back: every replaced file from the backup, every added file away. 0.3.4 (CR-B33-2, -9):
       answers the names it could not put back (empty: the old pack is back); a document that already reads as its
       backup's sha256 counts as put back; only safe names are touched */
    function rollBack(stamp, replaced, added, backupSha) {
        var left = [], bs = backupSha || {};
        safeNames(added, "added").forEach(function (n) {
            try { io("remove", us(n)); io("remove", us(n) + ".dmaupd"); } catch (_) {}
            if (scripts.exists(n)) left.push(n);
        });
        safeNames(replaced, "replaced").forEach(function (n) {
            var ok = false;
            try { ok = putBack(stamp, n); } catch (_) { ok = false; }
            if (!ok && !(bs[n] && sha256Text(scripts.readText(n)) === bs[n])) left.push(n);
        });
        return left;
    }
    /* the execution of ARS-34-04: T1 D-REL-SCOPE (the plan holds only safe names), T2 D-REL-OWN (keepMine), T3 D-REL-BACKUP, T4
       D-REL-ATOMIC (stage all, back up all with copy, commit with move, read back; a failure rolls back), and the work instruction WIS-34-EX-1 (the own hold).
       request: { plan, keepMine, journal(state, info) } - everything comes in the request (A2: no policy, no green fact).
       step(fn): the next slice (setTimeout in the client); done(err, result).
       TODO B33 Q2 (open for the author): the retention of the release backups. Every backup is kept; nothing destroys one. */
    function install(request, step, progress, done) {
        var plan = request.plan, keep = request.keepMine || [], journal = request.journal || function () { return { ok: true }; };   // 0.3.4: the journal answers {ok}
        var write = plan.add.concat(plan.change, plan.conflict.filter(function (f) { return keep.indexOf(f.name) < 0; }));
        var temps = [], i = 0, now = Date.now(), nn = notNow(now);
        if (nn.why) { step(function () { done("not now: " + nn.why); }); return; }   // postponed, never declined (ADR 0110)
        function dropTemps() { temps.forEach(function (n) { try { io("remove", us(n) + ".dmaupd"); } catch (_) {} }); temps = []; }
        function fail(err) { dropTemps(); done(String(err && err.message || err)); }
        function next() {
            if (i >= write.length) return commit();
            var f = write[i++];
            try {
                must(io("writeText", us(f.name) + ".dmaupd", f.text), "stage " + f.name);
                temps.push(f.name);
                if (sha256Text(io("readText", us(f.name) + ".dmaupd")) !== f.sha) throw new Error(f.name + ": the staged file does not read back as the pack's");
            } catch (e) { return fail(e); }
            progress("writing " + f.name + "…");   // 0.5.5 (CX): the file being written, not "3 / 12"
            step(next);
        }
        function commit() {
            var stamp = freshStamp(""), replaced = [], added = [], moved = [];
            write.forEach(function (f) { if (scripts.exists(f.name)) replaced.push(f.name); else added.push(f.name); });
            var removed = plan.remove.slice(), info = { stamp: stamp, replaced: replaced.concat(removed), added: added, removed: removed, sha: {}, backupSha: {} };
            write.forEach(function (f) { info.sha[f.name] = f.sha; });
            /* 0.3.4 (CR-B33-1): D-REL-NOT-NOW is checked again at the commit (the staging ran over slices), and setOwnHold
               refuses when another session's hold was set meanwhile: postponed as not now, nothing changed */
            var nn2 = notNow(Date.now());
            if (nn2.why) { dropTemps(); return done("not now: " + nn2.why); }
            var hr = setOwnHold(Date.now());
            if (!hr || hr.ok !== true) {
                if (hr && hr.held) { dropTemps(); return done("not now: " + hr.error); }
                dropOwnHold(); return fail("restart hold: " + ((hr && hr.error) || "failed"));
            }
            try {
                replaced.concat(removed).forEach(function (n) { info.backupSha[n] = sha256Text(scripts.readText(n)); must(io("copy", us(n), BACKUP_DIR + "/" + stamp + "/" + n), "backup " + n); });
            } catch (e1) { dropOwnHold(); return fail(e1); }
            /* 0.3.4 (CR-B33-3): no move before "committing" (with the backup stamp) is in the record */
            var j = journal("committing", info);
            if (!j || j.ok !== true) { dropOwnHold(); return fail("the commit was not recorded in dma-update.json (committing: " + ((j && j.error) || "not written") + "); nothing was moved"); }
            try {
                write.forEach(function (f) { must(io("move", us(f.name) + ".dmaupd", us(f.name), true), "commit " + f.name); moved.push(f.name); temps.splice(temps.indexOf(f.name), 1); });
                removed.forEach(function (n) { must(io("remove", us(n)), "remove " + n); });
                write.forEach(function (f) { if (sha256Text(scripts.readText(f.name)) !== f.sha) throw new Error(f.name + " does not read back as the pack's file"); });
            } catch (e2) {
                var left = rollBack(stamp, replaced.concat(removed), added, info.backupSha);
                dropOwnHold();
                if (left.length) {   // 0.3.4 (CR-B33-2): the truth: the pack is mixed; the record keeps committing and pending for D-REL-RECOVER
                    info.mixed = left;
                    journal("mixed", info);
                    dropTemps();
                    return done(MIXED + left.slice(0, 5).join(", ") + (left.length > 5 ? " (+" + (left.length - 5) + ")" : "") + " could not be put back from " + BACKUP_DIR + "\\" + stamp + " after: " + String(e2 && e2.message || e2) + "; D-REL-RECOVER takes it up again");
                }
                journal("rolled-back", info);
                return fail(e2);
            }
            done(null, { stamp: stamp, replaced: info.replaced, added: added, removed: removed, written: write.length, sha: info.sha, backupSha: info.backupSha, release: function () { dropOwnHold(); } });
        }
        step(next);
    }
    /* restore previous: the documents of the last install are archived (never destroyed), the backup's come back */
    function restore(last) {
        if (!stampOk(last && last.backup)) throw new Error("the backup folder named in dma-update.json is not one the installer made (" + String(last && last.backup).slice(0, 60) + ")");   // 0.4.1 (CR-B33-23)
        var stamp2 = freshStamp("-undo"), rep = safeNames(last.replaced, "lastInstall.replaced"), add = safeNames(last.added, "lastInstall.added");   // 0.3.4 (CR-B33-9)
        rep.concat(add).forEach(function (n) { if (scripts.exists(n)) must(io("copy", us(n), BACKUP_DIR + "/" + stamp2 + "/" + n), "archive " + n); });
        add.forEach(function (n) { must(io("remove", us(n)), "remove " + n); });
        rep.forEach(function (n) { putBack(last.backup, n); });
        return { archived: stamp2 };
    }
    /* ARS-34-04.T5 D-REL-INTEGRITY-RESTORE: each backup document reads as the sha256 recorded for it; the failing names */
    function restoreIntegrity(last) {
        var bad = [];
        if (!stampOk(last && last.backup)) return ["the backup folder " + String(last && last.backup).slice(0, 60) + " (not a backup folder name the installer makes)"];   // 0.4.1 (CR-B33-23)
        (last.replaced || []).forEach(function (n) {
            if (!nameOk(n)) { bad.push(String(n).slice(0, 80) + " (not a safe name)"); return; }   // 0.3.4 (CR-B33-9)
            var want = (last.backupSha || {})[n], t = io("readText", BACKUP_DIR + "/" + last.backup + "/" + n);
            if (!want || t == null || sha256Text(t) !== want) bad.push(n);
        });
        return bad;
    }
    /* ARS-34-14-RECOVER.T1 D-REL-RECOVER: a commit cut by a restart (record state committing): complete it when every document
       is staged or already in place as the manifest says, else roll it back from the backup */
    /* 0.3.4: answers "completed", "rolled back" or "mixed: <names>" (CR-B33-2: the rollback could not put them back); a
       completion that fails is rolled back (CR-B33-6); only safe names are touched (CR-B33-9) */
    function recover(pending) {
        var names = safeKeys(pending.sha, "pending.sha"), complete = names.every(function (n) {
            return sha256Text(scripts.readText(n)) === pending.sha[n] || sha256Text(io("readText", us(n) + ".dmaupd")) === pending.sha[n];
        });
        if (complete) {
            try {
                names.forEach(function (n) { if (sha256Text(scripts.readText(n)) !== pending.sha[n]) must(io("move", us(n) + ".dmaupd", us(n), true), "complete " + n); });
                safeNames(pending.removed, "pending.removed").forEach(function (n) { io("remove", us(n)); });
                return "completed";
            } catch (_) { /* CR-B33-6: the completion failed: roll back from the backup */ }
        }
        var left = rollBack(pending.stamp, pending.replaced, pending.added, pending.backupSha);
        names.forEach(function (n) { io("remove", us(n) + ".dmaupd"); });
        return left.length ? MIXED + left.join(", ") : "rolled back";
    }
    var installer = { notNow: notNow, install: install, restore: restore, recover: recover };

    var packs = {};   // the accepted pack of an installation, in memory (a restart loses it: the agenda asks for it again)
    var step = function (fn) { setTimeout(fn, 0); };
    /* 0.4.2 (R2): an installation adopted from the book in state promised (or declared) - the i-facts it needs to go on (the
       backup stamp, the commit journal, the documents AT161) were only in the lost record */
    function heldAdopted(o) { return !!(o && o.rebuilt && (o.rebuilt.state === "promised" || o.rebuilt.state === "declared")); }
    var LOST34 = "past the time limit of release installing: not declared within 15 min of the promise; it is not continued: the release record (dma-update.json) that held its backup and commit journal was lost, so DMA does not guess them. DMA did not restore any document automatically; the documents an install replaces are kept in " + BACKUP_DIR + "\\<date> (one folder per installation)";
    var lostShown = {};
    function lostNotice(o) {   // shown to the player once per case (ruling R2)
        if (lostShown[o.key]) return; lostShown[o.key] = 1;
        try { if (typeof root.notificationShow === "function") var r = running(); root.notificationShow("DMA update: the installation of " + String(o.name || "a release") + " was interrupted (a restart came in between) and is closed. " + (r && r.name ? "You are running " + r.name + "; " : "") + "nothing is lost and you need not do anything - the next update installs as usual. (DMA did not restore documents automatically; the files an install replaces are kept in " + BACKUP_DIR + "\\.)"); } catch (_) {}   // 0.5.4: plain words - what happened, what runs, nothing to do
    }
    /* 0.5.6: the installation's release did arrive - the running release (DFS-91) or the installed stamp (DFS-83) is it (by name,
       and by source commit when both carry one); "running" / "installed", else null. A restart between the last file written and
       TK34/da being recorded leaves the case promised in the book while the release is in place: that is no interruption. */
    function reachedTarget(o) {
        if (!o || o.kind === "restore" || !o.name) return null;
        var want = { name: String(o.name), commit: o.commit || null }, r = running();
        if (r && sameRelease(r, want)) return "running";
        refreshStamp();
        var st = installedStamp;
        if (st && !st.unreadable && sameRelease({ name: st.name, commit: st.commit || null }, want)) return "installed";
        return null;
    }
    function hhmm(ms) { return new Date(ms).toTimeString().slice(0, 5); }
    /* when a clock passes its limit (the first tick after it ends the case) */
    function limitAt(c, limitMs, now) { return now + Math.max(0, limitMs - clockAge(c, now)); }
    /* AR34's agenda: the open installation (ARS-34-02 .. 05) and the pack cases (TK90) */
    function installerTake(now, recovered) {
        now = now || Date.now();
        var o0 = rec().open;
        /* 0.3.4 (CR-B33-2, -6, -7): a commit that is recorded as committing (cut, or its rollback left the pack mixed) is
           taken up by ARS-34-14-RECOVER.T1 D-REL-RECOVER before any installation is executed */
        if (!recovered && rec().state === "committing" && !(o0 && o0.key && inflight[o0.key])) {
            var how = recoverCommit();
            if (how) { lastErr = "a cut install was " + how; render(); }
            if (how && !/^(completed|rolled back)$/.test(how)) return;   // still mixed: nothing else is executed on this folder
        }
        o0 = rec().open;
        if (o0 && o0.key && o0.ending) {   // 0.3.4 (CR-B33-5): an ending that was cut is resumed first, from the case state
            if (o0.ending.how === "give-up") giveUp(o0, o0.ending.reason, !!o0.ending.done); else allowWithdrawal(o0, o0.ending.rule, o0.ending.event);
            return;
        }
        var held = o0 && o0.key && heldAdopted(o0) ? o0.key : null;   // 0.4.2 (R2): an adopted promised installation is never continued, nor its pack
        (rec().packs || []).forEach(function (p) { if (!held || p.inst !== held) takePack(p, now); });
        var o = rec().open; if (!o || !o.key) return;
        var st = stateOf("TK34", o.key);
        if (st === "revoking") return;   // answered by the agenda (answerRevocations)
        if (st === undefined) return;   // its book cannot be read now
        if (!st || ENDED[st]) { edit(function (s) { if (s.open && s.open.key === o.key) s.open = null; }); return; }
        if (st === "requested") {
            if (!o.ask) { edit(function (s) { if (s.open && s.open.key === o.key && !s.open.ask) s.open.ask = { from: isoMs(o.at) || now, pausedMs: 0, pausedSince: o.waiting ? (isoMs(o.waiting.since) || now) : null }; }); o = rec().open || o; }   // an installation of 0.3.x: its deferral so far is a means state
            if (clockAge(o.ask, now) > TK34_WAIT_MS) return declineUnansweredInstall(o, now);   // ARS-34-14-ANSWER.T1 (B33a)
            return assessInstall(o, now);
        }
        if (st === "promised") {
            if (!o.clock) { edit(function (s) { if (s.open && s.open.key === o.key && !s.open.clock) s.open.clock = clockNew(now, o.kind !== "restore" && !o.packAccepted); }); o = rec().open || o; }   // 0.4.1 (B33-T11): the promise's clock write was lost - from now (it never decides earlier)
            if (heldAdopted(o)) {   // 0.4.2 (R2): its backup stamp and commit journal were in the lost record - never continued; D-REL-GIVE-UP past its 15 min
                var got = reachedTarget(o);   // 0.5.6: the release arrived - closed quietly, never the interruption notice
                if (clockAge(o.clock, now) > TK34_RUN_MS) {
                    if (!got) { lostNotice(o); return giveUp(o, LOST34); }
                    return giveUp(o, o.name + " is " + got + " (the install completed; a restart came before its declare was recorded) - the case is closed, nothing to do", true);
                }
                msg = got ? o.name + " is " + got + " - its installation record is closed at " + hhmm(limitAt(o.clock, TK34_RUN_MS, now)) + "; nothing to do"
                          : "installation " + o.key + ": " + REC_LOST + "; it is not continued and ends by ARS-34-04-REVOKE.T1 at " + hhmm(limitAt(o.clock, TK34_RUN_MS, now)); return;
            }
            if (clockAge(o.clock, now) > TK34_RUN_MS) return giveUp(o, "past the time limit of release installing: not declared within 15 min of the promise (the time postponed for a limit of the means and the pack transport not counted; a read-back mismatch counts)");   // ARS-34-04-REVOKE.T1; 0.3.3 (tester nit, PR #795): the text says what clockAge counts
            return executeInstall(o, now);
        }
        if (st === "declared") return keeperAssess(o);
    }
    /* ARS-34-02: T1 R-REL-KEPT -> else decline; T2 D-REL-NOT-NOW, T3 D-REL-RECORD -> else the promise is deferred (waiting).
       0.4.0 (B33a): a deferral is a named means state - the request clock (open.ask) stops, so the 24 h answer limit counts
       running time only; D-REL-RECORD defers only while the means reports the read failed (unreadable), never on a record
       that reads but does not parse (B3). A promise refused on a rule lets the clock run (open.refused); past 24 h
       ARS-34-14-ANSWER declines. R-REL-KEPT reads the accepted keeping (PK33 from TK33/ac). */
    function assessInstall(o, now) {
        var s = rec(), kept = o.kind === "restore" ? !!(s.lastInstall && s.lastInstall.backup) : keptAccepted(s, o);
        if (!kept) {
            if (!tx("TK34", "decline", o.key, "AR34", "ARS-34-02.T1 R-REL-KEPT", { kind: o.kind, meansMs: pausedOf(o.ask, now) }, (o.kind === "restore" ? "no earlier accepted installation with a backup" : "the release " + o.name + " is not kept") + (o.rebuilt ? " (not known: " + REC_LOST + ")" : "")).ok) return;
            noteFailed(o, "declined");   // R-REL-NOT-FAILED counts a decline (B33a, ARS-33-03.T5)
            edit(function (x) { if (x.open && x.open.key === o.key) x.open = null; });
            reassess("TK34/dc"); return;
        }
        /* 0.5.0 (B33d) ARS-34-02.T4 R-REL-NOT-OLDER (ELS-53 R-REL-ONLY-NEWER): the installer reads the installed stamp again and
           declines an update whose release is not newer than the installed release, and an install while an installed release
           is known (a pack copied by hand between the keeper's request and this answer); the case ends (TK34/dc) and
           R-REL-NOT-FAILED keeps the keeper from asking again */
        if (o.kind !== "restore") {
            refreshStamp();
            var inst4 = installed(s), t4 = null;
            if (o.kind === "update" && !(inst4 && newer(o.name, inst4.name))) t4 = (o.name || "?") + " is not newer than the installed " + (inst4 ? inst4.name : "release (none is known)");
            else if (o.kind !== "update" && inst4) t4 = (o.name || "?") + " is not newer than the installed " + inst4.name + " (an install is only for a DMA whose release is not known)";
            if (t4) {
                if (!tx("TK34", "decline", o.key, "AR34", "ARS-34-02.T4 R-REL-NOT-OLDER", { kind: o.kind, meansMs: pausedOf(o.ask, now) }, t4 + " (R-REL-NOT-OLDER)").ok) return;
                var same = !!(inst4 && o.name && inst4.name === o.name);   // 0.5.3: the same release is installed already (e.g. copied by hand)
                if (!same) noteFailed(o, "declined");
                edit(function (x) { if (x.open && x.open.key === o.key) x.open = null; });
                if (same) { lastErr = ""; doneMsg = o.name + " is already installed - nothing to do."; }
                else lastErr = "the installation " + o.key + " ended declined: " + t4 + " (ARS-34-02.T4 R-REL-NOT-OLDER)";
                render();
                reassess("TK34/dc"); return;
            }
        }
        if (o.rebuilt && o.kind !== "restore") {   // 0.4.2 (R2): an adopted request is promised only for the published, kept release (its pack can then be fetched by a new TK90 case)
            var pb = s.published;
            if (!(pb && pb.name === o.name && pb.sha === o.sha && pb.path && keptAccepted(s, pb))) {
                var lw = "the release " + (o.name || "?") + " is not the published and kept release now - its pack cannot be fetched without guessing (" + REC_LOST + ")";
                edit(function (x) { if (x.open && x.open.key === o.key) { x.open.refused = { act: "promise", why: lw.slice(0, 400), at: iso(now) }; clockRun(x.open.ask, now); } });   // the truth clause is false: no means state, the clock runs
                lastErr = "the installation " + o.key + " is not promised: " + lw + "; ARS-34-14-ANSWER.T1 declines it at " + hhmm(limitAt(o.ask, TK34_WAIT_MS, now)); render(); return;
            }
            if (!o.path) { edit(function (x) { if (x.open && x.open.key === o.key) { x.open.zip = pb.zip || ""; x.open.path = pb.path; } }); o = rec().open && rec().open.key === o.key ? rec().open : o; }
        }
        var nn = notNow(now), r0 = readRecord();
        if (nn.why || !r0.ok) {
            var why = nn.why ? "ARS-34-02.T2 D-REL-NOT-NOW: " + nn.why : "ARS-34-02.T3 D-REL-RECORD: the release record cannot be read";
            edit(function (x) { if (x.open && x.open.key === o.key) { x.open.waiting = { since: (x.open.waiting && x.open.waiting.since) || iso(now), why: why, means: nn.why ? "hold" : "record" }; clockPause(x.open.ask, now); } });
            msg = "waiting: " + why; render(); return;   // promise deferred: the request stays on the agenda, never declined
        }
        edit(function (x) { if (x.open && x.open.key === o.key) clockRun(x.open.ask, now); });
        o = rec().open && rec().open.key === o.key ? rec().open : o;
        var deferred = pausedOf(o.ask, now);   // B33a: the time deferred (a named means state), the live check takes it off the 24 h
        var p = tx("TK34", "promise", o.key, "AR34", "ARS-34-02.T1 R-REL-KEPT; ARS-34-02.T2 D-REL-NOT-NOW; ARS-34-02.T3 D-REL-RECORD" + (o.kind !== "restore" ? "; ARS-34-02.T4 R-REL-NOT-OLDER" : ""), { kind: o.kind, hold: false, advWindow: false, zone: nn.zone, deferredMs: deferred });
        if (!p.ok) {
            edit(function (x) { if (x.open && x.open.key === o.key) { x.open.refused = { act: "promise", why: String(p.why || "").slice(0, 200), at: iso(now) }; clockOn(x.open.ask, p.why, now); } });
            lastErr = "the installation could not be promised: " + p.why + "; " + (meansOf(p.why) ? "taken up again on the next tick" : "it is declined past its limit at " + hhmm(limitAt((rec().open || {}).ask, TK34_WAIT_MS, now)) + ", ARS-34-14-ANSWER.T1 D-REL-NOT-ANSWERED"); render(); return;   // 0.4.2 (R6)
        }
        /* the 15 min to the declaration: they do not run while the pack transport is open (install, update) */
        edit(function (x) { if (x.open && x.open.key === o.key) { delete x.open.waiting; x.open.promisedAt = iso(now); x.open.deferredMs = deferred; x.open.clock = clockNew(now, o.kind !== "restore"); } });
        if (o.kind !== "restore") requestPack(rec().open || o, now, "ARS-34-03.T1 R-REL-FETCH");
        else executeInstall(rec().open || o, now);
    }
    /* ARS-34-14-ANSWER.T1 D-REL-NOT-ANSWERED (B33a, type 14, AR34): a request not promised or declined within the answer
       limit (24 h of running time; a deferral does not count) is declined with the act that was refused, or the clause of
       ARS-34-02 that could not be assessed, and the gateway's reason (B8); R-REL-NOT-FAILED counts it (ARS-33-03.T5) */
    function declineUnansweredInstall(o, now) {
        var why = refusedWhy(o, "ARS-34-02 could not be assessed");
        if (!tx("TK34", "decline", o.key, "AR34", "ARS-34-14-ANSWER.T1 D-REL-NOT-ANSWERED", { kind: o.kind, meansMs: pausedOf(o.ask, now) }, "not answered within 24 h: " + why).ok) return;
        noteFailed(o, "declined");
        edit(function (x) { if (x.open && x.open.key === o.key) x.open = null; });
        lastErr = "the installation " + o.key + " was not answered within 24 h (" + why + "); it ended declined"; render();
        reassess("TK34/dc");
    }
    function requestPack(o, now, rule) {
        var key = freshKey("TK90", "doc:pack:" + o.key.slice(5)), url = SOURCE + o.path, o0 = rec().open || {}, prevPack = o0.key === o.key ? o0.pack : undefined, prevTries = o0.key === o.key ? o0.packTries : undefined;
        /* 0.4.1 (B33-T11): the pack handle and the installation's link to it are written before the request is booked; a failed
           write postpones the request (the record means state) */
        var w0 = edit(function (s) {
            s.packs = (s.packs || []).filter(function (x) { return x.key !== key; }).concat([{ key: key, inst: o.key, name: o.name, sha: o.sha, commit: o.commit || null, path: o.path, source: url, at: iso(now), ask: clockNew(now) }]);   // 0.4.0 (B33a): ask, the answer limit's clock
            if (s.open && s.open.key === o.key) { s.open.pack = key; s.open.packTries = (s.open.packTries || 0) + 1; clockPause(s.open.clock, now); }
        });
        if (!w0 || w0.ok !== true) { lastErr = "the release pack is asked for later: the release record could not be written (a named means state)"; return; }
        var r = tx("TK90", "request", key, "AR34", rule, { docKind: "release pack", source: url, installation: o.key, release: o.name });
        if (!r.ok) {   // nothing booked: the handle goes, the installation's clock runs again
            edit(function (s) {
                s.packs = (s.packs || []).filter(function (x) { return x.key !== key; });
                if (s.open && s.open.key === o.key && s.open.pack === key) { if (prevPack === undefined) delete s.open.pack; else s.open.pack = prevPack; if (prevTries === undefined) delete s.open.packTries; else s.open.packTries = prevTries; clockRun(s.open.clock, now); }
            });
            return;
        }
        takePack(packOf(key), now);
    }
    function packOf(key) { var l = rec().packs || [], i; for (i = 0; i < l.length; i++) if (l[i].key === key) return l[i]; return null; }
    function dropPack(key) { edit(function (s) { s.packs = (s.packs || []).filter(function (x) { return x.key !== key; }); }); }
    /* AR90's agenda for a pack: promise (ARS-90-02.T1), transport (ARS-90-04.T1: a network error postpones with a back-off and
       the TK90 clock does not run; a 404 revokes at once, ARS-90-04-ABSENT; past 7 h, ARS-90-04-LIMIT), and AR34's answer
       ARS-90-05-PACK. A rejected pack is ended (r4 G2). */
    function takePack(p, now) {
        if (!p) return;
        now = now || Date.now();
        var st = stateOf("TK90", p.key);
        if (st === undefined) return;
        if (p.ending) {   // 0.3.4 (CR-B33-5): an ending that was cut is resumed, never promised again
            if (endTransport(p.key, "release pack", p.ending.rule, p.ending.reason, p.ending.after)) packEnded(p, p.ending.after || "its transport was revoked");
            return;
        }
        if (st === "declined") { packEnded(p, "its transport was declined"); return; }   // 0.4.0 (B33a G7): ARS-34-04-REVOKE on TK90/dc, also when found after a restart
        if (!st || ENDED[st]) { dropPack(p.key); return; }
        if (st === "revoking") return;   // answered by the agenda (answerRevocations)
        if (st === "requested") {
            if (clockAge(p.ask || clockNew(isoMs(p.at) || now), now) > TK90_ANSWER_MS) {   // ARS-90-14-ANSWER.T1 (B33a), then D-REL-GIVE-UP on TK90/dc
                if (declineUnanswered("release pack", p.key, now)) packEnded(p, "its transport was declined: not answered within 5 min (ARS-90-14-ANSWER)");
                return;
            }
            var a = transporterAssess(p.key, "release pack", p.source, p.ask, now);
            if (!a.ok) { transportRefused("release pack", p.key, "promise", a.why, now); return; }
            if (a.state !== "promised") { packEnded(p, "its transport was declined: not from the registered source of the release pack (ARS-90-02.T1)"); return; }   // B33a G7: ARS-34-04-REVOKE on TK90/dc
            edit(function (s) { (s.packs || []).forEach(function (x) { if (x.key === p.key) { clockRun(x.ask, now); x.clock = clockNew(now, false); delete x.refused; } }); });
            p = packOf(p.key) || p; st = "promised";
        }
        if (st === "declared") { judgePack(p, null); return; }   // declared before a restart: the document is not at hand
        if (st !== "promised" || inflight[p.key] || (p.postponed && p.postponed.next > now)) return;
        if (!p.clock) { edit(function (s) { (s.packs || []).forEach(function (x) { if (x.key === p.key && !x.clock) x.clock = clockNew(now); }); }); p = packOf(p.key) || p; }   // 0.4.1 (B33-T11): the promise's clock write was lost - from now
        if (clockAge(p.clock, now) > TK90_MS) {   // ARS-90-04-LIMIT.T1 D-TRANSPORT-LIMIT, then ARS-90-07-AR34 and ARS-34-04-REVOKE
            if (endTransport(p.key, "release pack", "ARS-90-04-LIMIT.T1 D-TRANSPORT-LIMIT", "not transported within 7 h of the promise (the postponed time not counted)", "its transport was revoked: past its time limit")) packEnded(p, "its transport was revoked: past its time limit");
            return;
        }
        edit(function (s) { (s.packs || []).forEach(function (x) { if (x.key === p.key) clockRun(x.clock, now); }); });
        inflight[p.key] = true; busy = true; msg = "Downloading " + (p.path || "the release") + "…"; render();
        transport.fetchPack(p, function (err, R) {
            inflight[p.key] = false; busy = false; msg = "";
            if (stateOf("TK90", p.key) !== "promised") return;   // revoked meanwhile (ARS-34-06): not declared
            if (isAbsent(err)) {   // ARS-90-04-ABSENT.T1 D-TRANSPORT-ABSENT
                if (endTransport(p.key, "release pack", "ARS-90-04-ABSENT.T1 D-TRANSPORT-ABSENT", errText(err), "its transport was revoked: absent at the source")) packEnded(p, "its transport was revoked: absent at the source");
                return;
            }
            if (err || !R) {   // ARS-90-04.T1 D-TRANSPORT-WHOLE: postponed with a back-off (5, 10, 20 .. 60 min), never declined
                edit(function (s) { (s.packs || []).forEach(function (x) { if (x.key === p.key) postpone(x, "transport failed: " + errText(err), "network", Math.min(60, 5 * Math.pow(2, (x.postponed && x.postponed.tries) || 0)) * 60000); }); });
                lastErr = "the pack could not be downloaded (" + errText(err).slice(0, 120) + "); tried again later"; render(); return;
            }
            if (!tx("TK90", "declare", p.key, "AR90", "ARS-90-04.T1 D-TRANSPORT-WHOLE", { docKind: "release pack", installation: p.inst, bytes: R.length, pausedMs: pausedOf((packOf(p.key) || p).clock, Date.now()) }).ok) return;
            judgePack(p, R);
        });
    }
    /* the pack transport of the open installation was revoked (ARS-90-04-ABSENT / -LIMIT, then ARS-90-07-AR34): ARS-34-04-REVOKE */
    function packEnded(p, reason) {
        var o = rec().open;
        if (o && o.key === p.inst) {
            giveUp(o, reason);
            var o2 = rec().open;   // 0.4.1 (B33-T11): a give-up postponed on the record means state keeps the pack handle, so the next tick decides it again
            if (o2 && o2.key === p.inst && !o2.ending && stateOf("TK34", o2.key) === "promised") return;
        }
        dropPack(p.key);
    }
    /* AR34 on the pack's declare: ARS-90-05-PACK.T1 D-REL-INTEGRITY (before anything is unpacked), .T2 D-REL-INTEGRITY-ENTRY ->
       accept; else reject, which ends this pack case (r4 G2): the first time ARS-34-03-AGAIN.T1 R-REL-PACK-AGAIN asks for the
       pack once more (a new TK90 case), the second time ARS-34-04-REVOKE.T1 D-REL-GIVE-UP */
    function judgePack(p, R) {
        var pack = null, err = null;
        if (!R) err = { clause: "T1", message: "the transported pack is not at hand after a restart (not checked, nothing unpacked)" };
        else if (!p.sha && p.rebuilt) err = { clause: "T1", message: "the published sha256 of the pack is not known (nothing unpacked): " + REC_LOST };   // 0.4.2 (R2): never guessed
        else { try { pack = unpack(R, p.sha, { name: p.name || "", commit: p.commit || null }); } catch (e) { err = e; } }   // 0.5.0 (B33d): ARS-90-05-PACK.T3 D-REL-STAMP
        if (err) {
            var cl = err.clause === "T2" ? "ARS-90-05-PACK.T2 D-REL-INTEGRITY-ENTRY" : err.clause === "T3" ? "ARS-90-05-PACK.T3 D-REL-STAMP" : "ARS-90-05-PACK.T1 D-REL-INTEGRITY";
            if (!tx("TK90", "reject", p.key, "AR34", cl, { docKind: "release pack", installation: p.inst }, String(err.message || err)).ok) return;
            dropPack(p.key);
            lastErr = "the pack is not the published release: " + String(err.message || err).slice(0, 160); render();
            var o0 = rec().open;
            if (!o0 || o0.key !== p.inst || stateOf("TK34", o0.key) !== "promised") return;   // its installation ended
            var n = (o0.packRejects || 0) + 1;
            edit(function (s) { if (s.open && s.open.key === o0.key) s.open.packRejects = n; });
            if (n >= 2) giveUp(rec().open || o0, "the transported pack is not the published release (" + (err.clause === "T3" ? "its release stamp" : "integrity") + "), rejected twice in two document transportings: " + String(err.message || err));
            else requestPack(rec().open || o0, Date.now(), "ARS-34-03-AGAIN.T1 R-REL-PACK-AGAIN");
            return;
        }
        if (!tx("TK90", "accept", p.key, "AR34", "ARS-90-05-PACK.T1 D-REL-INTEGRITY; ARS-90-05-PACK.T2 D-REL-INTEGRITY-ENTRY; ARS-90-05-PACK.T3 D-REL-STAMP", { docKind: "release pack", installation: p.inst, sha: p.sha }).ok) return;
        dropPack(p.key);
        var o = rec().open;
        if (!o || o.key !== p.inst) return;   // its installation ended: nothing is installed
        packs[o.key] = pack;
        edit(function (s) { if (s.open && s.open.key === o.key) { s.open.packAccepted = true; clockRun(s.open.clock, Date.now()); } });
        executeInstall(rec().open, Date.now());   // ELS-43: the pack is accepted before the release is installed
    }
    /* ARS-34-04-REVOKE.T1 D-REL-GIVE-UP: revoke the open pack request, if any (AR90 allows), then the TK34 promise (AR33
       allows); on the revoked promise ARS-34-07 (r4 G1): AR33 revokes its request with the reason of the revoke, AR34 allows
       (and ARS-34-06 withdraws any pack still open); the case ends (initial) and ARS-33-03 is re-assessed */
    /* 0.3.4 (CR-B33-5): resumable from the case state; the give-up is marked on the handle (open.ending {how: "give-up",
       reason}), so a refused act or allow is taken up by the agenda and a TK34 whose revoke request was refused is never
       promised again (installerTake resumes the ending before anything else) */
    function giveUp(o, reason, done) {   // 0.5.6: done - the release arrived; the case ends the same way, quietly (no failure noted)
        if (!o) return;
        var st = stateOf("TK34", o.key), G1 = "ARS-34-04-REVOKE.T1 D-REL-GIVE-UP", R7 = "ARS-34-07.T1 R-REL-GIVE-UP-WITHDRAW (the installer allows)";
        if (st === undefined) return;
        var cur = rec().open, marked = cur && cur.key === o.key && cur.ending;
        if (!marked) {
            if (st !== "promised") return;
            var mk = edit(function (s) { if (s.open && s.open.key === o.key) { s.open.ending = { how: "give-up", reason: String(reason || "").slice(0, 400) }; if (done) s.open.ending.done = true; } });
            if (!mk || mk.ok !== true) { lastErr = "the give-up of " + o.key + " is postponed - the release record could not be written (a named means state)"; render(); return; }   // 0.4.1 (B33-T11): the mark before the act
        } else if (marked.how === "give-up") { reason = marked.reason; done = !!marked.done; }
        (rec().packs || []).forEach(function (p) {
            if (p.inst !== o.key) return;
            var pst = stateOf("TK90", p.key);
            if ((pst === "requested" || pst === "promised" || pst === "declared") && tx("TK90", "revoke request", p.key, "AR34", G1, { docKind: "release pack" }, reason, { who: "AR90", rule: G1 + " (the transporter allows)" }).ok) pst = "revoking";
            if (pst === "revoking") { answerRev("TK90", p.key); pst = stateOf("TK90", p.key); }
            if (pst !== undefined && (!pst || ENDED[pst])) dropPack(p.key);
        });
        if (st === "promised") {
            if (!tx("TK34", "revoke promise", o.key, "AR34", G1, { kind: o.kind }, "the promise cannot be kept: " + reason, { who: "AR33", rule: G1 + " (the keeper allows)" }).ok) return;
            st = "revoking";
        }
        if (st === "revoking" && revokingOf("TK34", o.key) === "revoke promise") {
            if (!answerRev("TK34", o.key)) { lastErr = "the give-up of " + o.key + " is not answered yet; taken up again on the next tick"; render(); return; }
            st = stateOf("TK34", o.key);
        }
        if (st === "requested") {   // the promise is revoked (allowed): R-REL-NOT-FAILED's fact, then ARS-34-07
            if (done) { lastErr = ""; doneMsg = (o.name || "The release") + " is installed - nothing to do."; }   // 0.5.6: completed, not failed
            else { noteFailed(o, "revoked promise"); lastErr = "the installation was given up: " + String(reason).slice(0, 160); }
            render();
            if (!tx("TK34", "revoke request", o.key, "AR33", "ARS-34-07.R1 R-REL-GIVE-UP-REVOKER; ARS-34-07.T1 R-REL-GIVE-UP-WITHDRAW", { kind: o.kind }, "the promise was revoked: " + reason, { who: "AR34", rule: R7 }).ok) return;
            st = "revoking";
        }
        if (st === "revoking" || isEnded("TK34", o.key)) allowWithdrawal(o, R7, "TK34/rv-pm");
    }
    /* ARS-34-04 (while TK90/ac, or a restore): the execution, then the declare; a postponement stops the TK34 clock */
    function executeInstall(o, now) {
        if (!o || inflight[o.key] || heldAdopted(o)) return;   // 0.4.2 (R2): an adopted promised installation is never continued
        now = now || Date.now();
        if (o.postponed && o.postponed.next > now) return;
        var nn = notNow(now);
        if (nn.why) { edit(function (s) { if (s.open && s.open.key === o.key) postpone(s.open, nn.why, "hold", TICK_MS); }); msg = "waiting: " + nn.why; render(); return; }
        if (o.kind === "restore") return executeRestore(o);
        var pack = packs[o.key];
        if (!pack) {   // the accepted pack was lost with a restart: the means are asked for again (ARS-34-03.T1, a restart is not a decision)
            var pk = o.pack && packOf(o.pack);
            if (!pk) requestPack(o, now, "ARS-34-03.T1 R-REL-FETCH");
            return;
        }
        edit(function (s) { if (s.open && s.open.key === o.key) clockRun(s.open.clock, now); });
        var s0 = rec(), plan = planFiles(pack, s0, scripts), replace = o.replaceMine || [];
        var keepMine = plan.conflict.map(function (f) { return f.name; }).filter(function (n) { return replace.indexOf(n) < 0; });   // ARS-34-04.T2 D-REL-OWN
        inflight[o.key] = true; busy = true; render();
        installPack(o, plan, keepMine, function (err) {
            inflight[o.key] = false; busy = false; msg = "";   // 0.5.5 (CX): the ring stops when the installing ends
            if (err) {   // ARS-34-04.T4 D-REL-ATOMIC: nothing changed or rolled back; the execution is postponed (ADR 0110)
                /* 0.3.2 (B33-T3): a document that is written but does not read back as the pack's is no limit of the means (the
                   write succeeded; D-REL-ATOMIC's truth fails on the content), so the TK34 15 min keep running while it is
                   postponed: a lasting fault ends by ARS-34-04-REVOKE.T1 D-REL-GIVE-UP ("past the time limit of release
                   installing from its promise"). A failing write (an I/O error) stays a limit of the means and pauses them. */
                var readBack = READ_BACK.test(err), mixed = err.indexOf(MIXED) === 0;
                edit(function (s) { if (s.open && s.open.key === o.key) { postpone(s.open, err, /^not now/.test(err) ? "hold" : readBack ? "read-back" : "write", TICK_MS); if (readBack) clockRun(s.open.clock, Date.now()); } });
                if (mixed) {   // 0.3.4 (CR-B33-2): the truth, shown to the player
                    lastErr = err; render();
                    try { if (typeof root.notificationShow === "function") root.notificationShow("DMA update: " + err.slice(0, 200)); } catch (_) {}
                    return;
                }
                lastErr = "nothing was changed: " + err; render(); return;
            }
            declareInstall(o, "ARS-34-04.T1 D-REL-SCOPE; ARS-34-04.T2 D-REL-OWN; ARS-34-04.T3 D-REL-BACKUP; ARS-34-04.T4 D-REL-ATOMIC; ARS-34-04.T6 R-REL-RECORD-AFTER; WIS-34-EX-1");
            delete packs[o.key];
        });
    }
    function declareInstall(o, rule) {
        var s = rec(), oc = (s.open && s.open.key === o.key ? s.open : o).clock;
        if (!tx("TK34", "declare", o.key, "AR34", rule, { kind: o.kind, release: s.name, sha: s.sha, pack: o.pack || "", backup: (s.lastInstall && s.lastInstall.backup) || "", pausedMs: pausedOf(oc, Date.now()) }).ok) return;
        keeperAssess(o);
    }
    /* the record of a committed installation (AT165 state committed; AT161 the documents with their sha256, AT162 the kept own) */
    function committedRecord(s, o, next, info, prev) {
        var out = s;
        INSTALL_FIELDS.forEach(function (k) { delete out[k]; });
        out.name = next.name; out.sha = next.sha || null; out.packVersion = next.packVersion || null; out.installedAt = iso(Date.now());
        out.files = next.files; out.kept = next.kept; out.own = [SELF]; out.docs = next.docs; out.keptSha = next.keptSha;
        out.kind = o.kind; out.madeFor = o.madeFor; out.state = "committed"; delete out.pending;
        out.lastInstall = { backup: info.stamp, replaced: info.replaced, added: info.added, removed: info.removed, backupSha: info.backupSha || {}, prev: prev };
        return out;
    }
    /* the keeper's record around the installer's execution: before (committing), after (committed: R-REL-RECORD-AFTER) or back */
    function installPack(o, plan, keep, done) {
        var s0 = rec(), prev = installFacts(s0);
        if (s0.lastInstall) { prev.lastInstall = JSON.parse(JSON.stringify(s0.lastInstall)); delete prev.lastInstall.prev; }   // one step back is kept, not a chain
        var keptSha = {}; keep.forEach(function (n) { keptSha[n] = sha256Text(scripts.readText(n)); });
        var next = { name: o.name, sha: o.sha || null, packVersion: plan.packVersion || null, kept: keep, keptSha: keptSha, docs: {},
                     files: plan.files.map(function (f) { return f.name; }).filter(function (n) { return keep.indexOf(n) < 0; }) };
        plan.files.forEach(function (f) { if (keep.indexOf(f.name) < 0) next.docs[f.name] = f.sha; });
        installer.install({ plan: plan, keepMine: keep, journal: function (state, info) {
            /* 0.3.4 (CR-B33-2, -3): the journal answers the record's write; "mixed" keeps committing and pending (with
               pending.mixed), so D-REL-RECOVER takes it up; only a complete rollback is recorded as rolled back */
            if (state === "committing") return edit(function (s) { s.state = "committing"; info.prev = prev; info.next = next; info.inst = o.key; s.pending = info; });
            if (state === "mixed") return edit(function (s) { s.state = "committing"; if (!s.pending) { info.prev = prev; info.next = next; info.inst = o.key; s.pending = info; } s.pending.mixed = (info.mixed || []).slice(0, 60); s.pending.mixedAt = iso(Date.now()); });
            if (state === "rolled-back") return edit(function (s) { s.state = prev.name ? "committed" : ""; delete s.pending; });
            return { ok: true };
        } }, step, function (t) { msg = "Installing " + (o.name || "the release") + ": " + t; try { root.jQuery("#DMAU_msg").replaceWith(statusLine(msg)); } catch (_) {} }, function (err, res) {
            if (err) return done(err);
            var w = edit(function (s) { committedRecord(s, o, next, res, prev); });
            res.release();   // ARS-34-04.T6 R-REL-RECORD-AFTER: the own hold goes only after the record is saved
            done(w && w.ok ? null : "installed, but dma-update.json could not be written: " + (w && w.error));
        });
    }
    /* restore previous (kind restore): T5 D-REL-INTEGRITY-RESTORE first, then under the own hold (WIS-34-EX-1) archive, put back, record */
    function executeRestore(o) {
        var s = rec(), li = s.lastInstall;
        if (!li || !li.backup || !li.prev) { giveUp(o, "no earlier installation with a backup"); return; }
        var bad = restoreIntegrity(li);
        if (bad.length) { giveUp(o, "ARS-34-04.T5 D-REL-INTEGRITY-RESTORE: the backup of " + bad.slice(0, 5).join(", ") + " is not the document recorded for it (integrity)"); return; }
        var hr = setOwnHold(Date.now());   // 0.3.4 (CR-B33-1): checked again at the commit
        if (hr && hr.held) { edit(function (x) { if (x.open && x.open.key === o.key) postpone(x.open, "not now: " + hr.error, "hold", TICK_MS); }); msg = "waiting: " + hr.error; render(); return; }
        try {
            must(hr, "restart hold");
            installer.restore(li);
            var w = edit(function (x) {
                var awayFrom = { name: x.name, sha: x.sha }, p = li.prev;
                INSTALL_FIELDS.forEach(function (k) { delete x[k]; });
                Object.keys(p).forEach(function (k) { if (k !== "lastInstall") x[k] = p[k]; });
                x.docs = JSON.parse(JSON.stringify(li.backupSha || {}));   // AT161: the documents of this installation are the backup's
                x.lastInstall = p.lastInstall || null; if (!x.lastInstall) delete x.lastInstall;
                x.restoredAwayFrom = awayFrom; x.kind = "restore"; x.madeFor = o.madeFor; x.installedAt = iso(Date.now()); x.state = "committed";   // DFS-85
            });
            dropOwnHold();
            if (!w || !w.ok) throw new Error("dma-update.json could not be written: " + (w && w.error));
        } catch (e) {
            dropOwnHold();
            edit(function (x) { if (x.open && x.open.key === o.key) postpone(x.open, "restore failed: " + e, "write", TICK_MS); });
            lastErr = "restore failed: " + e; render(); return;
        }
        declareInstall(o, "ARS-34-04.T3 D-REL-BACKUP; ARS-34-04.T5 D-REL-INTEGRITY-RESTORE; ARS-34-04.T6 R-REL-RECORD-AFTER; WIS-34-EX-1");
    }
    /* ARS-34-14-RECOVER.T1 D-REL-RECOVER: at start, before anything else (before the first period); 0.3.4 (CR-B33-2, -6): also
       on the agenda while the record says committing (a commit whose rollback left the pack mixed). A recovery that leaves
       the pack mixed keeps state committing and pending (pending.mixed, tries), never records it as rolled back */
    function recoverCommit() {
        var s = rec(), pd = s.pending;
        if (s.state !== "committing" || !pd) return null;
        var how;
        try { how = recover(pd); } catch (e) { how = MIXED + "the recovery failed (" + String(e && e.message || e).slice(0, 160) + ")"; }
        var o = s.open && s.open.key === pd.inst ? s.open : null;
        if (how === "completed" && pd.next) {
            edit(function (x) { committedRecord(x, o || { kind: "update", madeFor: "" }, pd.next, pd, pd.prev); });
            dropOwnHold();
            if (o && stateOf("TK34", o.key) === "promised") declareInstall(o, "ARS-34-14-RECOVER.T1 D-REL-RECOVER");
        } else if (how === "rolled back" || how === "completed") {
            edit(function (x) { x.state = (pd.prev && pd.prev.name) ? "committed" : ""; delete x.pending; if (x.open && o && x.open.key === o.key) postpone(x.open, "the commit was cut; rolled back from the backup (" + how + ")", "restart", 0); });
            dropOwnHold();   // the promised TK34 stays promised and is executed again (the pack is asked for again)
        } else {
            edit(function (x) {
                if (x.pending) { x.pending.mixed = how.slice(MIXED.length).split(", ").slice(0, 60); x.pending.tries = (x.pending.tries || 0) + 1; x.pending.lastTry = iso(Date.now()); }
                if (x.open && o && x.open.key === o.key) postpone(x.open, how, "write", TICK_MS);
            });
            dropOwnHold();
            if (!pd.tries) { try { if (typeof root.notificationShow === "function") root.notificationShow("DMA update: " + how.slice(0, 200) + " - tried again every 5 minutes"); } catch (_) {} }
        }
        return how;
    }
    var recoverAtStart = recoverCommit;

    /* ================= the agenda, the start and the tick ================= */

    /* 0.5.9 (ADR 0156): another island of this client installs: its name, or "" when this one does */
    function installsElsewhere() { var F = root.DMA_File, i = F && typeof F.island === "function" ? F.island() : null; return !i || i.first ? "" : i.firstWorld || "the island you used DMA on first"; }
    var started = false;   // 0.3.4 (CR-B33-7): nothing of the agenda runs before startUp (D-REL-RECOVER first)
    function startUp(now) { now = now || Date.now(); return atNow(now, function () { return startUpNow(now); }); }
    function startUpNow(now) {
        started = true; clientStart = now;
        /* 0.4.0 (B33a section 4): DMA not running is a named means state - the time since the last tick (record.aliveAt) is
           taken off every running clock (the part of it DMA still ran is not counted either: a means state never decides);
           the client start is recorded (TK32 counts from max(start, it)). 0.4.1 (CR-B33-20): in its own try, so a throw here
           never skips D-REL-RECOVER; (CR-B33-14) the 0.3.x kept entries are marked once. A record that cannot be read now:
           its time from its aliveAt is taken off once it reads again (B33-T10, readRecord) */
        try {
            var a0 = isoMs(rec().aliveAt) || 0, down = a0 ? Math.max(0, now - a0) : 0;
            if (io("exists", RECORD)) edit(function (s) {   // no record yet: nothing to take off, nothing written (the mode off records nothing)
                s.clientStart = iso(now); s.aliveAt = iso(now);
                s.sessions = (isArr(s.sessions) ? s.sessions : []).concat([{ start: iso(now), alive: iso(now) }]).slice(-10);   // 0.4.2 (CR-B33-27): the client sessions, for the live check
                if (down > 0) eachClock(s, function (c) { if (!c.pausedSince) c.pausedMs = (c.pausedMs || 0) + Math.min(down, Math.max(0, now - (c.from || now))); });
                markLegacyKept(s);
            });
        } catch (e0) { lastErr = "the start could not adjust the clocks of dma-update.json (" + String(e0 && e0.message || e0).slice(0, 120) + ")"; }
        var how = recoverAtStart();   // D-REL-RECOVER before anything else
        if (how) lastErr = "a cut install was " + how;
        refreshStamp();               // 0.5.0 (B33d, DFS-83): the watcher reads the installed stamp at DMA's start
        runningAtStart = installed(rec());   // DFS-91 when DMA started without a stamp: the installed release at the start
        modeSeen = updateMode();
        latest = rec().published || null;
        agendaBook(now);              // 0.4.2 (R1): the book's open cases without a handle are adopted; 0.3.4 (CR-B33-5): a revocation a restart left unanswered
        takeKeeping(now);             // 0.3.4 (CR-B33-4): an open TK33 case is taken up (0.4.0: or ended past its limit)
        offer("start");               // ARS-33-03: DMA starts with the release record read
        installerTake(now, true);
        return watching(now);         // the first period 60 s after the start, or the pending one when it is due
    }
    /* the client's entry points (the dialog's commands, Check now, the mode change, the timers) run startUp first when it
       has not run yet; answers startUp's result then, else null */
    function ensureStarted(now) { return started ? null : startUp(now); }
    function checkNow() {
        if (installsElsewhere()) return "another island";
        var r = ensureStarted();
        if (r === "declared") { msg = "checked " + new Date().toTimeString().slice(0, 5); render(); return r; }
        return watch(true);
    }
    /* the watcher's agenda: ARS-32-02-OFF while the mode is off; else ARS-32-14-LIMIT (0.4.0), the pending period when its
       start has come, or a period now when none is pending (the first one, or ARS-32-02-ON after the mode was off) */
    function watching(now) {
        if (updateMode() === "off") { switchOff(now); return "off"; }
        periodLimits(now);
        var n = pendingPeriod();
        if (n && n.start == null) { lastErr = "release watching: the start of the pending period " + n.key + " cannot be read (a failed read of the release record, a means state); it is not taken"; return "record"; }   // 0.5.0 (B33d)
        if (!n || now >= n.start) return watch(false, now);
        return "pending";
    }
    /* 0.4.0 (B33a): the pointer's agenda between periods - a request not yet answered (ARS-90-14-ANSWER) or an ending cut */
    function takePointerAgenda(now) {
        var ptr = rec().pointer;
        if (ptr && ptr.key && (ptr.ending || stateOf("TK90", ptr.key) === "requested")) takePointer(ptr.key, now);
    }
    function tick(now) { now = now || Date.now(); return atNow(now, function () { return tickNow(now); }); }
    function tickNow(now) {
        if (io("exists", RECORD)) edit(function (s) {   // 0.4.0 (B33a): the last tick (DMA not running is a means state)
            s.aliveAt = iso(now);
            var ss = isArr(s.sessions) ? s.sessions[s.sessions.length - 1] : null; if (ss && ss.start === s.clientStart) ss.alive = iso(now);   // 0.4.2 (CR-B33-27)
        });
        bookClocks(now);       // 0.4.4 (B33-T22): the clocks pause on "book" while the book is held, and run again once it reads
        var m = updateMode();
        if (m !== modeSeen) { modeSeen = m; if (m === "install") offer("mode"); }   // ARS-33-03 re-assessed on TK01/ac: the mode becomes install
        if (reassessDue) { var e = reassessDue; reassessDue = null; offer(e); }      // ARS-33-03 re-assessed on TK34/dc
        agendaBook(now);       // 0.4.2 (R1): adopt the book's open cases without a handle; 0.3.4 (CR-B33-5), 0.4.1: answer the open revocations
        if (newerDue) onKept(newerDue);   // 0.4.1: ARS-33-14-NEWER postponed on the record means state
        takeKeeping(now);      // 0.3.4 (CR-B33-4); 0.4.0: ARS-33-14-LIMIT
        takePointerAgenda(now);
        installerTake(now);
        watching(now);
    }

    /* ================= the notice and the dialog (a rendering) ================= */

    function announce(l, s) {
        var key = l.name + "|" + (l.sha || "");
        showMenuItem("DMA update: " + l.name);
        if (s && s.notified === key) return;
        if (!edit(function (x) { x.notified = key; }).ok) return;   // an unreadable record is not written over
        var inst = installed(s);   // 0.5.0 (B33d): the installed release (the stamp)
        var text = (inst ? "DMA " + l.name + " is available (you have " + inst.name + ")." : "DMA " + l.name + " is available.") + " Tools > DMA Update.";
        try { if (typeof root.notificationShow === "function") root.notificationShow(text); } catch (_) {}
    }
    function showMenuItem(label) {
        try {
            var a = A(), rm = root.menu && root.menu.nativeMenu; if (!rm) return;
            var it = rm.getItemByName("dmaUpdate");
            if (it) { it.label = label; return; }
            it = new a.NativeMenuItem(label); it.name = "dmaUpdate";
            it.submenu = new a.NativeMenu();
            var open = new a.NativeMenuItem("Details and install…");
            open.addEventListener(a.Event.SELECT, function () { openDialog(); });
            it.submenu.addItem(open);
            rm.addItem(it);
        } catch (_) {}
    }
    function hideMenuItem() { try { var rm = root.menu.nativeMenu, it = rm.getItemByName("dmaUpdate"); if (it) rm.removeItem(it); } catch (_) {} }
    /* 0.5.0 (B33d section 5): "<name> (<commit, 8>)" from the installed stamp; the record's release when no stamp is
       installed; "unknown - ..." for DFS-97; "not installed" */
    function installedLabel(s) {
        var inst = installed(s), when = s && s.name && inst && s.name === inst.name && s.installedAt ? " \u00b7 " + String(s.installedAt).slice(0, 16).replace("T", " ") : "";
        if (inst && inst.from === "stamp") return inst.name + (inst.commit ? " (" + inst.commit.slice(0, 8) + ")" : "") + when;
        if (inst) return inst.name + (s.packVersion && s.packVersion !== s.name ? " (" + s.packVersion + ")" : "") + when;
        if (installedStamp && installedStamp.unreadable) return "unknown \u2014 " + STAMP_UNREADABLE;   // 0.5.1 (CR-F1-1)
        return unknownInstalled(s) ? "unknown \u2014 this DMA does not say which release it is" : "not installed";
    }
    var UNKNOWN_WARNING = "the installed release is unknown; this may be older than what you run";
    function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
    function btn(id, text, cls, off) { return '<button type="button" class="btn btn-sm ' + (cls || "btn-default") + '" id="' + id + '"' + (off ? " disabled" : "") + ">" + esc(text) + "</button> "; }
    /* 0.5.5 (CX, ADR 0118): the activity line - a turning ring while the updater works (a text ending in "…"), amber "Waiting:"
       when postponed, grey otherwise (a past check). The colours are the console's status colours (DMA_CX_KINDS). */
    var CX_CSS = "@keyframes dmauSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}";
    function statusLine(t) {
        t = String(t || ""); var doing = /…$/.test(t), waiting = /^waiting: /.test(t);
        var txt = waiting ? "Waiting: " + t.replace(/^waiting: /, "") : t;
        return '<p id="DMAU_msg" data-kind="' + (doing ? "doing" : waiting ? "game" : "") + '" style="color:' + (doing ? "#8cf" : waiting ? "#fc9" : "#aaa") + ';">'
             + (doing ? '<style>' + CX_CSS + '</style><span class="dma-busy" style="display:inline-block;width:10px;height:10px;border:2px solid #6af;border-top-color:transparent;border-radius:50%;vertical-align:middle;animation:dmauSpin 1s linear infinite"></span> ' : '')
             + esc(txt) + "</p>";
    }
    function render() {
        var $ = root.jQuery; if (!$ || typeof $ !== "function" || !$("#" + MODAL).length) return;
        var other = installsElsewhere();   // 0.5.9
        if (other) {
            $("#" + MODAL + " .modal-body").html('<div style="padding:4px 8px;color:#ddd;"><p>DMA is updated from your other island: <b>' + esc(other) + "</b>. An update there counts for this island too, after a restart.</p></div>");
            $("#" + MODAL + " .modal-footer").html('<button type="button" class="btn btn-default btn-sm" data-dismiss="modal">Close</button>');
            return;
        }
        var s = rec(), pub = s.published || latest, mode = updateMode(), pol = root.GCAF_PlayerPolicyInstance, o = s.open, h = '<div style="padding:4px 8px;color:#ddd;">';
        var idOf = pub && (pub.commit || pub.sha), rel = relation(s, pub), unk = !!pub && !installed(s) && unknownInstalled(s);   // 0.5.0 (B33d section 5)
        h += "<p>Installed: <b>" + esc(installedLabel(s)) + "</b><br>Latest: <b>" + esc(pub ? pub.name + (idOf ? " (" + String(idOf).slice(0, 8) + ")" : "") : "not checked yet") + "</b>";
        if (rel && !unk) h += ' <span style="color:' + (rel === "update available" ? "#8f8" : /rebuilt/.test(rel) ? "#fc6" : "#9c9") + ';">' + esc(rel) + "</span>";
        if (restartNeeded(s)) h += '<br><span style="color:#fc6;">Restart the client to use ' + esc(installed(s).name) + " (DMA runs " + esc(running().name) + ").</span>";
        if (unk) h += '<br><span style="color:#fc6;">' + esc(UNKNOWN_WARNING) + (UNKNOWN_MAY_INSTALL ? " - Install only if you want " + esc(pub.name) + "." : "") + "</span>";
        h += "<br>Update mode: " + (pol && typeof pol.requestChange === "function"
            ? '<select id="DMAU_mode">' + ["notify", "install", "off"].map(function (m) { return '<option value="' + m + '"' + (m === mode ? " selected" : "") + ">" + m + "</option>"; }).join("") + "</select>"
            : "<b>" + esc(mode) + "</b> (DMA is not installed yet)") + "</p>";
        var fl = pub && !o && isNew(s, pub) && (s.failed || []).filter(function (f) { return f.name === pub.name && f.sha === pub.sha; }).slice(-1)[0];
        if (fl) h += '<p style="color:#fc6;">The installation of ' + esc(pub.name) + " (case " + esc(fl.key) + ") ended " + esc(fl.how) + (mode === "install" ? "; it is not requested again by itself (R-REL-NOT-FAILED)" : "") + ". Use " + esc(installed(s) ? "Update" : "Install") + " to try it again.</p>";   // ADR 0113 section 4, review round 4 N2
        if (s.state === "committing" && s.pending && (s.pending.mixed || []).length) h += '<p style="color:#e88;"><b>The installed pack is mixed:</b> ' + esc(s.pending.mixed.slice(0, 8).join(", ")) + " could not be put back from " + esc(BACKUP_DIR + "\\" + (s.pending.stamp || "")) + ". DMA tries again every 5 minutes (tries: " + esc(s.pending.tries || 0) + "). Do not restart the client until it says the install was rolled back, or copy these files back from that folder by hand.</p>";   // 0.3.4 (CR-B33-2): the truth, shown
        Object.keys(s.keeping || {}).forEach(function (k) {   // 0.3.4 (CR-B33-4, ADR 0113 section 4); 0.4.0 (B33a): ending past its limit (ARS-33-14-LIMIT), or postponed on a means state
            var kp = s.keeping[k]; if (!kp) return;
            if (kp.ending) h += '<p style="color:#fc6;">Release keeping of ' + esc(kp.name) + " (case TK33 " + esc(k) + "): not kept within 3 min: " + esc(kp.ending.why) + "; it is revoked (ARS-33-14-LIMIT)" + (kp.refused ? " - the " + esc(kp.refused.act) + " was refused (" + esc(kp.refused.why) + "), taken up again on the next tick" : "") + "; asked again next period.</p>";
            else if (kp.refused) h += '<p style="color:#fc6;">Release keeping of ' + esc(kp.name) + " (case TK33 " + esc(k) + "): the " + esc(kp.refused.act) + " was refused (" + esc(kp.refused.why) + ")" + (meansOf(kp.refused.why) ? "; postponed: " + esc(MEANS_STATES[meansOf(kp.refused.why)]) + " (since " + esc(kp.refused.at) + "); DMA takes it up again every 5 minutes.</p>" : "; it is revoked past its limit at " + esc(hhmm(limitAt(kp.clock, TK33_MS, Date.now()))) + " (ARS-33-14-LIMIT.T1 R-REL-KEEP-LIMIT).</p>");   // 0.4.2 (R6)
        });
        if (o) h += '<p style="color:#fc6;">Installation ' + esc(o.kind + " " + (o.name || "")) + ": " + esc(stateOf("TK34", o.key) || "?") + (o.waiting ? " - postponed: " + esc(o.waiting.why) + " (since " + esc(o.waiting.since) + "; not counted in its 24 h)" : "") + (o.refused ? " - the " + esc(o.refused.act) + " was refused (" + esc(o.refused.why) + ")" : "") + (o.postponed ? " - postponed: " + esc(o.postponed.reason) : "") + "</p>";
        if ((s.kept || []).length) h += "<p>Your own files (kept by an update):<br>" + s.kept.map(function (n) {
            return '<label style="font-weight:normal;color:#ddd;"><input type="checkbox" class="dmau-keep" data-name="' + esc(n) + '" checked> keep my own ' + esc(n) + "</label>"; }).join("<br>") + "</p>";
        if (doneMsg) h += '<p style="color:#8f8;">' + esc(doneMsg) + (/ - nothing to do\.$/.test(doneMsg) && !restartNeeded(rec()) ? '' : '<br><b>Restart the client to use it.</b>') + '</p>';   // 0.5.6: no restart asked for a release that already runs
        Object.keys(unbooked).forEach(function (id) { var u = unbooked[id]; h += '<p style="color:#e88;">Not booked: the ' + esc(u.act) + " of " + esc(id) + " - the book did not take the act (its state: " + esc(u.sig) + ", " + esc(u.at) + "); it is not booked again until the book's state changes.</p>"; });   // 0.4.2 (R4)
        if (lastErr) h += '<p style="color:#e88;">' + esc(lastErr) + "</p>";
        h += statusLine(msg);   // 0.5.5 (CX): the activity line in the console's status colours
        if (notes) h += '<div style="max-height:220px;overflow-y:auto;border-top:1px solid #555;padding-top:4px;"><pre style="white-space:pre-wrap;color:#ccc;background:transparent;border:0;">' + esc(notes) + "</pre></div>";
        h += "</div>";
        $("#" + MODAL + " .modal-body").html(h);
        var canNew = pub && (isNew(s, pub) || (UNKNOWN_MAY_INSTALL && !installed(s) && unknownInstalled(s))), off = busy || !!o;   // 0.5.0 (B33d): Install on an unknown release is the player's click, never pre-selected
        $("#" + MODAL + " .modal-footer").html(btn("DMAU_check", "Check now", "", busy)
            + (root.DMA_Manual && typeof root.DMA_Manual.open === "function" ? btn("DMAU_manual", "Manual\u2026", "btn-info", false) : "")   // 0.5.8
            + (canNew ? btn("DMAU_go", installed(s) ? "Update" : "Install", installed(s) || !unknownInstalled(s) ? "btn-primary" : "btn-default", off) : "")
            + (s.lastInstall && s.lastInstall.prev ? btn("DMAU_restore", "Restore previous", "btn-warning", off) : "")
            + '<button type="button" class="btn btn-default btn-sm" data-dismiss="modal">Close</button>');
    }
    function loadNotes() {   // the release notes, shown in the dialog (a rendering of the published release's notes); 0.3.4 (CR-B33-8): through the transport
        var pub = rec().published; if (!pub || !relNameOk(pub.name)) return;
        transport.fetchNotes(pub, function (err, t) { if (!err && t != null) { notes = String(t).split(/\n## /).slice(0, 2).join("\n## ").slice(0, 6000); render(); } });
    }
    function openDialog() {
        var $ = root.jQuery; if (!$ || typeof root.Modal !== "function") return;
        var m = new root.Modal(MODAL, "DMA Update", false);
        m.create(); render(); m.show();
        if (installsElsewhere()) return;   // 0.5.9
        if (!rec().published) checkNow(); else { ensureStarted(); if (!notes) loadNotes(); }   // 0.3.4 (CR-B33-7)
    }
    function unticked() { var out = [], $ = root.jQuery; try { $("#" + MODAL + " .dmau-keep").each(function () { if (!this.checked) out.push(String($(this).data("name"))); }); } catch (_) {} return out; }
    function bind() {
        root.jQuery(root.document).off(".dmau")
            .on("click.dmau", "#DMAU_check", function () { doneMsg = ""; lastErr = ""; checkNow(); })
            .on("click.dmau", "#DMAU_manual", function () { try { root.DMA_Manual.open(); } catch (_) {} })   // 0.5.8
            .on("click.dmau", "#DMAU_go", function () { doneMsg = ""; lastErr = ""; ensureStarted(); click("update", unticked()); if (!notes) loadNotes(); })
            .on("click.dmau", "#DMAU_restore", function () { doneMsg = ""; lastErr = ""; ensureStarted(); click("restore", []); })
            .on("change.dmau", "#DMAU_mode", function () {   // the player's fact changes only through the policy (TK01, A3)
                try { var r = root.GCAF_PlayerPolicyInstance.requestChange("update.mode", String(root.jQuery(this).val())); if (r && r.fact === "dc") lastErr = "update mode not changed: " + r.reason; } catch (e) { lastErr = String(e); }
                if (ensureStarted() === null) tick(); render();   // 0.3.4 (CR-B33-7): startUp first
            });
    }
    var keeper = { watch: watch, watching: watching, switchOff: switchOff, offer: offer, click: click, isNew: isNew, updateMode: updateMode, startUp: startUp, tick: tick, open: openDialog, installPack: installPack };

    root.DMA_Updater = { version: VERSION, check: function () { return checkNow(); }, open: openDialog, source: SOURCE, registered: REGISTERED,
        _t: { sha256: sha256, sha256Text: sha256Text, utf8: utf8, parsePointer: parsePointer, parseLatest: parseLatest, parseSum: parseSum, pointerOf: pointerOf, isNew: isNew,
              crc32: crc32, zipEntries: zipEntries, zipRead: zipRead, looksDma: looksDma, unpack: unpack, planFiles: planFiles,
              installer: installer, keeper: keeper, transport: transport, scripts: scripts, readRecord: readRecord, writeRecord: writeRecord,
              readJsonFile: readJsonFile, stateOf: stateOf, agenda: installerTake, refusals: function () { return refusals.slice(); },
              status: function () { return { busy: busy, msg: msg, lastErr: lastErr, doneMsg: doneMsg }; }, statusLine: statusLine /* 0.5.5 */, reachedTarget: reachedTarget /* 0.5.6 */,
              useStep: function (fn) { step = fn; }, started: function () { return started; }, recoverCommit: recoverCommit, unsafe: function () { return unsafeSeen.slice(); },
              relNameOk: relNameOk, answerRevocations: answerRevocations, agendaBook: agendaBook, openInstallation: openInstallation, bookOpen: bookOpen,
              unbooked: function () { return JSON.parse(JSON.stringify(unbooked)); }, takeKeeping: takeKeeping, setOwnHold: setOwnHold, render: render,
              SAFE: SAFE, SELF: SELF, RECORD: RECORD, HOLD_FILE: HOLD_FILE, HOLD_BY: HOLD_BY, PERIOD_MS: PERIOD_MS, TK90_MS: TK90_MS, TK34_RUN_MS: TK34_RUN_MS, TK34_WAIT_MS: TK34_WAIT_MS,
              TK32_MS: TK32_MS, TK33_MS: TK33_MS, TK90_ANSWER_MS: TK90_ANSWER_MS, MEANS_STATES: MEANS_STATES, meansOf: meansOf, keptAccepted: keptAccepted, keptInRecord: keptInRecord,
              caseView: caseView, stampOk: stampOk, restoreIntegrity: restoreIntegrity, putBack: putBack, recordDown: function () { return recordDown; },
              /* 0.5.0 (B33d) */
              parseStamp: parseStamp, newer: newer, relOrdered: relOrdered, isoMs: isoMs, pointerWhy: pointerWhy, refreshStamp: refreshStamp,
              installed: function (s) { return installed(s === undefined ? rec() : s); }, unknownInstalled: function (s) { return unknownInstalled(s === undefined ? rec() : s); },
              available: function (s, pub) { s = s === undefined ? rec() : s; return isNew(s, pub === undefined ? s.published : pub); },
              relation: function (s, pub) { s = s === undefined ? rec() : s; return relation(s, pub === undefined ? s.published : pub); },
              running: running, restartNeeded: function (s) { return restartNeeded(s === undefined ? rec() : s); }, installedLabel: function (s) { return installedLabel(s === undefined ? rec() : s); },
              STAMP_FILE: STAMP_FILE, REL_ORDER: REL_ORDER, UNKNOWN_MAY_INSTALL: UNKNOWN_MAY_INSTALL, DMA_MARK: DMA_MARK, UNKNOWN_WARNING: UNKNOWN_WARNING } };
    if (!root.jQuery || !A()) return;   // not the client (tests)
    bind();
    try { if (typeof root.addToolsMenuItem === "function") root.addToolsMenuItem("DMA Update…", openDialog); } catch (_) {}
    setTimeout(function () { try { if (!installsElsewhere()) ensureStarted(); } catch (_) {} }, START_MS);
    setInterval(function () { try { if (!installsElsewhere() && ensureStarted() === null) tick(); } catch (_) {} }, TICK_MS);   // timer: session (the agenda and the 6 h period, kept to one by the reload guard)
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
