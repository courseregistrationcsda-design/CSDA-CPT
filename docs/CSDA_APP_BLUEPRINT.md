# CSDA Pricing Toolkit — Master Blueprint

**Application:** CSDA Pricing Toolkit (offline-capable pricing, enrollment, administration and academic system)
**Owner:** Cordillera School of Digital Arts, Inc. — Baguio City, Benguet, Philippines
**Version:** 3.0.0 release candidate
**Blueprint date:** 2026-10-29
**Source of truth commit:** `29ec84d` · tag `release-prep-3.0.0`
**Automated validation at time of writing:** 416 checks passed, 0 failed, 1 expected warning

> **Deployment status.** This build is *not* deployable. Administrator credential
> enforcement is intentionally disabled (`ADMIN_CREDENTIALS_DISABLED = true` in
> `app-shell.html`, and therefore in the built `index.html`). The release packager
> refuses to certify the build while that is true. See §12.

---

## 0. How to read this document

This is the single consolidated blueprint: what the app is, how it is built, every
rule it enforces, how staff operate it, how engineers change it safely, and how it
is released. It supersedes nothing — it ties the existing documents together:

| Document | Role |
|---|---|
| `docs/CSDA_APP_BLUEPRINT.md` | **This file.** Complete blueprint, rules and SOPs. |
| `docs/CSDA_VERSION3_COMPLETE_DOCUMENTATION.md` | Long-form product reference and scenario handbook. |
| `docs/APPLE_UI_SYSTEM.md` | Interaction, motion and material specification. |
| `docs/DEPLOYMENT.md` | Build, packaging, hosting, rollback. |
| `docs/testing/REGRESSION_CHECKLIST.md` | Manual test script, sections A–O. |
| `docs/privacy/DATA_RETENTION_PRIVACY.md` | Retention, access, incident handling. |
| `docs/privacy/SENSITIVE_DATA_REGISTER.md` | Field-level sensitive-data register. |
| `docs/planning/UI_UX_AUDIT_REPORT.md`, `IMPROVEMENT_TASKS.md` | Audit findings and backlog (T-001…T-703). |
| `guides/csda-general-administrative-guidelines.html` / `.pdf` | Staff-facing operating manual. |
| `guides/THEME_ARCHITECTURE.md`, `theme-tokens.json` | Colour system and tokens. |
| `RELEASE_NOTES.md` | Chronological change record. |
| `INPUT_INTAKE.md` | Pending-input log for the next cycle. |

---

## 1. What the application is

A **single-page, offline-first web application** that runs entirely in the browser
with no server, no account system and no network dependency. All institutional data
lives in the staff device's local storage; backups are encrypted files the school
holds itself.

It covers the school's full operating cycle:

1. **Catalogue and pricing** — 78 catalogue entries across 15 categories, with discounts, payment plans and quotations.
2. **Enrollment** — six-section form, age-aware terminology, consent, agreements, scheduling and payment plan.
3. **TESDA pathways** — a separate onboarding route for TESDA programmes with an applicant pool and reservation follow-up.
4. **Administration** — 27 destinations covering daily work, catalogue, operations and governance.
5. **Academics** — learner ledger, the approved grading controller and transcripts.
6. **Finance** — payment verification, refunds, balances, controlled trainer payroll.
7. **Facility** — Shared Service Facility rentals across 20 workstations.
8. **Governance** — documents with revisions, audit trail, encrypted backup/restore, embedded guidance.

### Operating modes

| Mode | Entry | Capability |
|---|---|---|
| **Launch chooser** | Shown on every launch | Choose Guest, Enroll or Admin. |
| **Guest / kiosk** | Launch chooser | Browse courses, open details, estimate regular-course quotes. **Cannot enroll.** |
| **Staff** | Launch chooser | Full enrollment and quotation. |
| **Administrator** | Admin button | Everything, behind a credential (currently bypassed for development). |
| **Installed app** | "Get app" | Goes straight to the native PWA installer; also a standalone single-file HTML download. |

---

## 2. Architecture

### 2.1 Runtime model

- **No framework, no bundler at runtime.** `app-shell.html` holds the shell, all CSS and the core application script; behaviour is split into classic `<script>` modules under `modules/` that share one global scope. Load order in `index.html` is therefore significant.
- **State** lives in a single global `DB` object plus transient UI state (`E` for the live enrollment, `aTab`, `editId`, filter variables).
- **Rendering** is string-template based: each view builds an HTML string and assigns it to a container, then handlers are attached by event delegation on `document`. There is no virtual DOM and no reactive binding — a change is followed by an explicit re-render call (`renderFeed()`, `renderAdmin()`, `renderEnroll()`).
- **Persistence** is `localStorage` under `csda_db`, written through `save()`.
- **One deployable file.** `npm run build` inlines all 26 modules into a generated `index.html` at the repository root — the only `index.html` in the project and the only file that needs to be published. It is never hand-edited, and `npm test` fails when it is stale against its sources.
- **Offline** is provided by `sw.js`, a precache service worker whose cache name is content-derived (`csda-toolkit-<hash>`), regenerated on every build so a new deployment always invalidates the old cache.

### 2.2 Module map

