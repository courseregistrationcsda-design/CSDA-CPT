# Where the 2027 discounts, bundles and trial promos fit into CPT

**Prepared:** 2026-11-25 · **Status:** analysis only, nothing built yet · **Decisions needed:** §6

This reads your consolidated 2027 table against what the Pricing Toolkit can express
today, and says plainly which offers drop straight in, which need a small change, and
which need a new concept the app does not have. No pricing policy is changed here.

---

## 1. What the engine can express today

A promo is four things:

```
{ id, label, pct, kind, min?, sub?, page? }      kind = fullpay | bundle | manual
```

- `fullpay` — unlocked only by the Full Payment plan, voided if any course in the basket is marked `nofull`.
- `bundle` — applies automatically once the basket reaches `min` courses.
- `manual` — a staff member ticks it.

Selection rule: **best single discount wins** by default; `DB.cfg.combine` can switch to
summing, capped at 100%. A payment plan is a list of percentage stages
(`100` / `50-50` / `50-30-20`) with due dates derived from the generated session calendar.

Everything is **per enrollment record**, priced per course from `item.price`.

## 2. Offers that drop in with no code change

| Offer | How it maps | Notes |
|---|---|---|
| **Early Bird Term 1 — 15%** | `manual` promo, `pct: 15` | Already the shape of the existing 5% Early Bird. Only the cut-off date (15 Dec 2026) is not enforced — see §4.1. |
| **Barkada / Sibling — 10%** | `manual` promo, `pct: 10` | Identical in shape to today's Group 5%. The "2+ friends enrolling together" condition is a staff judgement, as it is now. |
| **CSDA Legacy Bundle — 20%** | `manual` promo, `pct: 20` | Eligibility (alumni / past workshopper / immediate family) is a staff check; no alumni register exists in the app. |
| **Modular Track Promo — 10% per module** | `bundle` promo with `min: 2` | Works **if** each Term 1 module is its own catalogue course. That is how your module prices are quoted (Char. Design ₱3,790, Concept Art ₱5,420 …), so this is a catalogue data job, not a code job. |
| **Baguio Localized Catalogue — 10%** | `manual` promo | Already matches the "do not stack beyond this baseline" rule, because best-single-wins is the default. |
| **Non-stackable rule** | Already the default behaviour | `DB.cfg.combine` is `false`. Worth locking so it cannot be switched on by accident — §6. |

## 3. Offers that need a small, contained change

### 3.1 Online pricing at +10% (Weekday F2F ₱25,270 → Online ₱27,800)

Delivery mode changes the **price**, not the discount. Three ways to do it, in order of
how much they disturb the app:

| Option | What it means | Cost |
|---|---|---|
| **A. Two catalogue entries** — "… (F2F)" and "… (Online)" | No code at all. Doubles the number of catalogue cards for the affected courses. | None |
| **B. A `variants` field on an item** — `{label, priceDelta}` | One card, a mode chooser in the quote and enrollment. Touches pricing, the quote panel, the enrollment Courses tab and every printed document that states a price. | Moderate |
| **C. A global "Online +10%" modifier** | Simple to add, but wrong: it would hit courses that are F2F-only. | Low but risky |

The modular rates in your table already come in both figures, which suggests Option A is
how the campaign is actually being sold. **Recommendation: A for 2027 Term 1, revisit B
if online becomes permanent.**

### 3.2 Term-based Saturday pricing (₱5,200 single · ₱9,100 for 2 · ₱17,000 for 4)

These are not percentage discounts off a per-course price — they are **price points for a
quantity of terms**. The engine multiplies a per-course price and then applies a
percentage, so ₱9,100 for two terms can only be reached today by a 12.5% promo on a
₱10,400 subtotal, and ₱17,000 by ~18.3% on ₱20,800. That works arithmetically:

| Package | Base | Needed % | Lands on |
|---|---|---|---|
| 2-Term Combo | ₱10,400 | 12.5% | ₱9,100 ✓ |
| Full-Year Journey (4 terms) | ₱20,800 | 18.269…% | ₱16,999.99 → **₱17,000 after centavo rounding** ✓ |
| Legacy 2 terms | ₱10,400 | 20% | ₱8,320 ✓ |
| Legacy 4 terms | ₱20,800 | 20% | ₱16,640 ✓ |

So each Saturday term can be a catalogue course at ₱5,200, with `bundle` promos at
`min: 2` (12.5%) and `min: 4` (18.269%). **But** the current engine has one bundle promo
and picks it by `min`; supporting two tiers needs the bundle selector to choose the
highest `min` that the basket satisfies. That is a small, well-contained change to
`quote()` — roughly ten lines, and the existing penny harness already covers the result.

### 3.3 Trial / test-drive fees (₱1,500 weekday · ₱1,000 Saturday · ₱650 walk-in)

This is the one genuinely **new concept**: money taken before enrollment that is later
**deducted from** the tuition. The app has no idea of a credit against a future balance.
What it would need:

- a trial as a catalogue item priced ₱1,500 / ₱1,000 / ₱650 that does **not** join bundles
  (the `bundleable: false` flag already exists);
- a `credits[]` list on the enrollment record — `{reason, amount, sourceRef}` — subtracted
  after discounts and before the payment plan splits the balance;
- the ₱1,150 / ₱350 opt-out split as a documented rule, not code: if the learner does not
  continue, the ₱1,500 is reconciled as ₱1,150 of sessions plus a ₱350 non-refundable
  administrative fee.

