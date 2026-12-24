// Draws the article charts into public/charts/*.svg. Every value is calculated here from the
// assumptions stated in the article. Run after changing one: node scripts/charts.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const INK = '#191919', MUTED = '#666666', GRID = '#e7e7e7', AXIS = '#c2c2c2', S1 = '#257de0', S2 = '#f47230';
// 320 units wide with 14-15 unit text, so it stays readable on a phone
const W = 320, FONT = "system-ui,-apple-system,'PingFang TC','Noto Sans TC','Microsoft JhengHei',sans-serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size ?? 15}" fill="${o.fill ?? INK}" text-anchor="${o.anchor ?? 'start'}"${o.bold ? ' font-weight="600"' : ''}>${esc(s)}</text>`;
const save = (name, h, body) => writeFileSync(`public/charts/${name}.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" font-family="${FONT}"><rect width="${W}" height="${h}" fill="#ffffff"/>${body}</svg>\n`);
/** Bar with a square baseline and a rounded data end. */
const bar = (x, y, w, h, fill, r = 4) => `<path d="M${x} ${y}h${(w - r).toFixed(1)}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${(w - r).toFixed(1)}z" fill="${fill}"/>`;
const legend = (names, y) => {
  let x = 0;
  return names.map((n, i) => {
    const out = `<rect x="${x}" y="${y - 10}" width="12" height="12" rx="2" fill="${[S1, S2][i]}"/>${text(x + 18, y, n, { fill: MUTED, size: 14 })}`;
    x += 34 + [...n].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 14 : 7.2), 0);
    return out;
  }).join('');
};

/** Horizontal bars. Label above each bar, value at the tip. rows: [label, value, valueLabel] */
function bars(name, rows) {
  const max = Math.max(...rows.map((r) => r[1])), step = 50;
  const body = rows.map(([label, v, vl], i) => {
    const y = i * step, w = (v / max) * 222;
    return text(0, y + 15, label, { fill: MUTED, size: 14 }) + bar(0, y + 22, w, 18, S1) + text(w + 8, y + 36, vl, { bold: true });
  }).join('');
  save(name, rows.length * step, body);
}

/** Stacked horizontal bars of two parts. rows: [label, a, b, totalLabel] */
function stacked(name, names, rows) {
  const max = Math.max(...rows.map((r) => r[1] + r[2])), step = 50, top = 26;
  const body = rows.map(([label, a, b, vl], i) => {
    const y = top + i * step, wa = (a / max) * 222, wb = (b / max) * 222;
    return text(0, y + 15, label, { fill: MUTED, size: 14 }) + `<rect x="0" y="${y + 22}" width="${(wa - 2).toFixed(1)}" height="18" fill="${S1}"/>` + bar(wa, y + 22, wb, 18, S2) + text(wa + wb + 8, y + 36, vl, { bold: true });
  }).join('');
  save(name, top + rows.length * step, legend(names, 14) + body);
}

/** One or two lines over years. series: [{name, points: [[x, y]]}]; marks: [seriesIndex, x, y, label, dy, anchor] */
function lines(name, { series, xMax, yMax, yTicks, xTicks, fy, fx, marks }) {
  const L = 44, R = 314, T = 40, B = 226, X = (x) => L + (x / xMax) * (R - L), Y = (y) => B - (y / yMax) * (B - T);
  const grid = yTicks.map((t) => `<path d="M${L} ${Y(t).toFixed(1)}H${R}" stroke="${t ? GRID : AXIS}"/>${text(L - 6, Y(t) + 4, fy(t), { fill: MUTED, size: 13, anchor: 'end' })}`).join('')
    + xTicks.map((t) => text(X(t), B + 18, fx(t), { fill: MUTED, size: 13, anchor: t === 0 ? 'start' : t === xMax ? 'end' : 'middle' })).join('');
  const paths = series.map((s, i) => `<path d="M${s.points.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')}" fill="none" stroke="${[S1, S2][i]}" stroke-width="2" stroke-linejoin="round"/>`).join('');
  const labels = marks.map(([i, x, y, l, dy, anchor]) => `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="4" fill="${[S1, S2][i]}" stroke="#ffffff" stroke-width="2"/>${text(X(x), Y(y) + dy, l, { size: 14, bold: true, anchor })}`).join('');
  save(name, 250, legend(series.map((s) => s.name), 14) + grid + paths + labels);
}