| Module | Lines | Responsibility |
|---|---:|---|
| `app-shell.html` | 4,547 | **Source shell** — full stylesheet, core app script, catalogue feed, modals, print area. Built into `index.html`. |
| `modules/data-store.js` | 1,591 | Defaults, catalogue, migrations, persistence, academic schema, student numbering. |
| `modules/enrollment.js` | 1,880 | Enrollment state, six-section form, validation, TESDA onboarding, quotes, documents. |
| `modules/admin-interface.js` | 1,456 | Admin navigation, catalogue editor, work queue, policies, configuration, guidelines. |
| `modules/domain-rules.js` | 536 | Pricing engine, calendar/holiday rules, session generation, QR, CSV. |
| `modules/academic-assessment.js` | 233 | Assessment workspace UI and transcript documents. |
| `modules/grading-controller.js` | 222 | **Approved grading rules.** Ratings, bands, eligibility, averages. |
| `modules/tesda-followup.js` | 113 | TESDA applicant pool, reservation rows, follow-up workflow. |
| `modules/lifecycle-audit.js` | 107 | Class lifecycle, Completion Audit, clearance gates, monitor. |
| `modules/backup-engine.js` | 88 | AES-GCM backup, integrity, merge, administrator credentials. |
| `modules/academic-ledger.js` | 49 | Learner track administration, Illustration assessment matrix. |
| `modules/apple-interface.js` | 47 | Adaptive Apple-style material and motion layer. |
| `modules/accessibility.js` | 36 | Focus trapping, keyboard semantics. |
| `modules/automation-payroll.js` | 33 | Finance automation, signatories, controlled payroll vouchers. |
| `modules/guide-search.js` | 32 | Local help index (17 topics), never transmitted. |
| `modules/notification-workflow.js` | 26 | Accountable follow-up records. |
| `modules/capacity-intelligence.js` | 19 | Seat, trainer and facility conflict intelligence. |
| `modules/institutional-document-center.js` | 18 | Document issuance, revisions, verification. |
| `modules/executive-intelligence.js` | 18 | Executive reporting. |
| `modules/curriculum-intelligence.js` | 15 | Curriculum completeness and readiness. |
| `modules/premium-interface.js` | 14 | Premium polish layer, hero/KPI components. |
| `modules/enrollment-realignment.js` | 13 | Dropout, cancellation, reactivation. |
| `modules/launch-mode.js` | 11 | Launch chooser and guest kiosk. |
| `modules/course-curriculum-v3.js` | 5 | Authoritative curriculum blueprint (20 coded programmes with modules and lessons). |
| `modules/course-intake-form.js` | 1 | The trainer submission form, base64, so it downloads offline. |
| `modules/course-intake.js` | 1 | Reads a filled submission form (.docx/.csv/.txt) and publishes the course. |
| `modules/layout-spacing-fix.js` | 2 | Global containment and spacing corrections. |

Three modules inject CSS at runtime *after* the inline stylesheet — `premium-interface.js`, `apple-interface.js`, `layout-spacing-fix.js`. Their rules win ties. This matters constantly (§8.2).

### 2.3 Build pipeline

**Source is `app-shell.html` + `modules/*.js`. The deployable is a single generated `index.html` at the repository root — never hand-edit it.**

```
npm run release
├── npm run build        tools/build-app.js
│      inline all 26 modules into index.html (no external src=)
│      stamp <meta name="application-build"> = hash of shell + modules + manifest
│      regenerate sw.js CACHE name and PRECACHE from the real deployed files
│      fail on orphan modules, missing modules or missing precache targets
├── npm run smoke        tools/smoke-test.js   460 static/semantic checks
│      includes build:check — fails if index.html is stale against its sources
└── npm run package      tools/release-package.js
       SHA-256 per deployed file + release manifest + blocker gate
```

Current output: `index.html` **1,168,793 bytes**, 26 modules inlined, build `75b8d78591e5ab55`; **12 deployed files, 1,772,078 bytes**, cache `csda-toolkit-751a0b20476e`.

Deployed set: `index.html`, `sw.js`, `manifest.webmanifest`, `favicon.ico`, `icons/` (6), `guides/` (2). Everything else — shell, modules, `tools/`, `docs/`, `demo/`, `usability/` — is repository-only and excluded by `.vercelignore`. `release/` holds only `CHECKSUMS.sha256` and `release-manifest.json` and is git-ignored.

---

## 3. Data model

### 3.1 Top-level `DB`

| Key | Contents |
|---|---|
| `items` | 78 catalogue entries: `id, code, c (category), n (name), price, sess, hrs, dur, trainer, kw, bundleable, hidden, modules[]`, optional `art`/`artFull`. |
| `cats` | 15 categories: foundation, concept, animation, graphic, hero, masterclass, tesda, weekend-concept, weekend-illustration, weekend-animation, weekend-graphic, weekend-pintura, summer-kiddos, summer-teens, ssf. |
| `promos` | Four discounts (§4.2). |
| `plans` | Three payment plans (§4.3). |
| `records` | Enrollment records (§3.2). |
| `trainers` | Individual trainer profiles. |
| `holidays` | One-off closures. |
| `rentals` | Facility sessions. |
| `units` | 20 workstations (`Unit 01`…`Unit 20`). |
| `audit` | Local action trail. |
| `documents` | Issued institutional documents with revisions. |
| `notifications` | Follow-up records. |
| `pay` | Payment channel configuration (bank, GCash, QR). |
| `cfg` | Institution and policy configuration (§3.3). |

### 3.2 Enrollment record

```
ref, savedAt, date, student_id,
student{name,dob,address,email,mobile,educ,provider,photo…},
guardian{…}                       // guardian for minors, emergency contact for adults
trainer{}, trainerAssignments[], courseTrainers{},
courses[], promos{}, plan, sched{dates,start,end,hrs,trainerIds},
notes, consent{}, agree{}, minorAtEnrolment,
payments[], baseline, totals{sub,net,pct,disc,…}, schedule[{l,p,amt,due}],
tesdaPathway, tesdaPathwayAt/By, tesdaFinancialStatus,
tesdaApplicationStatus, tesdaAcceptedAt, tesdaFollowup{…},
certification{}, gates{fees,portfolio,report,approved}, timeline_state,
realignments[], operationalHistory[], completionAuditChanges[],
academic{…}                        // §3.4
```