The credit line also has to appear on the quotation, the enrollment summary and every
printed payment document, and it changes `reconcile()`. This is the largest of the three
pieces of work and the one I would scope separately.

### 3.4 Dropout rule: revert to ₱650/session plus 50% non-refundable term fee

The lifecycle already records dropouts and the refund engine already computes refunds with
an epsilon guard. What is missing is the **recomputation rule**: on dropout before the 4th
session, discard every bundle discount and re-price attended sessions at the ₱650 base
rate. That is a new function in `domain-rules.js` — deterministic, testable, and it must
write the recalculated figures into the record with an audit entry explaining why.

### 3.5 The published figures are rounded; the toolkit is not

I ran every line of your table through the arithmetic. The Saturday packages are exact,
but three weekday figures are rounded to the nearest ten:

| Offer | Exact | Your table | Difference |
|---|---|---|---|
| Early Bird 15% F2F | ₱21,479.50 | ₱21,480 | +₱0.50 |
| Barkada 10% F2F | ₱22,743.00 | ₱22,740 | −₱3.00 |
| Legacy 20% F2F | ₱20,216.00 | ₱20,220 | +₱4.00 |

Since the backend audit, the toolkit computes in whole centavos, so a quote will print
₱21,479.50 where the flyer says ₱21,480. Either publish the exact figures, or set the
weekday **prices** so the discounted results land on round numbers. Worth deciding before
anything is printed — it is the kind of ₱4 difference a parent notices at the counter.

## 4. Things the table implies that the app does not track

### 4.1 Promo validity dates
"Must enroll and pay on or before **15 December 2026**" cannot be enforced today — a promo
has no `from`/`until`. Adding two optional date fields and a check at quote time is small
and prevents an expired 15% from being applied in March. **Recommended regardless of which
campaigns ship.**

### 4.2 Per-head vs per-enrollment discounts
"Barkada 10% per head" and "2nd child" are per-person offers inside a group. The toolkit
prices one enrollment at a time, so this stays a staff action: tick the promo on each
enrollee. Worth a line in the printed guidelines so it is applied consistently.

### 4.3 Eligibility registers
Legacy/alumni status, sibling relationships and "past workshopper" are claims nobody can
verify in the app. Options: a free-text evidence field on the enrollment, or a simple
alumni list in Admin. The first is cheap and auditable; the second is a small register.

### 4.4 Value-shift bonuses (₱80/hour lab vouchers, "Buy 3 Get 1 Free", gift certificates)
None of these are percentage discounts. They are **issued entitlements** — hours or a free
course a learner can redeem later. That is a voucher ledger: issue, balance, redeem, expire.
Real work, and genuinely useful for the facility side. Out of scope until the cash promos
are settled.

## 5. Suggested order of work

1. **Promo validity dates** (§4.1) — small, prevents mis-pricing, useful immediately.
2. **Multi-tier bundle selection** (§3.2) — unlocks the Saturday 2-term and 4-term packages.
3. **Catalogue entry for the 2027 courses** — Weekday Term 1 (F2F and Online rows), the four
   Term 1 modules, and the Saturday terms. Data, not code. The new trainer submission form
   can carry these in.
4. **Trial credits** (§3.3) — the new concept; scope and price it on its own.
5. **Dropout re-pricing rule** (§3.4) — depends on 3 being in place.
6. **Voucher ledger** (§4.4) — only if the value-shift benefits are actually going to run.

## 6. Decisions I need from you before building

1. **Online pricing:** separate catalogue entries per delivery mode (Option A), or a real
   variant system (Option B)?
2. **Saturday terms:** is each term its own catalogue course at ₱5,200, or is the Saturday
   Bookreative one course with a term count?
3. **Non-stackable:** should I hard-lock "one promo per enrollee", or leave the combine
   switch available to an administrator?
4. **Trial fees:** are these taken through the toolkit (needing the credit system), or
   handled outside it and simply noted on the enrollment?
5. **Exact figures to load:** the table has Terms 2 and 3 "on hold until priced" — I will
   wait for those before entering the Saturday arc.

---

### Appendix — the figures as supplied

**Weekday Term 1, 42 sessions.** Regular ₱25,270 F2F / ₱27,800 online · Early Bird 15%
→ ₱21,480 / ₱23,630 · Barkada 10% → ₱22,740 / ₱25,020 · Legacy 20% → ₱20,220 / ₱22,240 ·
Modular 10%: Character Design Fundamentals (7) ₱3,790 / ₱4,170 · Concept Art (10) ₱5,420 /
₱5,960 · 2D Character Animation (10) ₱5,420 / ₱5,960 · 3D Build & Rig (15) ₱8,130 / ₱8,940 ·
Week 1 Test Drive ₱1,500, fully deductible (opt-out: ₱1,150 sessions + ₱350 admin).

**Saturday Bookreative, 8 sessions per term.** Single term ₱5,200 · Early Bird 15% ₱4,420 ·
2nd child 10% ₱4,680 · Legacy 2 terms ₱8,320 / 4 terms ₱16,640 · 2-Term Combo 12.5% ₱9,100 ·
Full-Year Journey ~18.3% ₱17,000 · First session ₱1,000, walk-in ₱650, deductible on bundle
sign-up.

**Benchmarks.** Baguio localized catalogue 10% · off-peak lab vouchers ₱80/hour ·
historical: 10% design & tech bundles, Buy 3 Get 1 Free (Creative Media Arts), gift
certificates.

**Policy.** One promotional tier per enrollee across both tracks. Dropout before the 4th
session waives bundle discounts, reverts to ₱650/session, and 50% of the term fee is
non-refundable.
