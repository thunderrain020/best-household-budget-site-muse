# AlderLedger — Household Cash-Flow, Zero-Based Envelopes & Debt Planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/thunderrain020/best-household-budget-site-muse/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/thunderrain020/best-household-budget-site-muse/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A 100% offline, zero-build household budget site: cash flow, zero-based
envelopes, debt payoff and a live audit, all computed from one reconciled
ledger for a real household month (November 2026, snapshot Fri 20 Nov).

## What it is

**AlderLedger** plans a $7,420 month across 16 envelopes — $5,580 of
spending, $1,840 of saving and extra debt payment, $0 unassigned — and
then proves the plan against the ledger, the bills and the debts:

- **Overview** — "Maya & Jordan's Money Book — November 2026", 4
  plain-language KPIs ($71/day safe-to-spend, $4,565 spent, $412 bills
  due, $1,380 saved), a single-line Do This Next strip (Dining is $48
  over plan — one click moves $48 from Fun and the plan is whole again;
  Bills $412 → and Holiday $760 left → are computed live), a cash-flow
  allocation strip with 50/30/20 guide markers, envelope pace bars with
  day-20 ticks and −/+ $25 quick-adjust, a 30-day checking cushion curve
  with milestone annotations, upcoming bills with working Mark Paid
  buttons, and the latest spending.
- **Envelopes & Compare** — editable 50/30/20 allocator with an
  Apply 50/30/20 Split button and Add Category form, a selected-envelope
  detail card (Rank · Spend #X of N, 3-month sparkline, pace status),
  a side-by-side 2-month / 2-scenario comparison across Income, Needs,
  Wants and Savings & Debt, and a sortable, filterable ranked table.
- **Analytics & Debt** — Cash-Flow & Variance (budget-vs-actual donut,
  12-month trend with Apr tax refund, Aug back-to-school and Oct annual
  insurance callouts), a Debt Snowball vs Avalanche simulator
  ($11,450 across 3 debts; avalanche saves $161 of interest at $300/mo
  extra), and sinking & savings goals.
- **Ledger** — real-time search, envelope/group/date filters, sortable
  columns, add / edit / delete persisted in localStorage, Reset Demo
  Data, and RFC-4180 CSV, JSON and Copy Summary exports.
- **Audit & Bills** — `verifyBudgetConsistency()` re-derives 12 checks
  live (12/12 PASS): zero-based plan, envelope parity, ledger sums,
  cash identity ($6,720 − $4,565 − $1,380 = $775 on hand), bill
  reconciliation ($412 still due before 30 Nov), debt math and 12-month
  continuity — plus a November bills calendar and the numbered
  methodology [1]–[6].

## V12 — Household Money Book (built on V9)

V12 is the last version, built from V9 (the best version: 13W–4D–1L in
head-to-head judging) to fix its one double loss and four draws without
giving back any V9 win. Deep Ledger Navy (`#1B3644`) + Hearth Amber
(`#B45309`) on Warm Cream Linen (`#F9F7F2`); the partner-split
reconciliation moved from the envelope card into the Overview subtitle;
the 3-month category note ("over plan by $48 this month") lives on
Envelopes & Compare only, never on Overview; the mobile debt tab keeps
V9's legible type (13px rows) with a fixed 52px bottom-tab bar and a
roomy first schedule row; the split-receipt register gains a Clear
filter chip; the Add Category input is unclipped. Two ideas were
deliberately NOT built: extra Overview KPI cards / trend notes, and
benchmark-comparison tables — both had cost wins in earlier versions.

Verified in this session: 0 console/page/network errors on all 5 routes
at 1280×800 and 390×844; audit 12/12 PASS on all 3 months; Overview
panels end 741/696px, Envelopes 7th ranked row ends 787px, Analytics
strip ends 772px, mobile first schedule row ends 761px (above the
52px bottom bar); debt-curve Minimums pill clearance 14.0 SVG units;
screenshots 1280×800 ×3 + 390×844 at 1x DPR, each ≤ 262,144 bytes;
dossier.json sha256 identical across two runs.

## How it is built

Static files under `app/` only — no build step, no network requests at
runtime. Every chart is a hand-written inline SVG (no chart library, no
canvas), every dataset lives locally, the whole site works offline from
`app/index.html`, and it ships with a working dark mode and an offline
EN / ID language toggle.

```
app/
  index.html            shell: header, nav, search, footer
  style.css             warm-light design system + dark mode + mobile
  main.js               hash router, state, every interaction, exports
  data.js               reconciled ledger (cents), bills, debts, goals,
                        12-month history, verifyBudgetConsistency()
  charts.js             pure-SVG renderers: sparkline, strip, cushion,
                        6-month bars, donut, 12-month trend
  i18n.js               offline EN / ID strings
  views/
    home.js envelopes.js analytics.js ledger.js audit.js
```

## Figures

Snapshot Fri 20 Nov 2026 (day 20 of 30, 10 days left). Income expected
$7,420, received $6,720 (freelance $700 due 28 Nov). Spent $4,565
(68.0% of income received), saved + debt extra $1,380 (20.5% vs 20%
target), safe-to-spend $71/day ($709 flexible left ÷ 10 days), bills
still due $412, emergency runway 4.2 months ($18,228 fund ÷ $4,340/mo
essentials), zero-based balance $0 unassigned.

## Run it

```sh
node serve.ts   # http://localhost:8080
```

## Entry

Built for make.fun's
[best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457)
bounty. `main.ts` hands the site in with the kit's vendored
`vendor/makefun-frontend.ts`, unchanged.
