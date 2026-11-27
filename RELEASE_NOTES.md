# CSDA Pricing Toolkit 3.0.0

**Version:** 3.0.0 (release candidate)  
**Status:** Feature complete and release-prepared. **Not deployable yet** — Administrator credential enforcement is still disabled (`ADMIN_CREDENTIALS_DISABLED` in `index.html`) and must be restored, and the real-device verification pass (browser smoke, print, offline/PWA, backup migration) is outstanding.

Version 3.0.0 adds the TESDA pathways and applicant pool, the Guest Course Explorer, the 77-course catalogue with the Apple-style interface overhaul, and the approved grading controller 1.0. Section-by-section notes for this cycle are appended at the end of this file, newest last.

---

## 2.0.0 baseline

**Release date:** 2026-10-08  
**Status:** Superseded by 3.0.0

## Release scope

Version 2.0.0 consolidates the completed pricing, enrollment, trainer allocation, payment verification, Shared Service Facility, lifecycle monitoring, Completion Audit, document, backup/restore, embedded guidance, camera, offline/PWA, and semantic theme work into one supported baseline.

## Current operational highlights

- Six-step enrollment with age-aware contact terminology and private student-record photos.
- Immediate trainer assignment per selected course, equal multi-trainer allocation, and editable generated sessions.
- Payment and refund evidence capture through upload or the embedded camera.
- Shared Service Facility workstation rental at ₱80 per hour, pro-rated by actual minutes.
- Completion Audit with independent financial, academic, trainer, status, and final Admin gates.
- Password-protected complete-session ZIP backup and previewed Replace/Merge restore.
- Embedded General Administrative Guidelines PDF with an optional secondary searchable guide.
- Responsive semantic light/dark themes using versioned design tokens.
- Hosted PWA and self-contained offline artifact generated from the same source.

## Version 3 Stage 2 curriculum intelligence

- **Admin → Catalogue → Curriculum Readiness** now calculates completeness across all 76 instructional courses without inventing missing content.
- Four readiness states distinguish Draft, Operationally Complete, Academic Review Required, and Ready for Publication. Publication readiness requires complete structured fields plus explicit Academic approval.
- Course Admin now supports learning outcomes, prerequisites, required software, required materials, assessment methods, certificate/competency outcome, and academic publication status.
- Curriculum governance exports a complete CSV and a signatory-ready Print/Save PDF report showing percentage, readiness, and exact missing fields per course.
- Learn More surfaces approved structured curriculum details when present; blank fields remain hidden from the public course view but visible as missing in Governance.

## Version 3 production curriculum catalogue

- The supplied production blueprint now populates all **76 instructional courses** with verified title, published faculty attribution, price, contact hours, sessions, duration, description, delivery format where supplied, structured modules, and lesson/hour roadmaps.
- The catalogue now contains **78 active records**: 76 instructional courses plus the two DTI Shared Service Facility entries. WCA07 Commercial Splash Art Production is the new instructional addition supplied by the Version 3 blueprint.
- Saved catalogues migrate to `csda-course-catalogue-v3`; pending, ungraded Academic Ledger tracks synchronize course identity, title, and hours without rewriting graded historical rows.
- Lead Faculty and Delivery Format are visible in Learn More and editable in Admin Course management. Published faculty teams remain curriculum attribution and do not silently recreate trainer profiles or operational assignments after the approved trainer reset.

## Post-2.0 catalogue enhancement

- Course cards now use compact square tiles in a four-column desktop grid. A complete 78-entry Version 3 icon matrix assigns every active course and DTI facility service its own high-vibrancy gradient and unique seeded geometric logo, extending the uploaded 66-logo visual grammar for full catalogue coverage.
- Guaranteed dark frosted title/detail plates, earlier long-title breakpoints, compact action rows, and mobile-specific type scales prevent curriculum names from clipping or becoming unreadable over any bright artwork.
- Course code, title, hours/sessions, price, and an explicit **Learn More** control form the landing-card hierarchy; details open only through that control.
- Generated art replaces legacy landing-card artwork by default. Admin can upload a new replacement at any time.
- Course artwork accepts JPG, PNG, or WebP without app-level file-size or quality ceilings. The original-quality source, lossless square framing, and editor positioning data are retained for offline use and protected backup.
- Shared controls, panels, status surfaces, and administrative cards receive the same soft-edged, floating-shadow treatment.

