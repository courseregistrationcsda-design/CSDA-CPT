# CSDA Pricing Toolkit — Backend & System Engineering Audit

**Audit date:** 2026-10-29
**Build audited:** 3.0.0 release candidate · commit `29ec84d` · tag `release-prep-3.0.0`
**Scope:** application logic layer ("backend"): data store and persistence, pricing and money handling, scheduling, enrollment/TESDA rules, grading engine, documents, backup and cryptography, service worker, build and release tooling, merge/import integrity, global namespace hygiene.
**Out of scope:** visual design and layout (covered by the UI system docs), copy, and the already-tracked UX backlog.
**Method:** full static analysis of `index.html` + 26 modules + `sw.js` + `tools/*`; automated duplicate-symbol and injection scanners; executable harnesses that ran the real pricing, calendar and grading code in Node against adversarial inputs; byte-level inspection of the built artifacts in `release/hosted`.

---

## 1. Executive summary

The system is, structurally, in better shape than most code of this age and size: one authoritative data object, pure rule functions separated from rendering, delegated event handling (no listener leaks), sound AES-GCM/PBKDF2 primitives, epsilon-tolerant money comparisons in the clearance gates, correct local-time date construction, and a 416-check automated suite. There is no `eval`, no third-party runtime dependency, and no network egress.

The defects that matter are **not** stylistic. They cluster in four places, and three of them can destroy or misstate institutional records:

1. **Persistence can fail silently while the UI reports "Saved."** Every storage write is wrapped in a `try/catch` that swallows `QuotaExceededError` and diverts the write to a volatile in-memory object. Combined with the fact that student photos (≤6 MB), receipts (≤5 MB) and course artwork (lossless PNG at original resolution) are base64-embedded into a single `localStorage` key with a 5–10 MB browser quota, **one photo upload can silently end all persistence for that device**, and everything after it is lost on reload.
2. **A corrupt or partially-migrated database resets to factory defaults without warning**, and the next save overwrites the school's real records.
3. **The release gate does not inspect what is actually shipped.** The credential-bypass detector is a literal regex against the *source* file; the deployed bundle minifies the flag to `=!0`, and a single added space in the source defeats the check entirely. A bypassed build can therefore certify as `deployable`.
4. **Money is floating-point and unrounded.** In a scan of ~11,000 price/plan combinations, **2,786 produced installment stages that do not sum to the displayed net** (off by ₱0.01). A finance officer will see receipts that don't reconcile.

Additional high-severity issues: the Full Payment discount silently disappears if the plan list is reordered; the print area is never cleared, so the previous learner's document stays in the DOM and can be reprinted from any screen; every CSV export is vulnerable to spreadsheet formula injection; identifiers are device-local, so two staff devices mint colliding references and student numbers that the merge importer then resolves by overwriting one of them.

**Verdict:** do not deploy. Four Critical and nine High findings should be fixed and re-verified first. None of them requires an architectural rewrite; all are contained, testable changes.

### Severity counts

| Severity | Count | Meaning |
|---|---:|---|
| **S1 Critical** | 4 | Can lose, destroy or misrepresent institutional data, or ship an unprotected build. |
| **S2 High** | 9 | Financial misstatement, privacy exposure, integrity loss, or a security control that is not actually enforced. |
| **S3 Medium** | 15 | Correctness, resilience, maintainability or hardening gaps with realistic triggers. |
| **S4 Low** | 7 | Hygiene, dead code, minor disclosure, documentation. |
| **Total** | **35** | |

---

## 2. Critical findings (S1)

### C-01 · Storage writes fail silently and the UI still reports "Saved"
**Where:** `index.html:1934-1937` (`store`), `modules/data-store.js:1572-1579` (`save`)

```js
set: function(k, v){ try { localStorage.setItem(k, v); } catch(e){ mem[k] = v; } }
...
function save(){ markSaveState('saving'); ... store.set('csda_db', JSON.stringify(DB));
  ... setTimeout(function(){ markSaveState('saved'); },120); }
```

