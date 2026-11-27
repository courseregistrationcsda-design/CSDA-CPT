# Deployment and Release Guide

## Pre-deployment

1. Confirm Node.js 20+.
2. Ensure no real enrollment data, exported backup, receipt, recording, `.env`, or local Vercel state is inside the repository.
3. Install from the lockfile:

   ```bash
   npm ci --ignore-scripts
   ```

4. Validate, build and package in one step:

   ```bash
   npm run release
   ```

   That runs `npm run smoke`, `npm run build`, then `npm run package`.

5. Confirm `release/hosted/build-report.json`, `release/CHECKSUMS.sha256` and
   `release/release-manifest.json` were generated locally. The checksum file and the
   manifest sit in `release/`, **not** in `release/hosted/`: everything inside
   `release/hosted` is published, and the manifest names the commit and the full
   internal file inventory. Do not commit `release/`; Vercel rebuilds it.
6. If Chrome runtime libraries are available, also run `npm run smoke:browser`.

## Release packaging and checksums

`npm run package` records the release package for `release/hosted`:

- `release/CHECKSUMS.sha256` — SHA-256 per built file in standard `sha256sum` format.
  Verify a delivered copy by placing it in `release/hosted` and running
  `sha256sum -c CHECKSUMS.sha256` from inside that directory; the paths are relative to
  the build root. Both files are written one level above the published directory and
  any stale copy left inside `release/hosted` by an older build is deleted.
- `release/release-manifest.json` — version, state, commit, whether the tree was clean, the
  service-worker cache name, file count, total bytes, a single `packageSha256` covering
  the whole package, and any release blockers.

The tool refuses to certify a package while a **release blocker** is present and exits
non-zero. Current blockers it detects:

- `ADMIN_CREDENTIALS_DISABLED` truthy in `index.html` **or in any built artifact under
  `release/hosted`** (development credential bypass). The scan reads the source and walks
  every `.html`, `.js` and `.mjs` in the build, so a bypass inlined into the hosted bundle
  or `standalone.html` is caught even when the source has been cleaned.
- A version mismatch between `package.json`, `manifest.webmanifest` and the
  `application-version` meta tag.
- A missing service-worker cache name.

Use `npm run package -- --allow-blockers` only to record a blocked **release candidate**
for internal review. A package whose `state` is not `deployable` must not be released.

## Outstanding before the 3.0.0 release

1. Restore Administrator credential enforcement, then re-run `npm run release` and
   confirm `state: "deployable"` with an empty `blockers` array.
2. Complete the real-device verification pass: `npm run smoke:browser`, print
   verification of every document, the offline/PWA audit, and backup
   export/import certification under both Replace and Merge.
3. Tag the release (`v3.0.0`) against the commit whose `release/release-manifest.json`
   reports `deployable`, and store the `packageSha256` with the deployment record.

## GitHub

Protect `main` where possible:

- Require the `validate` GitHub Actions job.
- Require pull-request review for application, pricing, privacy, and build changes.
- Prevent force pushes.
- Do not store production records or exported backups in issues, pull requests, or Actions artifacts.

## Vercel

The committed `vercel.json` is authoritative:

- Build command: `npm run build`
- Output: `release/hosted`
- Hosted images: immutable cache headers
- `index.html`, `standalone.html`, and `sw.js`: revalidation/update-safe behavior

No secret environment variables are required by the current application.

## First production deployment

1. Import the GitHub repository into Vercel.
2. Select **Other** framework.
3. Deploy with the repository configuration.
4. Open the assigned HTTPS URL.
5. Verify:
   - Catalogue appears.
   - Course detail opens and closes.
   - Quote totals update.
   - Adult and minor enrollment forms open.
   - Facility split view appears.
   - Admin warning and backup status appear.
   - Manifest and service worker register.
   - Download app file returns a self-contained HTML file.
6. Update canonical/Open Graph/Twitter URLs in source `index.html` to the final production domain, then redeploy.

## Post-deployment validation

Use synthetic data only:

- Run one adult enrollment through review without saving production data.
- Confirm minor wording changes to Parent / Legal Guardian.
- Confirm short-course/workshop promo restrictions.
- Confirm the six-step progress bar.
- Confirm Discount Options include resulting price and savings.
- Confirm facility workstations remain on the left and contextual session panel remains on the right.
- Using synthetic artwork, upload, drag, zoom, rotate, apply, save, reopen, and remove one course image.
- Confirm uploaded artwork renders as a blurred frosted backdrop on the card face and that the card does not change size.
- Confirm hidden course artwork is dimmed with an Inactive label and returns to full color on hover/focus.
- Open a course card from the bottom of a long scroll and confirm the panel opens centred in the window.
- Open Admin, collapse and expand sidebar groups, and confirm the group holding the current page opens by default.
- Open TESDA Reservations, expand a reservation, save a follow-up, and confirm the reservation, contact and follow-up dates are stamped automatically.
- Run one synthetic course assessment through the grading controller: seed chapters, score every outcome, record completed hours below 80% and confirm finalization is refused, then at or above 80% and confirm the rating, result and General Weighted Average.
- Print the TESDA applicant review, a course transcript and a learner transcript, and confirm each sheet is black on white with no application surfaces or buttons.
- Test at 320×568 and 1440×900.
- Test offline repeat load after one connected load.

## Rollback

Use Vercel’s previous deployment promotion/rollback feature. After rollback:

1. Reload once while connected.
2. Confirm the service worker activates the older deployment cache.
3. Do not restore browser data from an incompatible backup without checking its shape.
4. Record the failed deployment and observed symptom without including personal data.

## Data migration and backups

Application deployment does not migrate browser-local records. Before replacing a staff device or browser profile, download a full backup from the old environment and verify its secure storage. Restore only into an authorized profile.

## Known build note

`npm audit` currently reports high-severity findings in Puppeteer’s development-only dependency tree. Do not apply `npm audit fix --force` without testing because it can introduce breaking major-version changes. Puppeteer is not shipped as browser runtime code.