## Version 3 Stage 6 enrollment realignment

- Dropped, Cancelled, and reactivated enrollment status changes now create a named, timestamped realignment case covering seat occupancy, academic status, finance, payroll, notifications, and document eligibility.
- Dropped/Cancelled records immediately release capacity and are excluded from Stage 5 occupancy; reactivation requires a fresh capacity check.
- Financial history remains immutable while the realignment snapshot identifies net fees, approved collections, remaining balance, and credit/refund review exposure.
- Academic status synchronizes to dropout, cancelled, or active without inventing grades or GPA. Document issuance is blocked and stale clearance is invalidated for non-active records.
- Existing payroll vouchers become Superseded because enrollment status is part of the payroll fingerprint; prior releases remain preserved for reconciliation.
- **Admin → Operations → Enrollment Realignment** provides an oldest-first review queue, resolution record, CSV, Print/Save PDF, and protected `enrollment_realignments.csv` backup.

## Version 3 Stage 5 capacity and schedule intelligence

- **Admin → Operations → Capacity & Conflicts** now calculates exact concurrent occupancy from each session date, start time, and end time against the configurable 40-seat creator-space ceiling.
- Active learner enrollments and facility users count toward occupancy; Dropped and Cancelled enrollments are excluded.
- The engine reports peak occupancy by date/time, over-capacity periods, same-trainer overlaps, and duplicate workstation bookings with exact affected references.
- Enrollment finalization performs a preflight schedule check. Conflicts block silent finalization and require a named, timestamped override reason tied to the exact schedule fingerprint; schedule changes invalidate stale overrides.
- Capacity reporting supports exact From/To dates, CSV, Print/Save PDF, and configured signatories. Protected schedule backups retain capacity overrides.

## Version 3 Stage 4 notification and follow-up workflow

- **Admin → Daily Work → Follow-ups** now maintains local, auditable communication records without pretending to send external SMS, email, calls, or Messenger messages.
- Automatic, duplicate-safe triggers cover regular-course balances one session before completion, completed classes with unpaid balances, pending payment verification, assessment, trainer report, portfolio, refund, and certificate-ready follow-ups.
- Records progress through Queued, Prepared, Sent, Acknowledged, Follow-up Required, Resolved, and Cancelled states with named, timestamped history.
- Recipient routing defaults to Guardian for minors and Learner for adults, while remaining editable for authorized Emergency Contact handling.
- Sent, acknowledgment, and follow-up states enforce method/delivery, response, and follow-up-date evidence respectively; promise-to-pay dates and operational notes are retained.
- Today / Work Queue now includes an Open Follow-ups briefing card, and protected normalized backups include `notifications.csv`.

## Version 3 Stage 3 controlled payroll release

- Trainer vouchers now progress through Draft, Finalized, Approved, Partially Released, Released, Superseded, and Cancelled states.
- Finalized vouchers store a financial/trainer fingerprint. Any later change to net fees, approved collections, or assigned trainers marks the voucher Superseded and requires a new revision before approval or payout.
- Payroll releases require date, method, unique transaction reference, positive amount, and payout proof. The engine blocks releases above the approved-cash-payable balance and blocks cancellation after money has been released.
- Partial releases retain allocations across all assigned trainers, remaining liability, named Admin attribution, and trainer/representative acknowledgment. Recorded reversals require a reason and recovery/return proof and preserve the original release history.
- Consolidated payroll reporting supports exact From/To dates, trainer and enrollment detail, expected/payable/released/remaining totals, CSV, and Print/Save PDF.
- Protected normalized backups now include encrypted payroll voucher and release tables in addition to the full encrypted session.

## Finance automation and signatories staging