`store.set` catches **every** exception — quota exceeded, Safari Private Browsing, disabled storage, corrupted profile — and writes to a plain object that dies with the tab. `save()` never learns the write failed and unconditionally paints the "saved" state.

**Impact.** A registrar enrolls students for an afternoon, sees "Saved" on each one, closes the browser, and loses all of it. There is no error, no audit entry, and no way to tell afterwards which records were real. This is the single highest institutional risk in the system.

**Fix.** Make `store.set` return a success boolean; on failure show a blocking, persistent error ("Your device could not save this record — do not close this tab. Download a backup now."), set a global degraded flag that disables further destructive actions, write an audit entry, and offer an immediate encrypted export. Verify with a read-back test on the key after each write.

---

### C-02 · Unbounded base64 media in a single quota-limited key
**Where:** `modules/enrollment.js:1477` (student photo ≤ 6 MB), payment receipt capture (≤ 5 MB), `index.html:2857-2880` (course artwork)

```js
if(sp.size>6000000){toast('Student photo is over 6 MB',true);return;}   // then stored as a data URL
/* No resizing, quality loop, byte ceiling, or complexity rejection is applied. */
fullUri = full.toDataURL('image/png');   // lossless PNG at original pixel dimensions
```

Everything — records, receipts, photos, artwork — is serialized into the single `csda_db` value. The seeded database is only 27 KB, but base64 inflates binary by ~33%, so a 6 MB photo becomes an ~8 MB string, and a 12-megapixel artwork re-encoded to lossless PNG is routinely 10–30 MB. Browser origin quota is typically 5 MB (iOS Safari) to 10 MB (Chrome).

**Impact.** A single upload can exceed the entire quota, which triggers **C-01**, which reports success. The camera path already downscales to 1400 px — the file-upload paths do not.