### 3.3 Configuration defaults (`DB.cfg`)

`late: 3` (% late fee) · `combine: false` (discounts do not stack) · `dur: 3` (hours per session) · `tstart: '13:00'` · `skipHolidays: true` · `capacityLimit: 40` · organisation name, sub-title and address · `signatories{registrar, academic, finance, admin}` · sequence counters.

### 3.4 Academic schema (`record.academic`)

```
enrolled_tracks[]  { course_id, course_code, course_title, hours,
                     hours_completed, grade, result, eval_date,
                     instructor, grade_status }
universal_tors[]   { course_id, metadata{course_code,course_title,course_track,
                                        assessment_date,trainer_assessor},
                     macro_ratings{skill_output,performance,knowledge},
                     chapters[{title, subtotal_weight, macro,
                               outcomes[{id,text,max,score}]}],
                     remarks_recommendations, overall_general_rating,
                     overall_result, status, finalized_at/by,
                     hours_completed, history[] }
illustration_assessment{…}          // legacy TESDA Illustration matrix
grading_controller_status, grading_rules_version,
gwa_computed, gwa_status, gpa_status,
total_hours_completed, total_hours_scheduled, academic_standing,
change_history[]
```

`grade_status` moves `pending_controller → in_assessment → finalized`.

### 3.5 Identifiers

| Identifier | Format | Rule |
|---|---|---|
| Enrollment reference | `CSDA-YYYYMMDD-<SITE>-NNNN` | Allocated at enrollment; upsert key for re-saves. |
| Student number | `CSDA-YYYY-<SITE>-NNNNN` | Permanent once allocated; sequence maintained per calendar year and reconciled against imported records. |
| Site code | 4 characters, `DB.cfg.siteId` | Generated once per installation from the cryptographic random source. It keeps two devices that enroll on the same day from issuing the same reference, so backups merge without collisions. Identifiers issued before the site code existed stay valid and are still recognised everywhere. |
| Document identity | `CSDA-<TYPE>-<REF>-R<rev>-<hash>` | Revision-aware; prior revision marked Superseded. |
| Payroll voucher | Sequential with fingerprint | Stale when the underlying finance snapshot changes. |
| Service-worker cache | `csda-toolkit-<12-hex>` | Content-derived at build. |

---

## 4. The rule book

These are the enforced institutional rules. Anything not listed here is not a rule —
it is behaviour, and may be changed.

### 4.1 Catalogue and quotation

- A quotation is the sum of selected item prices, then one discount percentage, then the payment-plan split.
- `combine` is **false**: discounts do not stack; the **largest eligible** discount applies. (A configuration exists to sum them; it is off and should stay off unless the school decides otherwise.)
- Discount percentage is capped at 100.
- A late fee of **3%** is computed and shown as `lateNet`/`lateAdd`; it is informational until charged.
- Hidden items never appear to guests or in quotes.
- A new course may be created by hand, by catalogue CSV, or from a **trainer submission form**: the trainer fills `docs/forms/CSDA-New-Course-Submission-Form.docx`, the office uploads it in Admin › Courses, and the course populates itself. A submission is never published automatically — required fields must be present, the category must match a real catalogue section, and the course is created **hidden** with an auto-assigned code until a person switches it on.

### 4.2 Discounts

| Discount | % | Kind | Rule |
|---|---:|---|---|
| Full Payment | 10 | fullpay | Only with the Full Payment plan, and never when every selected item is marked `nofull`. |
| Bundle (3+ courses) | 10 | bundle | Automatic at 3 or more courses. |
| Early Bird | 5 | manual | Enrolled before the cut-off. |
| Group of 3+ students | 5 | manual | Applies to each student in the cluster. |

**Short-course / workshop restriction.** An item flagged `nofull`, or whose name or
keywords contain "short course" or "workshop", may use **only** Group of 3+ and Early
Bird. Because a bundle is priced as one subtotal, a mixed bundle follows the stricter
rule, so a restricted item can never absorb a Full Payment or Bundle discount.

### 4.3 Payment plans

| Plan | Stages |
|---|---|
| Full Payment | 100% on enrolment. **The only plan that unlocks the Full Payment discount.** |
| Option 2 — Two-installment | 50% down payment, 50% after the 3rd session. |
| Option 3 — Three-stage | 50% down payment, 30% after the 3rd session, 20% on the second-to-last class. |

Any installment plan forfeits the Full Payment discount. Stage due dates are derived
from the generated session calendar (`stageDue`), not typed. The Full Payment discount is
matched by plan identity, so re-ordering or renaming the plans cannot move it to an
installment plan.

**Money is computed in whole centavos.** Prices, discounts and stage amounts are converted
to integer centavos, and the stages of an installment plan are allocated by largest
remainder: every stage is a whole centavo and the stages always sum to exactly the quoted
net. A record saved before this rule keeps its stored figures until it is next saved, at
which point the totals are recomputed.

### 4.4 Calendar and scheduling

- Default session length **3 hours**, default start **13:00**.
- **Sundays are never scheduled.**
- **Philippine holidays** are computed in code (fixed dates, Easter-derived movable feasts, last Monday of August) and skipped when `skipHolidays` is on; one-off closures (storms, suspensions, in-service days) are added in Admin → Holidays.
- Sessions are generated forward from the start date, skipping blocked days, until the course's session count is met.
- Multi-trainer courses split allocated hours equally (two trainers = 50/50) unless assignments say otherwise.
- Capacity is checked against `capacityLimit` (40) and against workstation and trainer conflicts.

### 4.5 Enrollment

Six sections, with a progress meter and per-section state (`todo` / `warn` / complete):
**Student → Emergency contact → Courses → Schedule → Payment → Agreements**, then Review.