- Regular-course enrollments with an outstanding approved-payment balance enter the Balance Notification Queue on the second-to-last scheduled session and remain visible until settled or manually marked notified.
- Every enrollment receives a live trainer compensation computation immediately: the expected pool is 30% of the net enrollment total, while the currently payable pool is 30% of approved cash collected, capped at the expected amount.
- All assigned trainers participate equally in the 30% pool regardless of primary or co-teacher designation. Missing trainer assignments hold allocation rather than silently assigning it.
- Admin can print a separate **ADMIN COPY** payroll draft and finalize a revisioned Trainer Payroll Voucher. Fee, payment, or delivery-team changes require a new revision.
- Registrar, Academic Head, Finance Officer, and Administrator names/titles are configurable under Governance → Signatories and are reused by applicable TORs, certificates, clearance documents, payroll vouchers, and printed reports.

## Deployment blocker

> **Administrator credential enforcement is temporarily disabled for development.** Set `ADMIN_CREDENTIALS_DISABLED` to `false`, verify named sign-in and protected actions, and rerun the full release checks before any deployment.

## Version 3 academic architecture staging

- The new **Admin → Academic Ledger** workspace searches learners by name, Student ID, enrollment reference, course, or instructor and opens a permanent per-learner track view.
- Finalized enrollment courses now seed academic tracks automatically without overwriting existing ledger rows. Course code, title, hours, instructor, and evaluation date remain attached to the learner record.
- Instructor and evaluation-date corrections create named, timestamped academic change-history entries.
- A clearly marked **Provisional Transcript of Records** can be printed with configurable Academic Head and Registrar signatories. Grades, completed hours, and GPA display as Pending because the institutional grading controller is still being finalized; the app does not infer or certify them.
- Phase 1 academic records now include stable institutional Student IDs, isolated academic track arrays, clearance gates, and an Illustration Institutional Assessment matrix.
- Illustration NC II Completion Audits provide the complete 50% Skill and Output, 25% Performance, and 25% Knowledge rubric with validated 0–100 ratings.
- The assessment engine calculates weighted subtotals and a final binary result: COMPETENT at 80% or above, otherwise NOT YET COMPETENT.
- A monochrome, print-ready Illustration Transcript of Records includes criterion ratings, weighted scores, final result, remarks, assessor, verifier, and Student ID.

## Governance reporting and installation update

- **Get app** now proceeds directly to the browser-owned installation prompt. It no longer opens the installation window or offers separate launcher/logo downloads.
- Governance now includes **Reports & Analytics**, with custom dates plus monthly, quarterly, calendar-year, and configurable fiscal-year reporting.
- Management reporting summarizes enrolled, active, finished, dropped, and cancelled records, top courses, monthly trends, trainer performance, and class-level detail.
- Reports can be distributed through Print/Save PDF or detailed CSV export.
- TESDA Outcomes is now a core analytics section for the five TESDA-category courses, covering enrollees, active learners, graduates/finishers, drops, cancellations, assessment status, competency outcomes, completion rate, and competency rate.
- TESDA figures have dedicated PDF/CSV outputs and are also included in the combined management outputs.
- The trainer directory and all existing trainer assignments are intentionally cleared once during migration for a fresh operational start. The pre-change checkpoint preserves the prior state.
- Import Session ZIP no longer enforces a 50 MB application limit; complete offline archives are accepted subject only to browser and device capabilities.
- Successful Replace or Merge restoration now presents a confirmation popup proving that integrity verification, decryption, schema adaptation, and implementation completed, with recognized record counts and backup metadata.

## Compatibility and migration

- Existing browser records are migrated in place when the app opens.
- Existing facility sessions retain the rate stored when they began; new sessions use ₱80/hour.
- Receiving-installation Administrator credentials are preserved during session ZIP restore.
- Before upgrading a production device, download and verify a complete session ZIP.

## Verification baseline

The release must pass `npm test`, `npm run build`, and `git diff --check`. Browser/device acceptance remains required for camera permissions, printing, PDF embedding, installation, and touch interaction.

## Archived history

Pre-2.0 implementation and phase reports are preserved under:

`reports/archive/pre-v2.0.0/`

## TESDA Enrollment Pathways
- Added mutually exclusive Standard Paid, Pooling, and Scholarship pathways for the five TESDA courses.
- Pooling creates a complete applicant record while deferring schedule and payment until cohort placement; fees are not waived.
- Scholarship creates a complete enrollment with a 100% fee waiver, zero payable balance, deferred scheduling, and prominent scholarship labeling.
- Special pathways lock the selected TESDA course and disable trainer, schedule, discount, payment-plan, and transaction inputs while keeping applicant details, agreements, review, record creation, PDF output, backups, and analytics active.
- TESDA management reports and CSV exports now identify the enrollment pathway.

