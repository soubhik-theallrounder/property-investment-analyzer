const assert = require("assert");
const L = require("./logic.js");
const close = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, `${a} vs ${b}`);

close(L.emi(1000000, 9, 20), 8997.26, 0.01);
close(L.emi(120000, 0, 1), 10000);
// balance falls to zero at the end of tenure and equals principal at the start
close(L.balanceAfter(1000000, 9, 20, 0), 1000000, 1e-6);
close(L.balanceAfter(1000000, 9, 20, 240), 0, 0.01);
// IRR: -100 now, 110 next year is 10 percent
close(L.irr([-100, 110]), 0.10, 1e-6);
close(L.irr([-100, 0, 121]), 0.10, 1e-6);

const base = { price: 8000000, downPct: 25, closingPct: 7, rate: 8.75, tenure: 20, rent: 25000, vacancyPct: 5, maintPct: 10, propTax: 12000, appreciation: 5, rentGrowth: 5, years: 10, sellPct: 2 };
const a = L.analyze(base);
close(a.down, 2000000); close(a.loan, 6000000);
close(a.grossYield, 25000 * 12 / 8000000 * 100);
assert.strictEqual(a.rows.length, 10);
assert(a.flows.length === 11 && a.flows[0] === -(2000000 + 560000));
// more appreciation, better return
assert(L.analyze({ ...base, appreciation: 8 }).irr > a.irr);
// higher rate, worse return
assert(L.analyze({ ...base, rate: 11 }).irr < a.irr);
// all cash purchase has no debt service
const cash = L.analyze({ ...base, downPct: 100 });
assert(cash.rows.every(r => r.debt === 0));
console.log("all property tests passed");
