// AlderLedger — Overview (#/). Four plain-language headline KPIs, the
// Do This Next action bar, the cash-flow allocation strip with envelope
// pace bars, the cushion / 6-month chart switcher, upcoming bills and
// latest spending. Every number comes from buildSummary() for the
// selected month.

import { ENVELOPES, SNAPSHOT, GOALS, CUSHION, INCOME, fmt, pct, envById } from '../data.js';
import { allocationStrip, cushionChart, sixMonthChart } from '../charts.js';
import { t } from '../i18n.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Full month names for the Overview's Money Book title ("November 2026",
// not the short "Nov 2026" the month selector shows).
const MONTH_FULL = {
  en: { '2026-09': 'September 2026', '2026-10': 'October 2026', '2026-11': 'November 2026' },
  id: { '2026-09': 'September 2026', '2026-10': 'Oktober 2026', '2026-11': 'November 2026' },
};

// V12 fix 8: KPI meta is unbordered text, not a bordered pill — only real
// interactive buttons wear borders. metaGood (teal) marks a positive state.
function kpi(label, value, sub, meta, hero, metaGood) {
  return `<article class="kpi${hero ? ' kpi-hero' : ''}"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span>${meta ? `<span class="kpi-meta${metaGood ? ' good' : ''}">${esc(meta)}</span>` : ''}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div></article>`;
}

export function renderHome(state, s, audit) {
  const lang = state.lang;
  const dining = s.spent.dining - s.planned.dining;
  const moved = state.month === '2026-11' && state.user.moved48;
  const over = dining > 0 && !moved;
  // Do This Next (V9 fix 2): three one-tap household action pills beside
  // the audit pill — each pill is white-space: nowrap, so no phrase ever
  // breaks mid-dollar-amount on 1280x800; they wrap as whole pills on
  // 390x844. All figures are live: dining overage, next due bill, holiday
  // goal balance — all from buildSummary() / data.js.
  const billsDue = s.bills.filter((b) => b.status === 'due');
  const nextBill = billsDue[0];
  const holiday = GOALS[1];
  const holidayLeft = holiday.target - holiday.balance;
  const step1 = over
    ? `<span class="action-step">Dining +${fmt(dining)} over <button class="btn btn-sm action-cta" data-action="move48">${t(lang, 'moveBtn')}</button></span>`
    : moved ? `<span class="action-step">✓ Dining balanced (+$48)</span>`
    : state.month === '2026-11' ? `<span class="action-step">Every envelope is inside its plan to 20 Nov.</span>`
    : `<span class="action-step">Every envelope is inside its plan.</span>`;
  // V12 fix 6: the next-step amounts live inside the links themselves
  // (Bills $412 →, Holiday $760 left →) — computed from the month's
  // figures — and the shorter Holiday link pays for the longer Bills
  // link, so the strip stays on its exact single 49px line.
  const step2 = nextBill
    ? `<span class="action-step">Next bill: ${esc(nextBill.name.split(' — ')[0])} ${fmt(nextBill.amount)} (${Number(nextBill.due.slice(8, 10))} Nov) <a href="#/audit/payday"><b>Bills ${fmt(s.billsDue)} →</b></a></span>` : '';
  const step3 = holidayLeft > 0
    ? `<span class="action-step"><a href="#/analytics/goals"><b>Holiday ${fmt(holidayLeft)} left →</b></a></span>` : '';
  const action = `<span class="action-dot"></span><b>${t(lang, 'doNext')}:</b>&nbsp;${step1}${step2}${step3}`;
  const pace = SNAPSHOT.day / SNAPSHOT.daysInMonth;
  const spendEnvs = s.envelopes.filter((e) => !e.savings);
  // The overview shows the six biggest envelopes; the full sixteen live
  // on the Envelopes page, with the same −/+ controls.
  const shown = (state.groupFilter === 'All' ? spendEnvs : spendEnvs.filter((e) => e.group === state.groupFilter)).sort((a, b) => s.spent[b.id] - s.spent[a.id]).slice(0, 6);
  const bars = shown.map((e) => {
    const ratio = s.planned[e.id] ? s.spent[e.id] / s.planned[e.id] : 0;
    const overCls = ratio > 1 ? 'over' : ratio > 0.9 ? 'warm' : '';
    const sel = state.selectedEnv === e.id ? ' sel' : '';
    return `<div class="pace-row${sel}" data-action="env-select" data-env="${e.id}" role="button" tabindex="0">
      <span class="pace-name" style="--dot:${e.color}">${esc(e.name)}</span>
      <span class="pace-bar"><i class="${overCls}" style="width:${Math.min(ratio * 100, 100).toFixed(1)}%"></i><em style="left:${(pace * 100).toFixed(1)}%" title="Day 20 of 30"></em></span>
      <span class="pace-nums">${fmt(s.spent[e.id])} <span class="muted">/ ${fmt(s.planned[e.id])}</span></span>
      <span class="pace-adj"><button data-action="env-adj" data-env="${e.id}" data-delta="-2500" aria-label="Decrease ${esc(e.name)} plan by $25">−</button><button data-action="env-adj" data-env="${e.id}" data-delta="2500" aria-label="Increase ${esc(e.name)} plan by $25">+</button></span>
    </div>`;
  }).join('');
  const sel = envById(state.selectedEnv);
  const selDetail = sel ? `<div class="pace-detail"><b>${esc(sel.name)}</b> · ${esc(sel.group)} · spent ${fmt(s.spent[sel.id])} of ${fmt(s.planned[sel.id])} planned (${pct(s.planned[sel.id] ? s.spent[sel.id] / s.planned[sel.id] : 0)} of plan) · ${s.spent[sel.id] > s.planned[sel.id] ? `<span class="bad">over by ${fmt(s.spent[sel.id] - s.planned[sel.id])}</span>` : `<span class="good">${fmt(s.planned[sel.id] - s.spent[sel.id])} left</span>`} · <a href="#/ledger" data-action="ledger-env" data-env="${sel.id}">View transactions →</a></div>` : '';
  const billsHtml = billsDue.map((b) => `<div class="bill-row"><span><b>${esc(b.name)}</b> <span class="muted">· due ${b.due.slice(8)} Nov · ${esc(envById(b.envelope).name)}</span></span><span class="bill-amt">${fmt(b.amount)} <button class="btn btn-sm" data-action="mark-paid" data-bill="${b.id}">${t(lang, 'markPaid')}</button></span></div>`).join('')
    || `<div class="bill-row"><span><b>All November bills are paid.</b></span><span class="good">✓</span></div>`;
  const latest = s.txns.filter((x) => x.type === 'expense').slice(-5).reverse().map((x) => `<div class="bill-row"><span><b>${esc(x.payee)}</b><br><span class="muted">${x.date} · ${esc((s.envelopes.find((e) => e.id === x.envelope) || {}).name || '')}</span></span><span class="bill-amt">${fmt(x.amount)}</span></div>`).join('');
  const closed = state.month !== '2026-11';
  // V9 fix 4: plain-language household guidance, computed live. fmt()
  // rounds $70.90 to $71; flexibleRemaining is $709 over 10 days left.
  const safeVal = closed ? '—' : `${fmt(s.safePerDay)}<span class="kpi-unit"> / day</span>`;
  const safeSub = closed ? `${t(lang, 'monthClosed')} · saved ${fmt(s.transferTotal)}` : moved ? `On track · ${fmt(s.flexibleRemaining)} left for ${SNAPSHOT.daysLeft} days` : `You can spend ${fmt(s.safePerDay)}/day for ${SNAPSHOT.daysLeft} days`;
  // V12 fix 4: the partner-split recon line moves out of the left card and
  // up into the Overview subtitle, so the card declutters and the line is
  // still visible. Only November has a pending source; other months show
  // no recon line (same guard as allocationStrip).
  const pending = s.expected - s.incomeReceived;
  const pendSrc = INCOME[state.month] ? INCOME[state.month].sources.find((x) => x.pending) : null;
  const recvSrcs = INCOME[state.month] ? INCOME[state.month].sources.filter((x) => !x.pending) : [];
  const firstName = (n) => n.includes('Maya') ? 'Maya' : n.includes('Jordan') ? 'Jordan' : n.split(' — ')[0];
  const reconLine = pending > 0 && pendSrc
    ? `${recvSrcs.map((x) => `${firstName(x.name)} ${fmt(x.amount)}`).join(' + ')} + ${fmt(pending)} ${pendSrc.name.split(' — ')[0]} = ${fmt(s.expected)} plan`
    : '';
  const unassigned = s.expected - s.plannedSpend - s.plannedSave;
  const nextBillSub = nextBill ? `${billsDue.length} bills · next ${esc(nextBill.name.split(' — ')[0])} ${fmt(nextBill.amount)} (${Number(nextBill.due.slice(8, 10))} Nov)` : 'All bills paid ✓';
  const monthFull = (MONTH_FULL[lang] && MONTH_FULL[lang][state.month]) || state.month;
  return `
  <header class="page-head overview-head"><h1>${esc(t(lang, 'overviewTitle'))} — ${esc(monthFull)}</h1></header>
  <section class="action-strip"><div class="action-text">${action}</div>
    <a class="audit-pill" href="#/audit" title="${esc(t(lang, 'auditOpen'))}"><b>${audit.passed}/${audit.total}</b> ${esc(t(lang, 'auditPass'))} ✓</a>
  </section>
  <section class="kpi-grid">
    ${kpi(t(lang, 'kpiSafe'), safeVal, safeSub, closed ? '' : (moved ? `${fmt(s.flexibleRemaining)} · ${SNAPSHOT.daysLeft} days left` : `${SNAPSHOT.daysLeft} days left`), true)}
    ${kpi(t(lang, 'kpiSpentVs'), fmt(s.expenseTotal), `of ${fmt(s.incomeReceived)} received · ${fmt(s.expected)} plan`, `${pct(s.incomeReceived ? s.expenseTotal / s.incomeReceived : 0)} spent`)}
    ${kpi(t(lang, 'kpiBills'), fmt(s.billsDue), nextBillSub, billsDue.length ? 'before 30 Nov' : '✓ all paid')}
    ${kpi(t(lang, 'kpiSavedBal'), fmt(s.transferTotal), `${pct(s.savingsRate)} saved · ${s.runwayMonths.toFixed(1)} mo emergency fund`, unassigned === 0 ? 'Every $1 assigned ✓' : fmt(unassigned) + ' unassigned', false, unassigned === 0)}
  </section>
  <p class="fineprint">* November is open — ${esc(t(lang, 'snapshot'))}${reconLine ? ` · ${reconLine}` : ''}.</p>
  <section class="grid-2">
    <div class="card">
      <div class="card-head"><h2>${esc(t(lang, 'cashflow'))}</h2>
        <div class="pills">${['All', 'Needs', 'Wants', 'Savings & Debt'].map((g) => `<button class="pill-btn${state.groupFilter === g ? ' on' : ''}" data-action="group" data-group="${g}">${esc(t(lang, g === 'All' ? 'all' : g === 'Needs' ? 'needs' : g === 'Wants' ? 'wants' : 'savings'))}</button>`).join('')}</div>
      </div>
      ${allocationStrip(s)}
      <div class="pace-list">${bars}</div>
      ${selDetail}
      <p class="fineprint">− / + moves the plan $25 · tick = day 20 of 30 · <a href="#/envelopes">All 16 envelopes →</a></p>
    </div>
    <div class="card">
      <div class="card-head"><h2>${esc(t(lang, 'trend'))}</h2>
        <div class="pills"><button class="pill-btn${state.chartMode === 'cushion' ? ' on' : ''}" data-action="chart-mode" data-mode="cushion">Cushion</button><button class="pill-btn${state.chartMode === 'sixmonth' ? ' on' : ''}" data-action="chart-mode" data-mode="sixmonth">6-Month</button></div>
      </div>
      ${state.chartMode === 'cushion' ? cushionChart() : sixMonthChart()}
      <div class="btn-row oneline"><span class="pending-note">${state.month === '2026-11' && s.scheduledTotal > 0 ? `Pending ${fmt(s.scheduledTotal)} · cleared ${fmt(CUSHION[19] + s.scheduledTotal)}` : state.month === '2026-11' ? `All cleared · balance ${fmt(CUSHION[19])}` : ''}</span><button class="btn btn-sm" data-action="export" data-kind="csv">${t(lang, 'csvBtn')}</button><button class="btn btn-sm" data-action="export" data-kind="json">${t(lang, 'jsonBtn')}</button><a class="btn btn-sm" href="#/ledger">${t(lang, 'openLedger')}</a></div>
      <div class="bills-head"><h3>${esc(t(lang, 'upcoming'))} · ${fmt(s.billsDue)} due</h3><a href="#/audit/payday">Payday Calendar →</a></div>
      ${billsHtml}
    </div>
  </section>
  <section class="card latest-card">
    <div class="card-head"><h2>${esc(t(lang, 'latest'))}</h2><a href="#/ledger">Full ledger →</a></div>
    <div class="latest-strip">${latest}</div>
  </section>`;
}