- **Age-aware terminology.** For a minor the contact section is *Parent / Legal Guardian* and consent is mandatory; for an adult the same section is *Emergency contact*.
- Required: full name, course selection, schedule, plan, agreements; mandatory standard-payment fields apply when a payment is recorded.
- Educational attainment uses a fixed 10-level list.
- Re-saving an edited enrollment **upserts on the reference** — it never creates a duplicate.
- Guests may explore details and regular-course estimates but may not enroll.

### 4.6 TESDA pathways

TESDA courses never behave like regular courses.

- Selecting a TESDA course routes **straight to TESDA Onboarding**; the standard Course/Schedule/Quote/Payment UI is hidden.
- TESDA cards **never join quote bundles**.
- The applicant chooses **scholarship pooling** or **paid enrollment** up front.
- **Applicants must be at least 18.** Under-18 is auto-rejected at validation.
- Adults give an **emergency contact**, not a guardian.
- Required: full name including middle name, date of birth, complete address, valid email, contact number, emergency contact number, pathway choice, and the TESDA-specific agreements.
- Hours, training days and any published amount are **informational only** — never a quotation, payment request, scholarship award, confirmed schedule or assessment slot.
- Accepted applications enter the **applicant pool** and appear in TESDA Reservations.
- The review popup is printable as a clean composed document.

### 4.7 TESDA reservations and follow-up

- One compact row per application; the follow-up form unfolds only for the row being worked on.
- Statuses: Reserved → Contacted → Follow-up Required → Placed / Closed.
- **Dates are recorded from the calendar, never typed:**
  - *Reserved on* = acceptance stamp, else save stamp, else enrollment date.
  - *Last contact* = stamped when a contact method is saved.
  - *Next follow-up* = today + 7 days when left blank (cleared on placement).
  - *Placement date* = stamped when the status becomes Placed, which also requires a named cohort.
- Recording contact **does not send a message**; the app never transmits.

### 4.8 Payments, verification and refunds

- A payment is not cleared by being recorded: it must be **approved** after matching the bank, GCash or merchant portal, **and** carry a receipt image.
- Refunds require reference, exact amount, receipt and an explicit confirmation step.
- Overpayment creates a credit that must be refunded and reconciled before final clearance.
- Payment channels (bank, GCash, QR) are configured centrally and printed on documents.

### 4.9 Lifecycle and Completion Audit

- Timeline states: `scheduled → ongoing → done`, derived from the session calendar; a manual timeline override is allowed and is invalidated automatically when the schedule key changes.
- **Completion clearance gates**, all independent and all required:
  1. Enrollment active (not dropped or cancelled).
  2. Financial: zero balance, every transaction approved, every receipt attached, refunds reconciled.
  3. Academic portfolio: evidence recorded and confirmed.
  4. Trainer report: report recorded, competency result recorded, attendance complete, assigned trainer present, confirmation pressed.
- A competency result of NOT YET COMPETENT **does not** block administrative clearance; it is a professional assessment, not a gate. Results must never be changed to release a document.
- Material edits after certification invalidate the previous final clearance and are recorded with before/after values.

### 4.10 Grading controller 1.0 — approved 2026-10-28

The controller in `modules/grading-controller.js` is the **only** authority for
ratings, results and averages. Nothing it can compute may be typed.

**Rating.** Each course carries a universal TOR of chapters and assessed outcomes.
A chapter contributes `(points earned ÷ points possible) × its declared weight`;
the overall rating is the sum of chapter contributions.

**Validation.** Declared weights must total **100%** or finalization is blocked. A
chapter whose points do not equal its declared weight is flagged to the assessor.

**Passing line: 75.00%.**

| Track | Pass wording | Fail wording |
|---|---|---|
| `tesda` | COMPETENT | NOT YET COMPETENT |
| foundation / hero / masterclass / all others | PASSED | FAILED |

**Bands.** 95+ OUTSTANDING · 90+ VERY SATISFACTORY · 80+ SATISFACTORY · 75+ FAIR · below NEEDS IMPROVEMENT.

**Macro ratings** (skill and output, performance, knowledge) are **derived** from the
scores and cannot be typed. A chapter may be tagged to one domain, which then rates
from its own chapters; untagged assessments derive all three from the overall rating.

**Completed hours.** A learner must have completed at least **80% of a course's
scheduled training hours** before that course can be finalized. A 45-hour course
requires 36 hours; the shortfall is named in the blocker message.

**Average.** The transcript carries an **hours-weighted General Weighted Average** of
finalized course ratings. **CSDA does not issue a grade-point average.**

**Unscored means unscored.** A blank score is never treated as zero and blocks
finalization.

**Finalization requires:** every outcome scored · weights at 100% · assessment date ·
named trainer/assessor · hours eligibility. Finalizing and reopening are recorded by
name; reopening requires a reason. A learner transcript prints as **provisional**
until every enrolled course is finalized, then as an **official** Transcript of Records.

*Worked example (the approved reference case):* four chapters at 25% each scoring
22/25, 20/25, 22/25, 21/25 → 88%, 80%, 88%, 84% → **85.00% · SATISFACTORY · PASSED**,
all three macro ratings SATISFACTORY.

The legacy **Illustration institutional assessment** keeps its own approved weighted
matrix (Skill 50% / Performance 25% / Knowledge 25%, 80% = COMPETENT) and its own
printable TOR, alongside the general controller.

### 4.11 Documents

Seven institutional document types: Enrollment Form, Payment Summary, Clearance Form,
Completion Certificate, Provisional TOR, Illustration Assessment TOR, Payroll Voucher
— plus the course and learner transcripts from the grading controller and the TESDA
applicant review.