## TESDA follow-up filter
- Admin Enrollments now filters All TESDA, TESDA Standard Paid, Pooling/Reserved, and Scholarship/Reserved students for focused follow-up.
- Enrollment cards identify TESDA pathway and reservation state.
- Download shown (CSV) exports the active search/filter result with TESDA pathway and reservation-status columns.

## TESDA reservation follow-up workflow
- Added Admin → Daily Work → TESDA Reservations for Pooling and Scholarship applicants.
- Staff can record contact method/result, next follow-up date, cohort/batch, reservation state, placement, closure, and immutable named history.
- Placement requires a cohort; focused CSV export supports handoff and outreach.

## Version 3 Stage 7 Executive Reports and Decision Intelligence
- Added period-over-period decision intelligence using equal-length comparison windows and exact custom, month, quarter, calendar-year, and fiscal-year periods.
- Added gross revenue, discounts, net enrollment value, approved collections, outstanding-balance aging, refund exposure, payroll liability/released/remaining, completion, TESDA, demand, workload, seat-utilization, dropout/cancellation reason, and assessment-backlog indicators.
- Added management highlights and dedicated Executive, Finance, Academic, and Operations CSV/PDF outputs.
- General grading, completed-hours eligibility, and GPA remain explicitly pending the approved grading controller and are never estimated.

## Version 3 Stage 8 Institutional Document Center
- Added a centralized Governance document dashboard for learner and institutional documents.
- Supports controlled enrollment forms, payment summaries, clearance forms, completion certificates, provisional TORs, Illustration Assessment TORs, payroll vouchers, TESDA reports, management and executive reports, and facility reports.
- Every issued learner document receives a unique verification identity, revision number, source fingerprint, named issuer, issue time, and supersession chain.
- Reissue requires a reason; prior revisions remain in the document register as Superseded. Printing warns when the source record changed after issue.
- Final general TOR remains visibly pending the approved grading controller; grades, completed hours, and GPA are not estimated.

## Version 3 Stage 9 Premium Interface Polish
- Added the Academic Command Center, definitive consolidated learner profiles, an executive dashboard header, and a daily operational briefing.
- Added calm device-local save-state indicators, refined empty/loading treatments, consistent soft-surface styling, responsive Admin navigation, tablet/mobile grids, and touch-friendly controls.
- Added print-specific surface cleanup, stronger keyboard focus visibility, comprehensive reduced-motion fallbacks, and responsive accessibility refinements.
- Preserved visible grading-controller, completed-hours, and GPA pending states throughout academic and learner views.

## Daily Guest / Admin launch experience
- Every app launch now begins with a Guest or Admin choice.
- Guest mode provides a curated kiosk with 77 cards: all 76 current instructional courses plus the Digital Entertainment Exchange hourly facility card, including search, category browsing, Learn More, and quote estimates while hiding enrollment, facility rental, Admin, and institutional records.
- Each Guest entry randomly spotlights and opens one instructional course; the featured course changes on the next Guest launch.
- A visible Exit Guest and restart control reloads the app and returns to the launch choice.
- Stage 10 remains deferred and will be completed together with grading-controller and other pre-deployment requirements.

## Creative 77-card artwork collection
- Added a unique seeded vector composition for each of the 76 instructional courses plus the Digital Entertainment Exchange hourly card.
- Every generated cover combines curriculum-specific iconography with its own geometric field, placement, rotation, monogram, and color treatment; custom uploaded artwork remains untouched and lossless.
- Pointer users may now open course details by clicking anywhere on the front of a card. Learn More remains visible and keyboard accessible.

