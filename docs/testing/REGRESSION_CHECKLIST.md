# CSDA Pricing Toolkit — Regression Checklist

Run the automated check first:

```bash
npm run smoke
```

Then complete the manual sections affected by the change. Record the browser, viewport, result, and any evidence.

## Test record

- Date:
- Build/cache version:
- Tester:
- Browser and version:
- Device/OS:
- Viewport:
- Change under test:

Use **Pass**, **Fail**, **Blocked**, or **Not applicable**.

---

## A. Application shell

- [ ] Splash shows the CSDA logo and transparent CPT artwork correctly.
- [ ] Splash exits and reveals the catalogue.
- [ ] Header, search, theme, fullscreen, Get app, and Admin controls render.
- [ ] No visible broken images or missing icons.
- [ ] No unexpected horizontal page scrolling.
- [ ] No uncaught JavaScript errors appear in the browser console.

## B. Search and catalogue

- [ ] Category directory renders with counts.
- [ ] Search by a course-name term filters the feed.
- [ ] Search by a lesson/module term returns a relevant result.
- [ ] Clear-search button restores the full catalogue.
- [ ] `/` focuses search when no modal is open.
- [ ] Category filters switch the visible feed correctly.
- [ ] Hidden courses/categories remain hidden outside Admin.

## C. Course outline and quotation

- [ ] Clicking a course opens one focused detail panel.
- [ ] Source card is not duplicated behind the focused panel.
- [ ] Backdrop blur covers the catalogue.
- [ ] Detail panel stays inside the viewport at the current screen size.
- [ ] Resizing/orientation change keeps the open panel usable.
- [ ] Closing runs the panel exit and source-card return animation.
- [ ] Close button, outside click, and Escape behave as designed.
- [ ] Proceed to details opens the correct quotation.
- [ ] Adding/removing courses updates subtotal and net payable.
- [ ] Bundle and discount rules produce expected totals.
- [ ] Payment-plan comparison updates correctly.

## D. Adult enrollment

- [ ] Enroll Student opens a fresh form.
- [ ] Student details persist when moving between tabs.
- [ ] Emergency-contact details persist between tabs.
- [ ] Course add/remove updates pricing.
- [ ] Assigned-trainer selection and custom trainer fields work.
- [ ] Schedule is generated from the selected course hours.
- [ ] Payment plan and due dates update from the schedule.
- [ ] Privacy Policy and Terms can be accepted independently.
- [ ] Missing requirements block review with a useful message.
- [ ] Review generates the correct client document.
- [ ] Save record stores the enrollment.
- [ ] Finalize generates print output and trainer handoff when applicable.

## E. Minor enrollment and consent

- [ ] A date of birth under 18 activates parental consent requirements.
- [ ] Guardian name, relationship, and mobile are required.
- [ ] Consent declarations and electronic signature are initially unchecked.
- [ ] Review/save/finalize remain blocked until consent is complete.
- [ ] Completed consent appears in the generated document.

## F. Scheduling

- [ ] Every-other-day schedule is generated correctly.
- [ ] Sundays are excluded.
- [ ] Saturday choice is respected when regenerating.
- [ ] Configured holidays are skipped when enabled.
- [ ] Date nudge controls move only the selected session.
- [ ] Removing a session adds a replacement at the end.
- [ ] Restoring a removed date rebuilds the schedule.
- [ ] Changing session duration preserves total contact hours.
- [ ] Date-range courses show start/end instead of a session grid.

## G. Payments and verification

- [ ] Recording a payment updates paid and remaining balances.
- [ ] Removing a payment restores the previous balance.
- [ ] Payment stages reconcile correctly after course changes.
- [ ] Credit balances are labeled as credits, not amounts due.
- [ ] Receipt-image size validation works.
- [ ] Pending, Approved, Flagged, and Suspended states render correctly.
- [ ] Re-uploading flagged proof returns it to Pending.
- [ ] Printed totals agree with on-screen totals.

## H. Administration

