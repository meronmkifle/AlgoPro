// Run with: node tests/engine.test.js
// Loads the engine straight out of AlgoPro.html, so the shipped code is what gets tested.
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'AlgoPro.html'), 'utf8');
const mod = { exports: {} }; new Function('module', html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1])(mod); const AP = mod.exports;
const near = (a, b, e = 1e-6) => assert(Math.abs(a - b) <= e, `${a} vs ${b}`);
let n = 0; const test = (t, f) => { f(); n++; console.log('ok  ' + t); };
const D = (y, m, d) => Date.UTC(y, m - 1, d);
const S = (name, trades, o = {}) => ({ name, on: true, size: 1, fx: 1, stop: 0, cls: 'Other', step: .1, trades: trades.map(t => ({ e: null, mae: 0, mfe: 0, c: 0, n: 1, ...t })), ...o });

test('money formats', () => { near(AP.money('-$1,234.50'), -1234.5); near(AP.money('($1,234.50)'), -1234.5); near(AP.money('1.234,50 €'), 1234.5); near(AP.money('-€20'), -20); near(AP.money('$12,000'), 12000); });
test('period export, newest first', () => { const p = AP.parse('Period,#,Cum. net profit,Net profit,Commission,Avg. MAE,Avg. MFE,\n03/02/2020 9:00 PM,2,$60.00,-$40.00,$5.00,$80.00,$10.00,\n02/01/2020 9:00 PM,1,$100.00,$100.00,$5.00,$30.00,$120.00,\n'); assert.equal(p.kind, 'period'); assert.equal(p.recon, true); assert.equal(p.order, 'day/month'); assert.equal(p.trades[0].p, 100); assert.equal(p.trades[1].mae, 80); });
test('month/day detected from sort order', () => { const p = AP.parse('Period,#,Net profit\n1/2/2020,1,$1\n2/3/2020,2,$1\n3/1/2020,3,$1\n4/2/2020,4,$1\n'); assert.equal(p.order, 'month/day'); });
test('trades export, semicolons and decimal commas', () => { const p = AP.parse('Trade number;Instrument;Entry time;Exit time;Profit;Commission;MAE;MFE;\n1;ES 03-20;02.01.2020 09:30:00;13.01.2020 16:00:00;1.250,50 €;5,00 €;300,00 €;1.400,00 €;\n'); assert.equal(p.kind, 'trades'); assert.equal(p.inst, 'ES'); near(p.trades[0].p, 1250.5); assert.equal(p.trades[0].e, Date.UTC(2020, 0, 2, 9, 30)); });
test('percent and unknown files are refused', () => { assert.throws(() => AP.parse('Period,Net profit\n01/01/2020,1.2%\n'), /percent/); assert.throws(() => AP.parse('a,b\n1,2\n'), /recognised/); });
test('drawdown with open losses', () => { near(AP.closedDD([100, -30, -40, 200]), 70); near(AP.floatDD1([{ p: 100, mae: 20 }, { p: 50, mae: 90 }]), 90); });
test('overlapping open losses add, separate ones do not', () => { const mk = d => { const t = []; for (let i = 0; i < 12; i++) t.push({ t: D(2020, i + 1, d), p: 10, mae: 100 }); return t; }, q = { window: 0, hold: 10 }; near(AP.path(AP.build([S('a', mk(5)), S('b', mk(8))], q), [1, 1]).fdd, 200); near(AP.path(AP.build([S('a', mk(5)), S('b', mk(20))], q), [1, 1]).fdd, 100); });
test('open-loss multiplier reaches history and simulation', () => { const t = []; for (let i = 0; i < 24; i++) t.push({ t: D(2020 + (i / 12 | 0), i % 12 + 1, 5), p: 10, mae: 100 }); const f = k => { const P = AP.path(AP.build([S('a', t)], { window: 0, hold: 10, stress: k }), [1]); return [P.fdd, AP.monte(P).p95]; }, a = f(1), b = f(2); near(b[0], 200); assert(b[1] > a[1] * 1.5); });
test('equal risk contribution', () => { const C = [[1, .8, .1], [.8, 1, .1], [.1, .1, 1]], w = AP.erc(C), v = w.map((q, i) => q * AP.sum(C[i].map((c, j) => c * w[j]))); near(v[0], v[2], 1e-9); assert(w[2] > w[0]); });
test('all methods return usable weights', () => { const R = []; let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647 - .45; for (let i = 0; i < 4; i++) R.push(Array.from({ length: 120 }, r)); for (const [id] of AP.METHODS) { const w = AP.weights(id, R, [1, 2, 3, 4], ['A', 'A', 'B', 'C']); assert(w.every(x => isFinite(x) && x >= 0) && AP.sum(w) > 0, id); } });
test('asset-class groups split risk between classes first', () => { const w = AP.hand([[1, 1, 0], [1, 1, 0], [0, 0, 1]], ['A', 'A', 'B']); near(w[0] + w[1], .5, 1e-9); });
test('drawdown limit is respected after sizing', () => { const L = AP.demo().map(d => S(d.name, AP.parse(d.csv).trades)), set = { capital: 1e5, ddLimit: .2, volTarget: .15, hold: 10, cut: .5, window: 0, years: 8 }, B = AP.build(L, set), z = AP.size(B, AP.methodSizes('hand', B), set), P = AP.path(B, z.x); assert(P.fdd <= 20000 && AP.monte(P, { cut: .5, years: 8 }).p95 <= 20000 * 1.1); });
test('stop overlay', () => { const s = S('a', [{ t: D(2020, 1, 1), p: 500, mae: 300, c: 5 }], { stop: 200 }); near(AP.eff(s)[0].p, -205); near(AP.eff(s)[0].mae, 200); });
test('normal distribution helpers', () => { near(AP.Phi(1.959964), .975, 1e-5); near(AP.PhiInv(.95), 1.644854, 1e-4); });
console.log(n + ' tests passed');