## Complete documentation and redesigned in-app guidelines
- Rebuilt the General Administrative Guidelines as a polished, responsive, searchable manual with a structured table of contents, scenario matrix, print layout, and mobile reading experience.
- Added complete Version 3 product, operations, data, control, troubleshooting, privacy, backup, document, TESDA, finance, academic, payroll, kiosk, and pre-deployment documentation.
- Replaced the cluttered in-app guideline stack with a focused documentation hub: quick local Guide Search, interactive manual, PDF download, and complete Markdown documentation download.
- Regenerated the detailed offline PDF and synchronized the guide with Stages 1–9, the 77-card Guest kiosk, and the explicit Stage 10/grading hold.

## Layout spacing and containment correction
- Added consistent interior padding around top-level quote, Admin, rental, course-editor, and enrollment panels so controls no longer sit against or over container borders.
- Removed overlapping sticky section-title geometry, negative tab offsets, and narrow-layout grid overflow.
- Added strict min-width containment for grid children, fields, cards, tables, QR content, plan rows, unit grids, and modal bodies.
- Improved tablet/mobile panel gutters, two-column small-screen workstation cards, wrapping controls, and print-safe spacing resets.

## Theme readability adjustment
- Increased light-theme secondary and tertiary text contrast across navigation, labels, help text, placeholders, metadata, and inactive controls.
- Strengthened light-theme border separation and neutral controls without changing semantic theme colors.
- Added explicit high-contrast Admin sidebar text, section labels, hover states, and placeholder opacity.
- Improved dark-theme secondary/tertiary readability while preserving the established navy and violet visual system.

## Vertical spacing rhythm correction
- Added a consistent vertical rhythm between sequential Admin notices, warnings, cards, forms, and bordered sections.
- Inline zero-margin notices can no longer collapse into the next panel.
- Added safe scroll spacing for Admin alerts, notes, analytics panels, and major content cards.

## Five-student finance simulation
- Added five fictional, reusable demo enrollments spanning foundational, HERO, and weekend offerings; adult and minor onboarding; solo and multi-course paths; and multiple trainers.
- Covered approved and pending payments, installment balances, completion, certification, dropping, seat release, overpayment, refund blocking, and preserved financial history.
- Added a same-origin demo loader/remover and linked HTML, PDF, CSV, and JSON artifacts from Reports & Analytics.
- Kept general grades, completed hours, and GPA pending the unfinished grading controller.

## TESDA onboarding redesign
- Replaced the standard quote/course/schedule/payment tab flow with a dedicated TESDA Onboarding interface whenever a TESDA course is selected.
- Added upfront Scholarship Pooling or Paid Enrollment selection; the paid pathway records interest without collecting payment.
- Added mandatory full name with middle name, date of birth, address, email, contact number, and emergency contact number.
- Added automatic under-18 rejection, TESDA-specific agreements, printable review, applicant acceptance, and applicant-pool filing.
- Course amount, hours, and training days are informational only and are not presented as a quote.
- Expanded TESDA applicant follow-up to include both pooling and paid-pathway applications.

## Direct TESDA onboarding entry
- TESDA course cards now replace pricing with a TESDA label and use a single “Proceed to TESDA Onboarding” action.
- TESDA courses cannot open the Quote & Payment modal or be added to another course quote.
- Direct quote calls for a TESDA course are defensively redirected into TESDA Onboarding.
- Guest mode continues to allow course exploration but hides the enrollment action.

## Adaptive Apple-style interface system
- Added a complete interface specification covering motion, materials, typography, spacing, touch ergonomics, edge states, and restraint rules.
- Added immediate pointer-down feedback and interruptible release behavior to controls outside course cards and the Course Editor.
- Added 44 × 44 minimum targets, adaptive translucent materials with opaque accessibility fallbacks, grouped segmented controls, and mobile sheet geometry.
- Preserved the approved zero-bounce course-card behavior and opacity-only Course Editor entry while allowing restrained spring response for other controls and sheets.

## General Administrative Guidelines — structured reading layout
- Replaced the stacked guideline panels with a single ordered page: hero, numbered table of contents, and five labelled sections.
- Added a Contents card with jump navigation (`data-guidejump`) that scrolls to Documentation files, Help search, Chapter directory, Full manual, and Pre-deployment status; honours Reduced Motion.
- Documentation downloads are now three equal cards instead of a dense button row.
- Guide Search no longer dumps five expanded topics on load. It shows suggestion chips, and results are collapsed accordions opened on demand.
- All eight chapters now use one consistent numbered grid instead of two different card styles.
- Embedded manual sits in a bordered frame with its own "Open in new tab" action.
- Stage 10 hold is restated as a labelled status section with an itemised list.