- [ ] Admin opens and password gate works.
- [ ] Course create, edit, hide, show, and delete work.
- [ ] Category edit/hide/show works.
- [ ] Promo and payment-plan changes save correctly.
- [ ] Trainer add/edit/delete works.
- [ ] Enrollment search, open, edit, print, and protected delete work.
- [ ] Payment verification actions are recorded.
- [ ] CSV template/export/import works.
- [ ] JSON export/import restores catalogue and records.
- [ ] Reset restores defaults while preserving saved enrollments.

## I. Facility rental

- [ ] Facility Rental opens and lists workstations.
- [ ] A session can start with user and equipment details.
- [ ] Timer survives a page reload.
- [ ] Time can be added and corrected.
- [ ] Session can be closed with the correct prorated amount.
- [ ] Rental slip prints correctly.
- [ ] Rental CSV downloads correctly.
- [ ] An active workstation cannot be withdrawn.

## J. Install, offline, and backup

- [ ] Manifest, service worker, favicon, and icons return HTTP 200.
- [ ] Hosted app offers installation where supported.
- [ ] Download app file produces a clean standalone copy.
- [ ] Standalone copy boots without a network connection.
- [ ] Downloaded launcher and icon use the CPT artwork.
- [ ] Export/import instructions accurately describe local-only storage.

## K. Responsive viewports

Test the relevant flow at:

- [ ] 320 × 568
- [ ] 390 × 844
- [ ] 768 × 1024
- [ ] 1280 × 720
- [ ] 1440 × 900
- [ ] 1920 × 1080
- [ ] 2560 × 1440

At each applicable size confirm:

- [ ] No clipped modal or hidden primary action.
- [ ] No unintended page-level horizontal overflow.
- [ ] Focused course panel remains visible and scrollable.
- [ ] Mobile bottom sheets stay inside the dynamic viewport.
- [ ] Sticky actions do not cover required content.

## L. Accessibility and preferences

- [ ] Full applicable flow is keyboard operable.
- [ ] Visible focus is never lost behind an overlay.
- [ ] Focus returns to the launch control after closing.
- [ ] Screen reader announces modal/status changes.
- [ ] Light and dark themes retain readable contrast.
- [ ] Reduced-motion mode removes prolonged movement and shimmer.
- [ ] Browser zoom at 200% does not hide required actions.

## M. Catalogue cards and detail panels

- [ ] Cards are identical in size with equal gaps, and 4/3/2/1 columns appear at the expected widths.
- [ ] A card with uploaded artwork is the same size as one without; the artwork reads as a blurred frosted backdrop and the text stays readable.
- [ ] Learn More shows clear hover, pressed and focus states.
- [ ] A card opened from the bottom of a long scroll opens centred in the window and stays centred while scrolling.
- [ ] Course Editor opens with no zoom, shows no artwork explainer, and places the artwork editor last.

## N. TESDA reservations and admin navigation

- [ ] TESDA Reservations lists one compact row per application with status, reference, programme and dates.
- [ ] A row expands in place, keeps typed values when collapsed and re-opened, and Expand all / Collapse all work.
- [ ] Reservation date is filled automatically from the record and cannot be typed.
- [ ] Saving a follow-up stamps the contact date, stamps a placement date on Placed, and sets a seven-day follow-up date when the field is blank.
- [ ] Filter tabs show counts and the overdue count appears when a follow-up date has passed.
- [ ] Sidebar groups collapse and expand, the current page's group is open on arrival, and the sidebar scrolls independently.
- [ ] On a phone the sidebar becomes a horizontal strip with every item reachable.

## O. Grading controller and transcripts