- Issuance is **eligibility-gated**; a blocked document explains why.
- Re-issuing creates a **new revision**, marks the prior revision Superseded, and records the reason, the person and a source fingerprint.
- Every printed document is a **composed document**, never a copy of the screen (§8.3).
- Signature blocks come from the configured signatories (Registrar, Academic Head, Finance Officer, Administrator).
- Footer on institutional output: **CORDILLERA SCHOOL OF DIGITAL ARTS, INC. 2026** — school name and year, no creator attribution.

### 4.12 Trainers and payroll

- Trainers are **individuals**, each with a profile; legacy combined names were split on migration, and a one-time approved reset cleared all trainer data and assignments.
- Each selected course may carry its own trainer; generated sessions inherit it.
- Payroll is **controlled**: a voucher is built from a finance snapshot with a fingerprint, finalized, approved, released and archived. A voucher whose snapshot has changed is marked **stale** and must be reissued rather than edited.

### 4.13 Facility (Shared Service Facility)

Twenty workstations with session rentals kept entirely separate from enrollments, a
split view (workstations left, contextual session panel right), conflict checking
against class schedules, and CSV export.

### 4.14 Notifications, follow-ups and realignment

- Reminders **identify work only**; they never approve, move, confirm, clear or issue anything.
- Thresholds are configurable (payment pending days, etc.).
- Dropout, cancellation and reactivation flow through the realignment workflow, which records the reason, the person and the operational history entry.

### 4.15 Backup, restore and audit

- Full backups are **encrypted with AES-GCM**, key derived with **PBKDF2-SHA-256 at 210,000 iterations** over a random salt.
- Integrity is verified per file on import; a failed hash stops the import.
- Import supports **Replace** and **Merge**; merge is key-aware so records are reconciled rather than duplicated. Merge reports every conflicting row instead of silently overwriting, keeps the **local** catalogue, promos, payment plans and audit trail when an imported row differs, and preserves the receiving device's site code.
- A backup derives **one** encryption key per archive and gives every encrypted value its own initialisation vector. Archives written before this change still restore.
- **There is no application-level file-size restriction on session ZIP imports.**
- Imported databases always pass through `migrateDB()` and the academic schema migration.
- The audit trail is a convenience record, not legal evidence; every significant action is logged with the staff name entered at sign-in. The live trail holds the most recent 500 entries; older entries move to an archive of up to 5,000 rather than being discarded, and both travel in the backup.
- A database that cannot be read is **quarantined** under a timestamped key instead of being replaced with defaults, so a corrupted file can still be recovered.

### 4.16 Administrator credentials

- The legacy shared password is rejected; a private passphrase of at least 12 characters with a letter and a number is required.
- A **one-time offline recovery key** is generated and shown once; recovery rotates it.
- Every successful access is recorded with the name of the person accessing.
- Failed attempts are throttled with an increasing delay and written to the audit trail. If the installation is still on the factory password, the administration screen says so until it is changed.
- **Currently bypassed for development.** Restoring enforcement is the last code change before release.

---

## 5. Design system

### 5.1 Foundations

- **Typography pairing:** Inter (`--font-ui`) and Roboto (`--font-data`) together; contrast comes from typeface, weight and size, not from decoration.
- **Colour:** semantic tokens in `theme-tokens.json` and the inline `:root` blocks — base/surface/card/inset, text primary/secondary/tertiary, brand `#7C3AED` (dark) / `#6D28D9` (light), success/warning/danger families, shadows and glass. Light and dark themes both meet WCAG AA for body text.
- **Materials:** adaptive translucent surfaces with `backdrop-filter`, degraded automatically under `prefers-reduced-transparency`.
- **Touch targets:** minimum 44×44 everywhere (`--ios-control-h`).

### 5.2 Control state matrix

Every interactive control exposes: **rest · hover · focus-visible (3px brand outline, 2–3px offset) · pressed (immediate pointer-down feedback) · selected (brand tint with a 3px left rail, `#4C1D95` light / `#F5F3FF` dark) · disabled (45% opacity, 35% grayscale, `not-allowed`)**. Selected navigation is also marked at group level so the current location reads at a glance.

### 5.3 Course cards (locked geometry)

```
--pc-track 280px · --pc-gap 20px · --pc-radius 16px · --pc-pad 16px · --pc-cap 360px
grid: repeat(auto-fill, minmax(var(--pc-track), 1fr)); align-items: stretch
columns: 4 ≥1201px · 3 1025–1200 · 2 768–1024 · 2 (14px gap) 640–767 · 1 centred ≤639
```

- Cards are **identical in size**, never stretch to full row width, and keep fixed equal gaps — the catalogue must stay dense enough for 77 courses.
- **There is no course artwork anywhere in the product** (removed 2026-11-25). The toolkit is a pricing, enrollment and compliance tool, not an image library. Cards, the expanded course view and the Course Editor carry no images, no generated tiles and no artwork editor; stored artwork is dropped when a saved database loads, returning that storage to the device.
- No cover art on the card face, no 3D flip, no spring motion on cards.
- Learn More has clearly visible hover, pressed and focus states. CTA copy is never renamed.
- The landing opening uses the approved 650 ms zero-bounce zoom; the Course Editor enters opacity-only with stable geometry and no zoom.

### 5.4 The containing-block law

> Any `transform`, `filter`, `backdrop-filter`, `will-change`, `perspective` or
> `contain` on an ancestor makes that ancestor the containing block for a
> `position: fixed` descendant.

This caused three separate bugs (card drop-shadow, hover lift, modal backdrop filter).
The standing rule: when a container may host a fixed overlay, clear **all six**
properties with `!important`, and anchor the veil to the viewport with
`inset: 0; width: 100vw; height: 100dvh; transform: none`. Clearing only `transform`
is never sufficient.

### 5.5 Motion