## Control state system
- Added one shared state model for every interactive control: rest, hover, focus-visible, pressed, selected (current) and disabled.
- Admin sidebar: the current page now uses a brand-tinted fill, a matching border, a 3 px left accent rail and heavier weight instead of a flat dark block; hover shows a short rail preview.
- The sidebar group containing the current page is tinted and its label turns brand-coloured, so the section is identifiable without reading every item.
- Tab and segmented rows share the same selected treatment as the sidebar.
- Guidelines table of contents marks the last jumped section as current and briefly rings the target section.
- Buttons gained consistent focus rings, pressed feedback, an `aria-pressed` selected state and a clear disabled state.
- Added prefers-contrast and Reduced Motion fallbacks; light and dark selected text keep WCAG AA contrast.

## V3.5.0 premium course-card recreation
- Course cards moved from square full-bleed tiles to a portrait (3:4.2) shell with a solid perimeter, 30 px squircle corners and layered ambient shadows.
- Top plate holds the artwork inside its own 22 px squircle; the bottom block is an opaque typography panel.
- Added a matte taupe category capsule at the top left of the plate and a solid black circular action node at the top right.
- Title is left-aligned bold charcoal with the course code right-aligned in slate; hours/sessions and price sit on a second meta line.
- Call to action is a full-width charcoal gradient pill; existing labels were kept, so regular cards still read "Learn More" and TESDA keeps "Proceed to TESDA Onboarding".
- Shell adapts to the dark theme (deep slate shell, light call-to-action) instead of forcing stark white.
- Motion constraints unchanged: no card spring, no 3D flip, approved zero-bounce opening retained; Reduced Motion disables the remaining hover transitions.

## Course-card geometry lock and label fixes
- Locked the approved card geometry behind named tokens (`--pc-ratio:3/4.2`, `--pc-radius:30px`, `--pc-plate-radius:22px`, `--pc-pad:11px`) with a do-not-change note. Card size is unchanged.
- Category capsule now shows the short segment of the category name (for example "Foundation" rather than a truncated "Regular Cours…"), with the full name on hover and an ellipsis only as a last resort.
- Hours and sessions no longer wrap onto a second line with a leading separator; the meta row stays on one line and the price never shrinks.

## V3.6 compact artwork-free course wall
- Removed all generated and uploaded artwork from the course cards; the front face now starts from a blank slate.
- Cards are compact and auto-fill at a 216 px minimum column (160 px on small screens), so the full 77-course catalogue reads as a dense wall instead of a tall gallery.
- New structure, modelled on the supplied ticket layout: category + course code label row, course title, a two-stop dashed metric rule for hours and sessions, three fact cells (investment, per hour, lessons) and the charcoal call-to-action pill.
- TESDA cards show "TESDA" under Program with no hourly rate, preserving the no-quote rule.
- The artwork systems remain intact for the expanded course view and Admin tools; only the card face changed.
- Card height is now content-driven, with locked tokens `--pc-min`, `--pc-radius` and `--pc-pad`.

## Square course tiles and Inter/Roboto pairing
- Course cards are square again (1:1) and capped at 276 px, so a card can never stretch across a row even if a layout falls back to a single column.
- Removed the dead full-bleed artwork stylesheet that was still forcing white figures on the artwork-free card, which made the price invisible.
- Deleted the conflicting legacy column rules; the grid now auto-fills 224 px square tiles with a 16 px gutter and 14 px interior padding, so tiles breathe instead of looking stacked.
- Card body distributes its rows evenly, and long course names clamp to three lines instead of pushing the layout.
- Type pairing: Inter carries course names and the call to action; Roboto carries category, course code, hours, sessions and all figures, with tabular numerals.