// ---- Formulas (same as the calculators) ----
const pmt = (p, rate, years) => { const r = rate / 1200, n = years * 12; return (p * r) / (1 - (1 + r) ** -n); };
const interest = (p, rate, years) => pmt(p, rate, years) * years * 12 - p;
const balance = (p, rate, years, paid) => { const r = rate / 1200, m = pmt(p, rate, years); return p * (1 + r) ** paid - (m * ((1 + r) ** paid - 1)) / r; };
const n0 = (v) => Math.round(v).toLocaleString('en-US');
const wan = (v) => `${n0(v / 1e4)} 萬元`;
const mil = (v, d = 2) => `NT$${(v / 1e6).toFixed(d)}M`;

mkdirSync('public/charts', { recursive: true });

// Prepay NT$1M after year 5 of a NT$10M, 2.2%, 30-year loan
{
  const P = 1e7, m = pmt(P, 2.2, 30), left = balance(P, 2.2, 30, 60), r = 2.2 / 1200, after = left - 1e6;
  const base = m * 360 - P, lower = m * 60 + pmt(after, 2.2, 25) * 300 + 1e6 - P;
  const n = -Math.log(1 - (after * r) / m) / Math.log(1 + r), shorter = m * 60 + m * n + 1e6 - P;
  bars('prepay-mortgage', [['不提前還款', base, wan(base)], ['提前還 100 萬，降低月付金', lower, wan(lower)], ['提前還 100 萬，縮短年限', shorter, wan(shorter)]]);
}
// Years to 25x spending at a 5% real return, saved and compounded monthly, starting from zero
{
  const years = (s) => Math.log(1 + (25 * (1 - s) * 0.05) / s) / (12 * Math.log(1 + 0.05 / 12));
  bars('savings-rate', [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map((s) => { const y = years(s); return [`儲蓄率 ${Math.round(s * 100)}%`, y, `約 ${n0(y)} 年`]; }));
}
// NT$10,000 a month for 20 years
stacked('etf-dca-20-years', ['投入的本金', '複利收益'], [4, 6, 8].map((r) => {
  const i = r / 1200, fv = (1e4 * ((1 + i) ** 240 - 1)) / i;
  return [`年化報酬 ${r}%`, 24e5, fv - 24e5, wan(fv)];
}));
// Purchasing power of NT$1M
{
  const pts = (r) => Array.from({ length: 31 }, (_, x) => [x, 100 / (1 + r) ** x]);
  lines('inflation-trap', {
    series: [{ name: '通膨率 2%', points: pts(0.02) }, { name: '通膨率 3%', points: pts(0.03) }], xMax: 30, yMax: 100,
    yTicks: [0, 25, 50, 75, 100], xTicks: [0, 10, 20, 30], fy: (t) => (t ? `${t}萬` : '0'), fx: (t) => (t ? `${t} 年後` : '現在'),
    marks: [[0, 30, 100 / 1.02 ** 30, `${(100 / 1.02 ** 30).toFixed(1)} 萬`, -16, 'end'], [1, 30, 100 / 1.03 ** 30, `${(100 / 1.03 ** 30).toFixed(1)} 萬`, 22, 'end']],
  });
}
// Total interest by term, NT$10M at 2.2%
bars('mortgage-term', [20, 30, 40].map((y) => { const v = interest(1e7, 2.2, y); return [`貸款 ${y} 年`, v, wan(v)]; }));
bars('mortgage-term-en', [20, 30, 40].map((y) => { const v = interest(1e7, 2.2, y); return [`${y}-year loan`, v, mil(v)]; }));
// Equal payment vs equal principal
{
  const m = pmt(1e7, 2.2, 30), k = 1e7 / 360, r = 2.2 / 1200;
  const at = (i) => [i / 12, k + (1e7 - k * i) * r], ep = [at(0), at(359)]; // the payment falls in a straight line
  lines('equal-payment-vs-equal-principal', {
    series: [{ name: '本息平均攤還', points: [[0, m], [30, m]] }, { name: '本金平均攤還', points: ep }], xMax: 30, yMax: 50000,
    yTicks: [0, 1e4, 2e4, 3e4, 4e4, 5e4], xTicks: [0, 10, 20, 30], fy: (t) => (t ? `${t / 1e4}萬` : '0'), fx: (t) => (t ? `${t} 年` : '開始'),
    marks: [[0, 30, m, `${n0(m)} 元`, -12, 'end'], [1, 0, ep[0][1], `${n0(ep[0][1])} 元`, -10, 'start'], [1, 359 / 12, ep[1][1], `${n0(ep[1][1])} 元`, 24, 'end']],
  });
}
// New youth housing loan: 40 years with a 5-year grace period, NT$10M
{
  const g = (1e7 * 1.775) / 1200, a = pmt(1e7, 1.775, 35), b = pmt(1e7, 2.15, 35);
  bars('new-youth-housing-loan', [['第 1～5 年（只繳利息，1.775%）', g, `${n0(g)} 元`], ['第 6 年起（利率仍是 1.775%）', a, `${n0(a)} 元`], ['第 6 年起（利率升到 2.15%）', b, `${n0(b)} 元`]]);
}
// Grace period: NT$15M, 2.1%, 30 years
{
  const a = pmt(15e6, 2.1, 30), g = (15e6 * 2.1) / 1200, b = pmt(15e6, 2.1, 25);
  const draw = (name, names, fy, fx, unit) => lines(name, {
    series: [{ name: names[0], points: [[0, a], [30, a]] }, { name: names[1], points: [[0, g], [5, g], [5, b], [30, b]] }], xMax: 30, yMax: 8e4,
    yTicks: [0, 2e4, 4e4, 6e4, 8e4], xTicks: [0, 5, 10, 20, 30], fy, fx,
    marks: [[0, 30, a, unit(a), 22, 'end'], [1, 0, g, unit(g), 22, 'start'], [1, 30, b, unit(b), -12, 'end']],
  });
  draw('grace-period', ['沒有寬限期', '寬限期 5 年'], (t) => (t ? `${t / 1e4}萬` : '0'), (t) => (t ? `${t} 年` : '開始'), (v) => `${n0(v)} 元`);
  draw('grace-period-en', ['No grace period', 'Five-year grace period'], (t) => (t ? `${t / 1e3}k` : '0'), (t) => (t ? (t === 30 ? '30 years' : `${t}`) : 'Start'), (v) => `NT$${n0(v)}`);
}
// FIRE target after 15 years of inflation, NT$80,000 a month today
{
  const t = (r) => 8e4 * 12 * 25 * (1 + r) ** 15, rs = [0, 0.02, 0.025, 0.03], pc = (r) => +(r * 100).toFixed(1);
  bars('fire-inflation', rs.map((r) => [r ? `通膨率 ${pc(r)}%` : '不考慮通膨', t(r), wan(t(r))]));
  bars('fire-inflation-en', rs.map((r) => [r ? `${pc(r)}% inflation` : 'Inflation ignored', t(r), mil(t(r), 1)]));
}
// Cash drag: shares 7%, cash 1%
{
  const v = (c) => c * 1 + (1 - c) * 7, cs = [0.2, 0.5, 0.7];
  bars('cash-drag', cs.map((c) => [`現金佔 ${c * 100}%`, v(c), `${v(c).toFixed(1)}%`]));
  bars('cash-drag-en', cs.map((c) => [`${c * 100}% in cash`, v(c), `${v(c).toFixed(1)}%`]));
}
// UK: £250,000 over 25 years, two years at 4.5%, then a new rate for the remaining 23 years
{
  const now = pmt(25e4, 4.5, 25), left = balance(25e4, 4.5, 25, 24), v = (r) => pmt(left, r, 23), g = (x) => `£${n0(x)}`;
  bars('uk-remortgage', [['原本的固定利率 4.5%', now, g(now)], ['新固定方案 5.5%', v(5.5), g(v(5.5))], ['新固定方案 6.0%', v(6), g(v(6))], ['轉入 SVR 7.5%', v(7.5), g(v(7.5))]]);
  bars('uk-remortgage-en', [['Current fix at 4.5%', now, g(now)], ['New fix at 5.5%', v(5.5), g(v(5.5))], ['New fix at 6.0%', v(6), g(v(6))], ['Lender’s SVR at 7.5%', v(7.5), g(v(7.5))]]);
}
// US: $400,000, 30-year at 7.11% vs 15-year at 6.45%
{
  const a = interest(4e5, 7.11, 30), b = interest(4e5, 6.45, 15);
  bars('us-30-vs-15', [['30 年固定 7.11%', a, `${(a / 1e4).toFixed(1)} 萬美元`], ['15 年固定 6.45%', b, `${(b / 1e4).toFixed(1)} 萬美元`]]);
  bars('us-30-vs-15-en', [['30-year fixed at 7.11%', a, `$${n0(a / 1e3)}k`], ['15-year fixed at 6.45%', b, `$${n0(b / 1e3)}k`]]);
}
// Rule of 72: exact doubling time
{
  const y = (r) => Math.log(2) / Math.log(1 + r / 100), rs = [1, 2, 4, 6, 8, 10];
  bars('rule-of-72', rs.map((r) => [`年報酬率 ${r}%`, y(r), `${y(r).toFixed(1)} 年`]));
  bars('rule-of-72-en', rs.map((r) => [`${r}% a year`, y(r), `${y(r).toFixed(1)} years`]));
}