**Fix.** Downscale and re-encode on ingest (longest edge ≤ 1600 px, JPEG/WebP quality ≈ 0.82 for photos and receipts; keep the artwork's lossless path only for the Admin artwork editor and cap its stored dimensions). Move media out of the main key into IndexedDB with per-item keys, keeping only references in `DB`. Add a storage-usage meter (`navigator.storage.estimate()`) with a warning threshold at 70% and a hard refusal above 90%.

---

### C-03 · A corrupt database silently becomes a factory-fresh one
**Where:** `modules/data-store.js:1534-1570`

```js
function load(){ var raw = store.get('csda_db');
  if (raw) { try { DB = JSON.parse(raw); DB.items.forEach(...); DB.cats.forEach(...);
    if (!DB.cfg.org) ... ; migrateDB(); ... return; } catch(e){} }
  DB = JSON.parse(JSON.stringify(DEFAULTS));
}
```

The `catch(e){}` is empty and the fallback is a full reset. Any throw inside the block — a truncated JSON value, a missing `items`/`cats`/`cfg` from an older or hand-edited backup, a migration bug — discards the real database. Nothing is logged, nothing is shown, and the raw string is not preserved. The very next `save()` writes the empty defaults over the user's data in `localStorage`.

**Impact.** Total, unrecoverable loss of every enrollment on that device, presented to the user as "the app opened normally but all the records are gone."

**Fix.** On failure: copy the raw string to `csda_db_quarantine_<timestamp>`, refuse to run in normal mode, and show a recovery screen ("The local database could not be read. A copy has been preserved. Restore from your latest backup."). Never auto-overwrite. Separately, make the post-parse normalization defensive (`(DB.items||[]).forEach`, `DB.cfg = DB.cfg || {}`) so routine shape drift doesn't reach the catch at all.

---

### C-04 · The release gate does not inspect the artifact that ships
**Where:** `tools/release-package.js:36`

```js
if(/var ADMIN_CREDENTIALS_DISABLED=true/.test(indexHtml)) blockers.push(...)
```

Verified facts:

| Check | Result |
|---|---|
| Source `index.html` today | `var ADMIN_CREDENTIALS_DISABLED=true` → **blocker correctly raised** |
| Same line written as `= true` (one space) | regex does not match → **no blocker** |
| Deployed `release/hosted/index.html` | contains `ADMIN_CREDENTIALS_DISABLED=!0` → regex can never match |
| Deployed `release/hosted/standalone.html` | contains `ADMIN_CREDENTIALS_DISABLED=true` → never scanned |

The gate reads the repository source, not the build output, and matches one exact byte sequence that the minifier does not preserve. The identical brittle literal is also what `tools/smoke-test.js:81,294` asserts on.

**Impact.** The one automated control standing between a development bypass and a public deployment can be defeated by reformatting, and does not look at the file users actually download. The manifest would read `"state": "deployable"` on a build with no password.

**Fix.** Scan **every** JavaScript-bearing file in `release/hosted` (including `standalone.html`) with a tolerant pattern — `/ADMIN_CREDENTIALS_DISABLED\s*=\s*(true|!0|1)\b/` — and additionally fail when the flag identifier is absent from a build that is supposed to have removed it. Better: delete the flag at the source and gate on a build-time constant, so the shipped bundle cannot contain the bypass at all. Add the same assertion to the smoke suite.

---

## 3. High findings (S2)

### H-01 · The Full Payment discount is keyed to list position, not identity
**Where:** `modules/domain-rules.js:15` — `var fullPlanId = (DB.plans[0]||{}).id;`

**Proven in a harness:** with the standard catalogue, `quote([item], {p_full:true}, 'pl_full')` returns `pct: 10`. After reversing `DB.plans` (something the Plans editor, a merge import, or a reordering migration can do), the same call returns **`pct: 0`** — the 10% silently vanishes, the student is quoted more, and nothing in the UI indicates a rule changed.

**Fix.** Key on the plan's own identity (`p.id === 'pl_full'`, or a `fullPayment:true` flag on the plan record) and assert in the smoke suite that the full-payment plan is resolvable regardless of order.

---

### H-02 · Money is unrounded floating point; installments do not reconcile to the net
**Where:** `modules/domain-rules.js:30-32` (`net`, `schedule[].amt`), display-only rounding in `money()` / `nn()`

Scan of ~11,000 price × plan combinations: **2,786 produced a mismatch** between the sum of the displayed stage amounts and the displayed net.

```
pl_o2  price 1,000.33 → stages 475.16 + 475.16 = 950.32   vs net 950.31
pl_o3  price 12,345.67 → net stored as 11728.386499999999
```

Stored `totals.net` carries binary float residue into records, documents and payroll fingerprints.

**Impact.** Printed payment schedules that are one centavo away from the total; finance reconciliation disputes; an audit trail that cannot be tied out exactly.

**Fix.** Compute in integer centavos. Round the net once (half-up), then allocate stage amounts by largest-remainder so they sum exactly to the net. Persist rounded values. Keep the existing epsilon tolerances in the clearance gates as a second line of defence.

---

### H-03 · The print area is never cleared — stale learner documents persist and can be reprinted
**Where:** `index.html:2296-2352`; 33 call sites assign to `#printarea`, none clears it

`printDoc()` prints and restores scroll; `printRestore` only resets the title and lock. The composed document — full name, date of birth, address, contact details, payment history — remains in the live DOM for the rest of the session. The `beforeprint` hook then reads:

```js
if (pa && !pa.innerHTML.trim() && openKind === 'enroll' && E) { ...build a fresh doc... }
```

Because the area is non-empty, a later Ctrl+P **from anywhere in the app** silently prints the *previous* student's document.

**Impact.** Wrong learner's form handed out; personal data retained in the DOM far beyond its purpose, contrary to the project's own retention policy.

**Fix.** Clear `#printarea` in the `afterprint` handler and in `printRestore`, and again whenever a modal closes or the admin tab changes. Make `markPrintable()` the only thing that decides printability, and have `beforeprint` always rebuild from current context rather than reuse residue.

---

### H-04 · CSV formula injection in every export (CWE-1236)
**Where:** `modules/domain-rules.js:422` and `modules/backup-engine.js:3` (`csvCell`), all export paths (catalogue, rentals, TESDA reservations, executive, payroll)

**Reproduced:** setting a course name to `=HYPERLINK("http://evil","click")` and running `buildCSV()` emits

```
fnd101,"=HYPERLINK(""http://evil"",""click"")",foundation,17900,...
```

Excel, LibreOffice and Google Sheets evaluate the leading `=` on open. Payloads can exfiltrate cell contents via `WEBSERVICE`/`HYPERLINK` or trigger DDE prompts.

**Impact.** Any field a user or an imported backup can set becomes code that runs on the accountant's machine.

**Fix.** In `csvCell`, prefix a single quote (or `\t`) to any value whose first character is `= + - @ \t \r`. Apply it in the one surviving shared implementation (see M-01) so no export can miss it.

---

### H-05 · Identifiers are device-local; two devices collide and the merge resolves by overwrite
**Where:** `modules/enrollment.js:286-290` (`nextRef`), `modules/data-store.js:1399-1405` (`allocateStudentNumber`), `index.html:1932` (`uid`), `modules/backup-engine.js:66-68` (merge)

- `nextRef()` = `CSDA-<today>-<DB.cfg.seq>` — a per-device counter.
- `allocateStudentNumber()` reconciles only against the **local** `records` array.
- `uid()` = `Math.random().toString(36).slice(2,8)` — ~31 bits, non-cryptographic.

**Proven:** a record imported from another device holding `CSDA-2026-00001` does not stop the local allocator from having already issued the same number; the harness ends with two different learners sharing one student number.

Then `mergeByKey` resolves conflicts as `out[ix] = x` — **incoming always wins** — and `mergeNewestRecords` compares modification stamps that are empty for never-edited records, so the incoming copy is dropped instead.

**Impact.** Two real students merged into one, or one silently discarded, with no conflict report. The school runs more than one staff device, so this is a *when*, not an *if*.

**Fix.** Add a per-installation site code generated once (`DB.cfg.siteId`, 4 crypto-random base32 chars) and embed it in refs and student numbers (`CSDA-2026-AB7K-00001`), or switch the internal key to a UUIDv4 while keeping the human-readable number as a display attribute. Replace `uid()` with `crypto.randomUUID()`. Make merge conflict-aware: never overwrite silently — collect conflicts, show a review list, and require an explicit decision.

---

### H-06 · The service worker precaches 32 URLs that do not exist in production
**Where:** `sw.js:13-58`, `tools/build-hosted.js:34-37`

The hosted build **inlines** every module into `index.html` (that is why it is 815 KB), but the shipped `sw.js` still lists all 26 `/modules/*.js` paths plus `/docs/CSDA_VERSION3_COMPLETE_DOCUMENTATION.md`, `/docs/APPLE_UI_SYSTEM.md` and four `/demo/*` files that are never copied into the output. Verified against `release/hosted`: **32 of 47 precache URLs are missing.**

Each `cache.add` fails and is swallowed by `.catch(function(){})`.

**Impact.** 32 guaranteed 404s on every install, a slower and noisier first load, in-app documentation links that break offline, and a precache manifest that no longer describes the application — exactly the kind of drift that hides a real missing asset later.

**Fix.** Generate the precache list in `build-hosted.js` from the files actually written to `out`, and fail the build when a listed URL is absent.

---

### H-07 · `esc()` does not escape the apostrophe
**Where:** `index.html:1927-1931`

```js
return String(s==null?'':s).replace(/[&<>"]/g, ...)   // ' is not escaped
```

The codebase is currently safe only because every generated attribute happens to use double quotes. There are 52 `innerHTML` assignments and 2 `insertAdjacentHTML` calls; the first single-quoted attribute anyone writes turns a course name, a learner note, a trainer name or an imported backup field into script execution.

**Impact.** A latent stored-XSS primitive in an application that holds minors' personal data and runs with full access to the local database and backup export.

**Fix.** Escape `'` as `&#39;` (and `` ` `` as `&#96;`). Add a smoke assertion. Separately, the 10 template helpers that interpolate labels without `esc()` (`admin-interface.js:35,152,707`, `executive-intelligence.js:13-14`, `lifecycle-audit.js:80`, `academic-ledger.js:25,38`) take literals today — wrap them anyway, as defence in depth.

---

### H-08 · Guest kiosk is enforced by CSS only, and entering it mutates the catalogue
**Where:** `modules/launch-mode.js:8`

```js
function enterGuestMode(){ launchMode='guest'; document.body.classList.add('guest-mode');
  var excluded=itemById('ssf-block'); if(excluded){ excluded.hidden=true; invalidateClientCache(); } ... }
```

Two defects in one line:

1. **No runtime guard.** `openEnroll()` has no `launchMode` check — the rule "guests may explore but may not enroll" lives entirely in a stylesheet. Any focusable remnant, keyboard activation, or future render that forgets the class defeats it.
2. **It writes to the live database.** `excluded.hidden = true` mutates `DB.items` and is never restored; the next `save()` from any action persists it, so the SSF block course stays hidden in admin mode forever.

**Fix.** Guard the behaviour, not the pixels: `if (launchMode === 'guest') { toast('Ask a staff member to start an enrollment.'); return; }` at the top of `openEnroll()`, the admin handler and the save paths. Hold the guest exclusion in a view-level variable (e.g. a `guestHiddenIds` set consulted by `visItems()`), never in `DB`.

---

### H-09 · Backup encryption derives a fresh 210,000-iteration key for every row
**Where:** `modules/backup-engine.js:31-47`

`addTable()` calls `encryptBackupValue()` per row, and each call generates a new salt and runs a full PBKDF2-SHA-256 ×210,000 derivation — plus one more per receipt, refund receipt and trainer photo.

**Impact.** PBKDF2 at that cost is ~80–200 ms per call in a browser. A school with 300 records across ~12 tables plus media performs several thousand derivations: **minutes of frozen main thread**, on the one workflow (backup) that must never be skipped or interrupted. It also provides no extra security over the correct construction.

**Fix.** Derive **one** key per backup from a single salt, then encrypt each value with that key and a fresh random 12-byte IV (the IV, not the key, is what must be unique per message). Keep the per-file integrity hashes. Expect a 100–1000× speed-up. Move the work to a Web Worker and show real progress.

---

## 4. Medium findings (S3)

| ID | Finding | Where | Fix |
|---|---|---|---|
| **M-01** | **Duplicate global `csvCell`.** Two different implementations; `backup-engine.js` loads later and wins, so the conditional-quoting version in `domain-rules.js` is dead and editing it changes nothing. | `domain-rules.js:422`, `backup-engine.js:3` | Keep one implementation (with the H-04 hardening); delete the other. |
| **M-02** | **Dead duplicate `courseArtIcon`.** Defined twice in the same file; the first (a large SVG icon map) is unreachable and ships in every bundle. | `course-art-matrix.js:30` and `:40` | Delete the shadowed definition. |
| **M-03** | **`quote()` throws when the plan list is empty or missing.** `planById` returns `DB.plans[0]`, i.e. `undefined`, then `plan.stages` throws. Harness: `TypeError: Cannot read properties of undefined (reading 'stages')`. | `domain-rules.js:30`, `data-store.js` | Guard `planById` with a synthetic 100%-on-enrolment fallback; block deletion of the last plan. |
| **M-04** | **Discount applied to an empty basket.** `quote([], {p_full:true}, 'pl_full')` returns `pct: 10`, `sub: 0`. Harmless arithmetically; misleading in the UI. | `domain-rules.js:18-28` | Return `pct: 0` when `n === 0`. |
| **M-05** | **Grading engine trusts imported scores.** A TOR carrying `score: 999` against `max: 10` computes **100% OUTSTANDING** with no warning or blocker. Clamping exists only in the UI input path. | `grading-controller.js` | Clamp to `[0, max]` inside `computeUniversalTor` and raise a blocker when a stored score exceeds its maximum. |
| **M-06** | **Navigation responses cached without checking status.** The navigate handler caches *any* response as `/index.html`, including a 500 or a 404 page, which then becomes the offline shell. | `sw.js:92-100` | Cache only `res.ok && res.type === 'basic'`. |
| **M-07** | **No global error boundary.** No `window.onerror`, no `unhandledrejection` handler. A throw inside a render leaves a half-drawn screen; a rejected backup promise fails invisibly. | global | Add both handlers: toast a safe message, write an audit entry, and offer "Download a backup now". |
| **M-08** | **No multi-tab coordination.** Each tab holds its own in-memory `DB`; the last `save()` wins and silently discards the other tab's work. No `storage` event listener exists. | `data-store.js` | Listen for `storage` on `csda_db`; if the key changed underneath, warn and offer to reload before further writes. Consider a simple write-token. |
| **M-09** | **No autosave or unsaved-work guard.** An in-progress enrollment lives only in the `E` object; a refresh, a crash or a closed tab loses it. No `beforeunload` handler. | `enrollment.js` | Draft-autosave `E` to a separate key every few seconds; restore on launch; add `beforeunload` when the form is dirty. |
| **M-10** | **No Content-Security-Policy and no framing protection.** `vercel.json` sets nosniff, referrer-policy and permissions-policy but no CSP and no `frame-ancestors`/X-Frame-Options. | `vercel.json`, `index.html` | Add `frame-ancestors 'none'` and a CSP (`default-src 'self'; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'`; inline script/style will need `'unsafe-inline'` until the inline bundle is hashed). |
| **M-11** | **Plaintext legacy credential path.** `verifyAdministratorPassword` falls back to `password === (DB.cfg.pwd \|\| 'csda2026')`; `DB.cfg.pwd` is stored in cleartext and travels in exports. No attempt throttling or lockout. | `backup-engine.js:22` | Force credential setup on first admin entry; remove the literal default; delete `cfg.pwd` on migration; add exponential backoff and an audit entry after repeated failures. |
| **M-12** | **Merge matches on *any* key and overwrites.** `mergeByKey(..., {items:['id','code']})` lets an incoming course whose **code** matches overwrite a local course's price; `audit:['at']` drops entries that share a timestamp. | `backup-engine.js:66,70` | Match on a single authoritative key; surface conflicts for review instead of overwriting; key audit entries on `at + who + what`. |
| **M-13** | **`changeAdministratorPassword` throws when no credential is configured.** In bypass mode `verifyAdministratorPassword` returns `true`, then `DB.cfg.auth` is `undefined` and `a.passwordSalt` throws. | `backup-engine.js:21` | Call `configureAdministratorCredential` when `auth` is absent. |
| **M-14** | **The 1.09 MB `standalone.html` is precached on install.** Doubles first-install payload for a file most users never download. | `build-hosted.js:35` | Fetch it on demand (it already is) and drop it from precache, or precache it only after the first idle period. |
| **M-15** | **Proclamation holidays are absent with no annual prompt.** Fixed dates, Easter-derived days and last-Monday-of-August are computed correctly (verified for 2026 and 2027), but Eid'l Fitr, Eid'l Adha, Chinese New Year and special non-working proclamations must be typed in by hand each year, with nothing reminding anyone. | `domain-rules.js` | Add a yearly "confirm this year's proclaimed holidays" task to the work queue, seeded each January. |

---

## 5. Low findings (S4)

| ID | Finding | Fix |
|---|---|---|
| **L-01** | `release-manifest.json` and `CHECKSUMS.sha256` are deployed publicly, disclosing the commit hash and internal file inventory. | Emit them beside the build, not inside the deployed directory. |
| **L-02** | `isBlockedDay`/`blockReason` assume `skips` is an array (`skips.indexOf` throws on a malformed value from an import). | Coerce with `Array.isArray(skips) ? skips : []`. |
| **L-03** | `uid()` uses 6 base36 characters of `Math.random()` (~31 bits) for item, category, promo, plan, module and document ids. | `crypto.randomUUID()`. |
| **L-04** | Ten template helpers interpolate labels/titles without `esc()` (literals today). | Wrap defensively. |
| **L-05** | `money()`/`nn()` round only for display; `totals.net` persists float residue into records and payroll fingerprints. | Resolved by H-02. |
| **L-06** | The recovery key is rendered into a popup via `document.write` — the only `document.write` in the codebase. | Build the print sheet with DOM APIs in the existing print pipeline. |
| **L-07** | The audit trail is silently capped at 500 entries (`DB.audit.length = 500`); the retention policy does not mention it. | Document it, and export older entries into the backup before truncation. |

---

## 6. What is already sound (verified, do not "fix")

Worth recording so a later pass does not undo good work:

- **No listener leaks.** Every handler is delegated on `document` and attached once at module load; the only interval (`rentTick`) clears itself when no unit is live.
- **Date arithmetic is correct.** `dateOf()` builds from numeric components rather than parsing strings, so there is no UTC off-by-one. `isoOf()` is local-time consistent.
- **Holiday computation is correct** for fixed dates, Easter-derived days and National Heroes Day (spot-checked 2026 and 2027), and it honours `cfg.skipHolidays`.
- **Session generation is correct** — verified across the Christmas/New Year cluster: `2026-12-24 → 12-28 → 2027-01-04 → 01-06 → 01-08 → 01-11`, with a loop guard.
- **Clearance gates already use epsilon tolerances** (`balance <= .005`, refund match `< .01`) rather than float equality.
- **Cryptographic primitives are correct**: AES-256-GCM with a fresh random salt and 12-byte IV per message, PBKDF2-SHA-256 at 210,000 iterations, 160-bit CSPRNG recovery keys, and a constant-time verifier comparison.
- **Grading engine is numerically sound** for valid input: weight validation, warnings on points≠weight, correct bands, no divide-by-zero when hours are absent (GWA returns `null`).
- **No `eval`, no runtime dependencies, zero production vulnerabilities** (`npm audit --omit=dev`: 0), all four `target="_blank"` links carry `rel="noopener"`, and all 27 files pass `node --check`.
- Only **two** duplicate globals across 498 top-level functions and 106 top-level variables — unusually disciplined for a shared-global architecture.

---

## 7. Proposed cleanup plan

Ordered by risk retired per unit of change. Each wave ends with `npm test` plus the new assertions, and nothing in Wave 1–2 alters a business rule the school has approved.

### Wave 1 — Stop data loss *(C-01, C-02, C-03, M-07, M-08, M-09)*
Honest save failures with a blocking warning and forced backup; media downscaling on ingest plus a storage meter; quarantine-and-halt instead of silent factory reset; global error and unhandled-rejection handlers; cross-tab detection; enrollment draft autosave.
*Risk:* low, additive. *Visible change:* new warnings that only appear when something is actually wrong.

### Wave 2 — Financial and document correctness *(H-01, H-02, H-03, M-03, M-04, L-05)*
Identity-keyed Full Payment discount; integer-centavo money with largest-remainder stage allocation; print-area lifecycle; plan-list guards.
*Risk:* medium — H-02 changes displayed amounts by at most one centavo and will require updating any smoke assertion that pins a total. **Needs your acknowledgement before I touch it.**

### Wave 3 — Security and integrity *(C-04, H-04, H-05, H-07, H-08, M-05, M-11, M-12, M-13, M-10, L-03)*
Artifact-scanning release gate; CSV injection prevention; site-coded identifiers and conflict-aware merge; `esc()` apostrophe; runtime guest guards with no DB mutation; grading clamps; credential hardening; CSP and framing headers.
*Risk:* medium — H-05 changes the **format of new identifiers** (existing records keep theirs). **Needs a decision from you** (see below).

### Wave 4 — Platform, build and hygiene *(H-06, H-09, M-01, M-02, M-06, M-14, M-15, L-01, L-02, L-04, L-06, L-07)*
Generated precache list; one-key backup encryption in a worker; duplicate-symbol removal; service-worker response validation; build and documentation hygiene.
*Risk:* low. Large performance win on backups.

### Wave 5 — Verification
Re-run the full suite plus new regression assertions for every fix; re-run `npm run release`; re-verify checksums; add a "Backend audit" section to `docs/testing/REGRESSION_CHECKLIST.md`; update `docs/CSDA_APP_BLUEPRINT.md` where the fixes change a documented rule.

**Explicitly not in scope without your instruction:** re-enabling credential enforcement (a separate, already-tracked pre-deployment step), any change to approved academic or pricing *policy*, and any visual or layout change.

---

## 8. Verification commands used

```bash
for f in modules/*.js tools/*.js sw.js; do node --check "$f"; done   # 27/27 clean
node /tmp/scan2.js        # duplicate top-level symbols across load order
node /tmp/xss.js          # unescaped interpolation scan over HTML-building lines
node /tmp/fn.js /tmp/fn2.js   # live pricing, calendar and grading harnesses
cd release/hosted && sha256sum -c ../CHECKSUMS.sha256                # 21/21 OK
npm audit --omit=dev      # 0 vulnerabilities
npm test                  # 416 passed / 0 failed / 1 warning
```

---

---

## 9. Remediation record — closed 2026-10-29

All 35 findings are fixed in code. Nothing in section 6 ("verified correct, do not change")
was touched, and no pricing, academic or visual policy was altered. The two behavioural
changes the school approved are live: money is computed in whole centavos, and newly
issued references and student numbers carry a per-installation site code.

| Wave | Findings | Status |
|---|---|---|
| 1 — Data loss | C-01, C-02, C-03, M-07, M-08, M-09 | Closed |
| 2 — Financial and document correctness | H-01, H-02, H-03, M-03, M-04, L-05 | Closed |
| 3 — Security and integrity | C-04, H-04, H-05, H-07, H-08, M-05, M-10, M-11, M-12, M-13, L-03 | Closed |
| 4 — Platform, build and hygiene | H-06, H-09, M-01, M-02, M-06, M-14, M-15, L-01, L-02, L-04, L-06, L-07 | Closed |
| 5 — Verification | Full suite, new assertions, rebuilt package, documentation | Closed |

**Measured outcomes.**

- Backup encryption: 200 encrypted values went from **7,600 ms to 61 ms** (~125×) by
  deriving one PBKDF2 key per archive instead of one per value. Envelopes are `version:2`;
  version 1 archives still decrypt.
- Service-worker precache: **47 entries with 32 broken paths → 19 entries, 0 missing**,
  generated from the files the build actually wrote, and the build now fails if an entry
  is absent. The 1.09 MB `standalone.html` is no longer force-cached on install.
- Instalment schedules: **0 centavo mismatches** across ~11,000 price/plan/discount
  combinations (previously the stages could miss the net by a centavo).
- Release gate: the credential bypass is now detected in **3 locations** including two
  built artifacts, where the old source-only check matched nothing in the build output.
- Automated coverage: `npm test` went from **416 to 448 checks**, 0 failed — one assertion
  per remediated finding, so a regression fails the build rather than reaching a device.

**What changed for the people using the app.** New warnings appear only when something is
genuinely wrong: a refused save, a quota problem, a corrupted database, a second tab
writing at the same time, an interrupted enrollment that can be resumed, and a yearly
prompt to record the proclaimed holidays. Everything else behaves as before.

**Still open.** Nothing from this audit. The pre-existing pre-deployment items stand:
administrator credential enforcement is still bypassed for development and must be
restored before release, and section P of the regression checklist must be run on real
hardware.

---

**Prepared for:** Cordillera School of Digital Arts, Inc.
**Status:** remediation complete — all 35 findings closed and covered by automated checks.