## V3.7 course track array
- Each category container is now an explicit grid shell (`pcards course-group-grid`): `repeat(auto-fill, minmax(280px, 1fr))`, 20 px gutters, `align-items:stretch`, full width, 16 px top margin.
- Added hard column steps on top of auto-fill so the array can never collapse to a single stretched column: 4 columns above 1200 px, 3 from 1025-1200 px, 2 from 768-1024 px, 2 from 640-767 px, and 1 centred column below 640 px.
- Card shells are uniform: flex column, `justify-content:space-between`, `height:100%`, 16 px radius, 16 px padding, 1 px palette border and a 0 1px 3px shadow, so every Learn More action sits flush at the base of its track.
- Metrics moved into a `card-metric-block` micro-grid: two equal columns, 12 px gaps, dashed divider above, with Hours, Sessions, Lessons and Per hour paired and Investment spanning the full width as the emphasised figure.
- Colours now derive entirely from the application palette (`--card`, `--line`, `--line2`, `--txt`, `--ter`, `--acc`), so light and dark themes both hold AA; the call to action uses the app accent and the investment figure lightens in dark mode.

## Course grid root-cause fix
- Found and fixed the real defect behind the uneven catalogue: the card template closed one `</div>` too many, which ended the category grid after the first card. Every later card was emitted as a sibling of the grid, so it sized itself to its own content and inherited no gutter.
- The front face now closes only itself; the rendered feed is balanced and every card is a direct child of its grid, so widths, heights and the 20 px gutters are identical.
- Added two structural regression checks that render the real feed template, verify the markup is perfectly balanced, and assert that every card is a direct child of its category grid.
- Removed the desktop width cap so cards fill their track evenly; the cap now applies only to the single-column view below 640 px.

## Frosted artwork, visible button states, anchored popups
- Uploaded course artwork now renders on the card face as a heavily blurred frosted backdrop (26 px blur, 1.3x scale, 60% opacity) behind a palette-tinted glass veil with its own backdrop blur, so text keeps full contrast. No sharp cover art is drawn.
- Reduced Transparency replaces the glass with an opaque surface.
- Fixed the detail popup drifting with the page: the card carried a `filter`, and a filtered ancestor becomes the containing block for `position:fixed`, which anchored the panel to the card. Depth is now carried by `box-shadow` on the shell, and filters are explicitly cleared while a card is open, so the popup stays centred in the window during scrolling.
- The card call to action now has clearly visible hover and pressed states: a lighter accent gradient with an accent-tinted glow on hover, and a darker, flattened state on press.
- Cards also respond on hover with an accent-tinted border and a deeper shadow.

## Glass backdrop no longer changes card size
- Fixed the artwork layer being laid out in flow: an older rule, `.pc .pcfront>*{position:relative}`, outranked `.pcglass{position:absolute}`, so the blurred image rendered as a block and stretched the card taller.
- That legacy rule now excludes the glass layer, and the glass rules are qualified so nothing earlier can outrank them.
- The frosted artwork is fully out of flow, pinned to the card bounds, and cards keep exactly the same size whether or not artwork is applied.

## Detail panel always opens centred
- Fixed the popup opening off-centre and only snapping to the middle after scrolling. The new card hover rule, `.pc:not(.ghost):hover{transform:translateY(-2px)}`, had equal specificity to the older `.pc.flipped:hover{transform:none}` but appeared later, so it won. The pointer is still over the card at the moment of the click, so the lift transform survived and became the containing block for the `position:fixed` panel, anchoring it to the card; moving the pointer away during scrolling released it.
- The hover lift is now excluded while a card is open or closing, and the open state hard-clears every property that can create a containing block: transform, filter, backdrop-filter, will-change, perspective, contain and transitions.
- Detail panels now appear centred in the window immediately, from any scroll position and any card in the grid.

## Course editor ordering
- Removed the artwork explainer paragraph from the Course Editor; the section heading is enough.
- Moved the square artwork editor to the bottom of the editor, after course details, curriculum intelligence and modules, so the form opens on the course facts instead of the image stage.