- [ ] Academic Command Center shows tracks, finalized count, General Weighted Average and completed hours.
- [ ] Start assessment seeds chapters and outcomes from the approved curriculum with every score blank.
- [ ] Chapter subtotals, the overall rating and the macro bands update as scores are entered.
- [ ] Weights that do not total 100% block finalization; a chapter whose points differ from its weight is flagged.
- [ ] An unscored outcome blocks finalization and is never treated as zero.
- [ ] Completed hours below 80% of scheduled hours block finalization with the exact shortfall named.
- [ ] A finalized rating shows the correct wording: COMPETENT / NOT YET COMPETENT for TESDA, PASSED / FAILED elsewhere, at the 75.00% line.
- [ ] Reopening a finalized rating requires a reason and is recorded by name in the assessment history and audit log.
- [ ] The learner transcript prints as provisional until every enrolled course is finalized, then as an official TOR with the General Weighted Average and no GPA figure.
- [ ] Printed transcripts are black on white with no application surfaces, overlays or buttons.

## P. Backend hardening (2026-10-29 audit)

- [ ] Filling the browser storage quota raises the storage alarm and no save reports success while the write is being refused.
- [ ] A photo, course artwork or refund attachment uploaded at full camera resolution is stored downscaled, and a file above the ceiling is refused with a clear message.
- [ ] A corrupted database is quarantined under a timestamped key, the recovery notice appears, and the original data is still exportable afterwards.
- [ ] Reordering the payment plans does not change which plan the Full Payment discount applies to.
- [ ] Every instalment schedule sums exactly to the quoted net amount, to the centavo, with no stage off by one centavo.
- [ ] Printing leaves no print document behind: the screen returns to normal after printing and after cancelling the print dialog.
- [ ] A course or learner name beginning with `=`, `+`, `-` or `@` is inert when the exported CSV is opened in a spreadsheet, and the same value re-imports unchanged from a backup.
- [ ] Two installations issue different enrollment references and student numbers for records created the same day; a merge of their backups produces no collision.
- [ ] Installing offline caches only files the build produced; the installed app opens with no network and no cache entry fails to fetch.
- [ ] A failed or redirected page response is never kept as the offline shell.
- [ ] Guest mode hides restricted catalogue entries and blocks enrollment, and signing in as staff on the same device restores the full catalogue.
- [ ] A large encrypted backup exports and imports in seconds, and an archive written by the previous version still restores.
- [ ] A wrong administrator password is throttled with an increasing delay, logged in the audit trail, and the default password prompts a change.
- [ ] Merge import reports every conflicting row, keeps local catalogue pricing and the local audit trail, and preserves this device's site code.
- [ ] The work queue asks for this year's proclaimed holidays until they are confirmed, then stops asking.
- [ ] Audit entries beyond the live window are retained in the archive rather than discarded.
- [ ] A second tab writing to the database is detected and reported in the first tab.
- [ ] An interrupted enrollment can be recovered from the saved draft after a reload.

## Q. Course intake and the artwork removal (2026-11-25)

- [ ] No course card, expanded course view, Course Editor or Admin list shows any artwork, upload control or image placeholder.
- [ ] Opening a database saved by an earlier version removes the stored artwork, logs it once in the audit trail, and leaves every other field intact.
- [ ] Card size, spacing and the 4/3/2/1 breakpoints are unchanged after the artwork removal.
- [ ] Admin › Courses offers the submission form; the downloaded .docx opens in Word and prints cleanly.
- [ ] A trainer-filled .docx uploads and fills in title, category, tuition, hours, sessions, modules and lessons without retyping.
- [ ] A form with a missing required field is refused, naming each missing field, and publishes nothing.
- [ ] A category that matches no catalogue section is refused and lists the valid sections.
- [ ] A published submission appears hidden, with a free course code, and only becomes visible when switched on.
- [ ] Sessions x hours-per-session disagreeing with total hours raises a warning but does not block.
- [ ] A .csv or .txt copy of the same answers is accepted when a trainer has no Word.
- [ ] Discarding a submission leaves the catalogue untouched.

## Exit criteria

A change is ready only when:

1. `npm run smoke` passes.
2. All affected manual checks pass.
3. Any skipped check has a documented reason.
4. No unrelated critical flow regresses.
5. The performance baseline is updated only when the production payload intentionally changes.
6. For a release build, `npm run release` completes and `release/release-manifest.json` reports `state: "deployable"` with no blockers.
7. Section P passes on a real device before any release that touches storage, money, printing, backup or the service worker.