Calm, responsive, critically damped. Restrained spring response is permitted outside
course cards and the Course Editor. `prefers-reduced-motion` removes prolonged
movement and shimmer everywhere.

---

## 6. Standard operating procedures

### SOP-1 · Open the day
1. Launch the app, choose **Admin**, sign in with your own name.
2. Open **Today / Work Queue**. Work oldest-first: overdue reminders → pending payments → oldest Completion Audits → refunds → invalidated clearances → upcoming classes → backup status.
3. Open each item from its card so you land in the right workspace. Return and refresh.

### SOP-2 · Enroll a regular student
1. **Enroll** from the launch chooser (or Admin → Enrollments → new).
2. Student: full name, date of birth, educational attainment, contact. A minor switches the next section to Parent / Legal Guardian and requires consent.
3. Courses: select; the quote and eligible discounts update live. Confirm restricted short courses only receive Group/Early Bird.
4. Schedule: set the start date; sessions generate automatically skipping Sundays and holidays. Assign trainers per course if needed.
5. Payment: choose the plan; stage amounts and due dates derive from the calendar. Record payment details if money is being taken now.
6. Agreements: complete every required agreement.
7. Review, then save. The reference and student number are allocated; re-saving the same reference updates rather than duplicates.

### SOP-3 · Take a TESDA application
1. Select the TESDA course — the app goes straight to TESDA Onboarding.
2. Record the applicant: full name with middle name, date of birth (**18+**), complete address, email, contact number, emergency contact number.
3. Record the pathway: scholarship pooling or paid enrollment.
4. Complete the TESDA agreements, open **Confirm application details**, review, print if the applicant wants a copy, then accept.
5. The application enters the applicant pool and appears in **TESDA Reservations**.

### SOP-4 · Work the applicant pool
1. Admin → **TESDA Reservations**. Use the status tabs; watch the overdue count.
2. Expand a row. Reserved-on and waiting days are already recorded.
3. Contact the applicant, then record: status, contact method, result note, cohort if known.
4. Save. Contact, follow-up and placement dates are stamped for you.
5. To place: set **Placed** with a named cohort; the placement date is recorded and the follow-up date cleared.

### SOP-5 · Verify a payment
1. Admin → **Verify Payments**.
2. Match the transaction against the bank, GCash or merchant portal.
3. Attach the receipt image (camera capture is available).
4. Approve. Approval without a receipt is not financial clearance.

### SOP-6 · Assess a course and finalize a rating
1. Admin → **Academic Command Center** → open the learner.
2. Record **completed training hours** for the course; the eligibility badge must reach 80%.
3. Press **Start assessment**. Chapters and outcomes are seeded from the approved curriculum. Adjust titles, weights and outcomes if the delivered assessment differed; keep weights totalling 100%.
4. Enter a score for **every** outcome. Leave nothing blank.
5. Record the assessment date and the trainer/assessor.
6. Check the summary: overall rating, band, result, macro bands, and the blocker list.
7. Press **Finalize rating**. Print the course transcript if required.
8. To correct a finalized rating, press **Reopen for correction** and give a reason.