## TESDA review: centred panel and clean print
- Fixed the TESDA confirmation panel opening off screen. The enrollment modal carries a transform, and the Apple interface layer adds a backdrop filter to every modal; both make the modal the containing block for the `position:fixed` detail veil, so the panel centred itself inside the modal instead of the window. Any modal hosting a detail veil or the Course Editor now clears transform, filter, backdrop-filter, will-change, perspective and contain, and the veil itself is pinned to the viewport with `inset:0` and no transform of its own.
- Print review no longer copies the on-screen panel, which dragged dark theme surfaces, overlapping layers and the close and action buttons onto the sheet.
- Added `tesdaReviewPrintHTML()`: a composed document with the standard printed header, applicant and application tables, the accepted declaration, the informational-only limits and the report signature block.

## Compact TESDA reservations and collapsible admin navigation
- TESDA Reservations now lists one compact row per application: status dot, applicant, reference, pathway, programme, reservation date and the next follow-up date. The old card printed every form control for every applicant, so two reservations filled the screen.
- Opening a row unfolds the follow-up form in place; the form is built only for rows that are opened, so a large applicant pool stays light. Expand all and Collapse all are available, and the filter tabs now carry counts.
- Reservation dates are taken from the calendar automatically (acceptance stamp, then save stamp, then enrollment date) and are shown read-only with the number of days waiting. Contact dates, placement dates and a seven-day next-follow-up date are stamped on save instead of being typed.
- Admin sidebar groups are collapsible. The group holding the current page is open by default and manual toggles are remembered for the session; the sidebar scrolls independently and still expands into a horizontal strip on phones.

## Grading controller 1.0
- The institutional grading controller is approved and active. `modules/grading-controller.js` is the only authority for ratings, results and averages; the workspace and every printed transcript read from it.
- Course ratings are chapter-weighted: each chapter contributes its points earned divided by its points possible, multiplied by its declared weight. Weights must total 100% before a rating can be finalized, and a chapter whose points do not match its own weight is flagged.
- Passing line 75.00%. TESDA tracks print COMPETENT / NOT YET COMPETENT; every other track prints PASSED / FAILED. Bands: 95 OUTSTANDING, 90 VERY SATISFACTORY, 80 SATISFACTORY, 75 FAIR, below NEEDS IMPROVEMENT.
- The three macro ratings are derived from the scores and cannot be typed. A chapter can be tagged to one domain; untagged assessments derive all three from the overall rating.
- A learner must have completed at least 80% of a course's scheduled training hours before that course can be finalized. Completed hours are recorded per course and drive the eligibility badge.
- The transcript carries an hours-weighted General Weighted Average. CSDA issues no grade-point average, and every remaining "GPA pending" message has been replaced.
- New assessment workspace in Academic Command Center: per-course rows with eligibility and status, an editor whose chapters and outcomes are seeded from the approved curriculum, live chapter subtotals, derived macro bands, and a blocker list that states exactly what prevents finalization.
- Finalizing and reopening a rating is audited by name, with a reason recorded on reopening. An unscored outcome stays unscored and is never treated as zero.
- Documents: a per-course transcript, and a learner transcript that prints as provisional until every enrolled course is finalized, then as an official Transcript of Records.

## Release preparation for 3.0.0
- Version metadata moved to `3.0.0` across `package.json`, `manifest.webmanifest`, the `application-version` meta tag, the README and the intake log, with a smoke check that keeps all three in agreement.
- Added `tools/release-package.js` (`npm run package`, or `npm run release` for smoke + build + package). It writes `release/hosted/CHECKSUMS.sha256` in standard `sha256sum` format and `release/hosted/release-manifest.json` holding the version, state, commit, tree cleanliness, service-worker cache name, file count, total bytes, a single `packageSha256` over the whole package, and any release blockers.
- The packager refuses to certify a build that still carries a release blocker and exits non-zero: the development credential bypass, a version mismatch between the package, manifest and meta tag, or a missing cache name. `--allow-blockers` records a blocked release candidate for internal review only.
- Credential enforcement is deliberately still disabled, so the current package reports `release-candidate (blocked)`. Restoring it is the last code change before the release build.
- Deployment guide gained a packaging and checksum section, an explicit list of outstanding release work, and post-deployment checks for the frosted cards, centred panels, collapsible navigation, automatic reservation dates, the grading controller and clean printing.
- Regression checklist gained sections M (catalogue cards and detail panels), N (TESDA reservations and admin navigation) and O (grading controller and transcripts), plus a release exit criterion requiring a `deployable` manifest.