### SOP-7 · Issue a document
1. Admin → **Document Center** (or the record's own print actions).
2. Confirm eligibility; a blocked document names the missing gate.
3. Issue, then print or save as PDF. For a correction, re-issue with a reason — never edit and reprint silently; the old revision becomes Superseded.

### SOP-8 · Release trainer payroll
1. Admin → **Automation & Payroll**.
2. Review the finance snapshot and trainer hours.
3. Finalize the voucher, approve it, record the release, archive it.
4. If the snapshot changed, the voucher is **stale** — issue a new revision instead of editing.

### SOP-9 · Back up and restore
1. Admin → **Backup & Restore** → download a full encrypted backup. Store the password separately from the file.
2. Keep to the schedule in the retention policy; check the backup status card daily.
3. To restore: import the ZIP, choose **Replace** or **Merge**, and let integrity verification complete. If a file fails its hash, stop and investigate — do not force it.

### SOP-10 · End of a class cycle
1. Confirm the timeline reads **done**.
2. Clear the four completion gates (§4.9).
3. Finalize every course assessment (§SOP-6).
4. Issue the certificate and transcript.
5. Export the period's CSV/reports for the school's records.

### SOP-11 · Something looks wrong on a staff device
1. Reload once while connected so the service worker can update.
2. Check the version in the shell and the cache name; a stale cache explains most "old behaviour" reports.
3. If data looks wrong, do **not** import an unverified backup. Export the current state first, then investigate.
4. Record the symptom without personal data.

---

## 7. Governance, privacy and security

- **All records stay on the staff device.** No server, no analytics, no transmission. The help search runs locally.
- Access is by physical device control plus the Administrator credential; every access is attributed to a typed name.
- The sensitive-data register lists each collected field and its justification; collection beyond it requires a school decision.
- Retention, deletion and incident handling follow `docs/privacy/DATA_RETENTION_PRIVACY.md`, aligned to National Privacy Commission guidance.
- Backups are the only copies; they are encrypted, and the password is held separately.
- Audit entries are a management convenience, not legal evidence.

---

## 8. Engineering playbook

### 8.1 Conventions

- Classic scripts, `var`, function declarations, no modules/bundler at runtime. Keep the global surface intentional.
- Views return HTML strings; handlers are delegated on `document`. After mutating state, call the matching `render*()`.
- Call `save()` after any change that must persist; derived values may be recomputed on render without saving.
- Never introduce a dependency into the runtime. The three dev dependencies (clean-css, terser, puppeteer) are build/test only.

### 8.2 Hard-won rules (do not relearn these)

1. **Containing block.** See §5.4. Clear all six properties, never just `transform`.
2. **Never print by copying a live panel's `innerHTML`.** It drags dark surfaces, absolute layers and buttons onto the sheet. Compose a `.prev` or `.print-canvas` document; the print stylesheet only styles those.
3. **Late-injected CSS wins ties.** `premium-interface.js`, `apple-interface.js` and `layout-spacing-fix.js` load after the inline stylesheet. Check for an existing selector on the same element before adding a rule, and delete superseded blocks rather than layering new ones.
4. **Template closer counts matter.** An unbalanced `</div>` in `renderFeed()` silently destroys the grid. `feedStructure()` in the smoke test catches it — run `npm test` after any template change.
5. **Edit dense modules with indexed splices.** For `enrollment.js`, `admin-interface.js` and similar, use anchored Python splices with occurrence assertions, then `node --check`. Avoid fuzzy replacements.
6. **Smoke regexes must not span string-concatenation breaks.** Match a substring that lives inside one literal.
7. **Copy and token names are test surface.** Changing user-facing copy or a CSS token breaks `tools/smoke-test.js` — update the assertion in the same change.
8. **No rendering engine in the sandbox.** Prove layout by executing templates in Node and by cascade analysis; never assume from reading CSS.
9. **`npm ci --ignore-scripts` before any build** — ephemeral environments lose `clean-css`.
10. **Never run `npm audit fix --force`.** The findings are in Puppeteer's dev-only tree.
11. **Never invent academic values.** If a rule is not approved, block the action and say why.

### 8.3 Printing

Every printable composes a dedicated document: `.prev` for reports and reviews,
`.print-canvas .tor-layout` for transcripts. Print CSS hides the app chrome
(`.adminside`, buttons, save state), flattens shadows, forces white backgrounds, and
avoids breaking cards across pages.

### 8.4 Adding a feature safely

1. Read the relevant rules in §4 and confirm nothing contradicts them.
2. Implement in a module; add the `<script src="modules/…">` tag in `app-shell.html`. Do **not** touch `sw.js` — `npm run build` regenerates its cache name and precache list, and refuses to build a module the shell never loads.
3. Add smoke checks in the same change — one per behavioural guarantee.
4. `node --check` each edited module, run `npm test`, validate CSS with clean-css if the stylesheet changed.
5. Exercise new render paths in a Node harness (stub `esc`, `DB`, `document`) and assert valid tag nesting.
6. `npm run build`, update `RELEASE_NOTES.md`, commit with a descriptive message.

---

## 9. Quality gates

| Gate | Tool | Status |
|---|---|---|
| Static/semantic checks | `npm run smoke` — 416 checks | Passing |
| Browser interaction | `npm run smoke:browser` | **Not run** — Chromium runtime libraries unavailable in the build sandbox |
| Manual regression | `docs/testing/REGRESSION_CHECKLIST.md` sections A–O | Sections M, N, O added for the latest work |
| Performance baseline | `npm run baseline` | Re-run when the payload intentionally changes |
| Release certification | `npm run package` | Blocked by the credential bypass, by design |

The smoke suite covers the shell, catalogue, pricing, enrollment and TESDA rules,
scheduling, payments, lifecycle gates, documents, payroll, backup, accessibility
affordances, the design-system tokens and states, card geometry and markup balance,
the grading controller's rules and arithmetic, and the release tooling itself.

---

## 10. Release and deployment

1. `npm ci --ignore-scripts`
2. `npm run release` → smoke, build, package.
3. Confirm `release/release-manifest.json` reports `"state": "deployable"` with an empty `blockers` array.
4. Verify delivered files: `sha256sum -c release/CHECKSUMS.sha256` from the project root.
5. Tag the release against that commit; file `packageSha256` with the deployment record.
6. Deploy via Vercel (`vercel.json` is authoritative: no build command — the committed `index.html` is served directly, output directory the project root filtered by `.vercelignore`, immutable caching for `icons/`, revalidation for `index.html`, `manifest.webmanifest`, `sw.js`; security headers `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self), microphone=(), geolocation=()`).
7. Post-deployment: run the validation list in `docs/DEPLOYMENT.md` with synthetic data only.
8. Rollback by promoting the previous Vercel deployment, then reload once while connected so the service worker activates the older cache.

**Release blockers the packager enforces:** the credential bypass, a version mismatch
across `package.json` / `manifest.webmanifest` / the `application-version` meta tag,
and a missing service-worker cache name.

---

## 11. Build history

104 commits. Grouped by phase:

| Phase | Work |
|---|---|
| **Foundation (to 2.0.0, 2026-10-08)** | Pricing engine, quotations, payment plans, six-section enrollment, trainer allocation, payment verification, SSF rentals, lifecycle monitoring, Completion Audit, documents, encrypted backup/restore, embedded guidance, camera capture, offline/PWA, semantic theming. |
| **Catalogue V3 (10-21 → 10-22)** | Course icon matrix, compact grouped tiles, contrast guarantees, unique geometric logos. |
| **Stages 1–9 (10-27)** | Academic ledger, curriculum intelligence and production curricula, finance automation and signatories, controlled payroll ledger, notification workflow, capacity intelligence, enrollment realignment, TESDA pathways and reservation follow-up, executive intelligence, document center, premium interface polish, guest kiosk, creative artwork. |
| **Documentation and spacing (10-27 → 10-28)** | Complete documentation, redesigned guidelines, layout containment, theme readability, vertical rhythm, five-student finance simulation. |
| **TESDA onboarding (10-28)** | Redesigned applicant onboarding; TESDA courses routed directly to onboarding. |
| **Interface overhaul (10-28)** | Apple-style adaptive system, guidelines table of contents, control-state system, V3.5 → V3.7 card rebuilds, locked geometry, grid repair, frosted artwork, CTA states, viewport-anchored popups, Course Editor reordering. |
| **Operational polish (10-28)** | Clean TESDA print document, centred detail veils, compact reservation rows with automatic dates, collapsible admin navigation. |
| **Academics (10-28)** | **Grading controller 1.0** with assessment workspace and transcripts. |
| **Release prep (10-29)** | 3.0.0 metadata, checksum packaging with blocker gate, documentation pass. |

Protected points: `v2.0.0`, `checkpoint-ui-2026-10-28`, `release-prep-3.0.0`.

---

## 12. Open items before production

| # | Item | Owner |
|---|---|---|
| 1 | **Re-enable Administrator credential enforcement** and verify setup + recovery flows | Engineering, on the school's word |
| 2 | Re-run `npm run release`; confirm `deployable` | Engineering |
| 3 | `npm run smoke:browser` on a machine with Chrome runtime libraries | Engineering |
| 4 | Print verification of every document on a real printer/PDF | Admin + Engineering |
| 5 | PWA/offline audit: install, offline launch, cache rollover | Engineering |
| 6 | Backup migration certification: Replace **and** Merge, large ZIP, pre-controller backup upgrade (now includes `universal_tors`) | Admin + Engineering |
| 7 | Real-device responsive pass: cards, reservations, grading workspace | Engineering |
| 8 | One real assessment end-to-end with an assessor (UAT) | Academic Head |
| 9 | Tag `v3.0.0`, file checksums with the deployment record | Engineering |
| 10 | Optional: moderated usability sessions (T-701), refreshed performance baseline | School |
| 11 | Regression checklist **section P** (backend hardening) on a real device: storage ceiling, centavo schedules, print cleanup, quarantine recovery, offline install, merge conflicts | Engineering |

**Known constraints.** No part of this build has yet been exercised in a real browser
session — items 3, 8 and 11 are the main residual risk. The 2026-10-29 backend audit
(`docs/audits/BACKEND_AUDIT_2026-10-29.md`) closed all 35 findings in code, each covered
by an automated assertion, but the storage, print, offline and merge fixes are exactly the
kind that must also be confirmed on real hardware. `npm audit` reports findings in
Puppeteer's development-only tree, which is never shipped.

---

## 13. Appendices

### A. Commands

| Command | Purpose |
|---|---|
| `npm ci --ignore-scripts` | Install from the lockfile |
| `npm run smoke` | 460 static, syntax, asset and semantic checks (includes build freshness) |
| `npm run smoke:browser` | Optional Puppeteer interaction and responsive checks |
| `npm run baseline` | Payload and compression measurements |
| `npm run inventory` | Embedded-asset inventory |
| `npm run build` | Inline every module into the deployable `index.html`; regenerate `sw.js` |
| `npm run build:check` | Fail if `index.html` is stale against its sources |
| `npm run package` | SHA-256 checksums, release manifest, blocker gate |
| `npm run release` | Build → smoke → package |

### B. Key function index

| Area | Entry points |
|---|---|
| Pricing | `quote()`, `quoteEnrollment()`, `isShortCourseOrWorkshop()`, `shortPromoAllowed()` |
| Calendar | `genSessions()`, `phHolidays()`, `isBlockedDay()`, `stageDue()`, `nextSessionAfter()` |
| Catalogue | `renderFeed()`, `itemById()`, `adminCourses()`, `courseArtEditorHTML()` |
| Enrollment | `blankEnroll()`, `renderEnroll()`, `enrollPreview()`, `saveRecord()`, `ENROLL_TABS` |
| TESDA | `tesdaSelected()`, `tesdaSpecialPathway()`, `tesdaOnboardingMissing()`, `tesdaReviewPopup()`, `tesdaReviewPrintHTML()` |
| Reservations | `adminTesdaFollowups()`, `tesdaReservationRow()`, `tesdaReservationBody()`, `saveTesdaFollowup()` |
| Grading | `GRADING_RULES`, `computeUniversalTor()`, `gradingHoursEligibility()`, `finalizeUniversalTor()`, `reopenUniversalTor()`, `gradingRecordSummary()` |
| Transcripts | `academicAssessmentWorkspace()`, `courseTORHTML()`, `finalTORHTML()`, `generatePrintableIllustrationTOR()` |
| Lifecycle | `lifecycleOf()`, `TIMELINE_SCHEDULED/ONGOING/DONE`, completion-clearance rendering |
| Documents | `INSTITUTION_DOC_TYPES`, `issueInstitutionDocument()`, `documentEligibility()` |
| Payroll | `payrollSnapshot()`, `finalizePayrollVoucher()`, `approvePayrollVoucher()`, `csdaSignatories()` |
| Backup | `encryptFullBackup()`, `decryptFullBackup()`, `applySecureBackup()`, `mergeBackupData()` |
| Admin shell | `renderAdmin()`, `adminNavGroupOpen()`, `enhanceCustomControls()` |

### C. Glossary

**Applicant pool** — accepted TESDA applications awaiting cohort placement.
**Chapter** — a weighted block of assessed outcomes inside a course assessment.
**GWA** — General Weighted Average; hours-weighted mean of finalized course ratings.
**Macro rating** — derived band for skill and output, performance, or knowledge.
**Pathway** — a TESDA applicant's choice of scholarship pooling or paid enrollment.
**Pooling** — scholarship-pooling pathway; fees deferred pending an award.
**Realignment** — a recorded dropout, cancellation or reactivation.
**Stale voucher** — a payroll voucher whose finance snapshot has since changed.
**Track** — a learner's enrolled course row in the academic ledger; also the course family (foundation / hero / masterclass / tesda) used for result wording.
**Universal TOR** — the per-course assessment record in the approved schema.

---

**CORDILLERA SCHOOL OF DIGITAL ARTS, INC. 2026**
