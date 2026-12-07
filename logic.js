// Rental property investment maths. No dependencies.
function emi(principal, annualRatePct, years) {
  const n = years * 12, r = annualRatePct / 1200;
  if (principal <= 0) return 0;
  if (r === 0) return principal / n;
  const f = Math.pow(1 + r, n);
  return principal * r * f / (f - 1);
}
function balanceAfter(principal, annualRatePct, years, monthsPaid) {
  const r = annualRatePct / 1200, p = emi(principal, annualRatePct, years);
  if (r === 0) return Math.max(principal - p * monthsPaid, 0);
  const f = Math.pow(1 + r, monthsPaid);
  return Math.max(principal * f - p * (f - 1) / r, 0);
}
function irr(flows) {
  // bisection on annual flows, flows[0] is today
  const npv = r => flows.reduce((s, c, t) => s + c / Math.pow(1 + r, t), 0);
  let lo = -0.99, hi = 5;
  if (npv(lo) * npv(hi) > 0) return NaN;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; (npv(lo) * npv(mid) <= 0) ? hi = mid : lo = mid; }
  return (lo + hi) / 2;
}
function analyze(p) {
  const down = p.price * p.downPct / 100, loan = p.price - down, closing = p.price * p.closingPct / 100;
  const monthly = emi(loan, p.rate, p.tenure), emiYear = monthly * 12;
  const flows = [-(down + closing)], rows = [];
  let rent = p.rent * 12;
  for (let y = 1; y <= p.years; y++) {
    const gross = rent * (1 - p.vacancyPct / 100);
    const value = p.price * Math.pow(1 + p.appreciation / 100, y);
    const opex = rent * p.maintPct / 100 + p.propTax * Math.pow(1 + p.appreciation / 100, y - 1);
    const noi = gross - opex;
    const debt = y <= p.tenure ? emiYear : 0;
    let cf = noi - debt;
    const bal = balanceAfter(loan, p.rate, p.tenure, Math.min(y * 12, p.tenure * 12));
    let sale = 0;
    if (y === p.years) { sale = value * (1 - p.sellPct / 100) - bal; cf += sale; }
    flows.push(cf);
    rows.push({ year: y, rent: rent, noi, debt, cashflow: cf - sale, value, balance: bal });
    rent *= 1 + p.rentGrowth / 100;
  }
  const invested = down + closing;
  const profit = flows.slice(1).reduce((a, b) => a + b, 0) - invested;
  const y1 = rows[0];
  return {
    emi: monthly, down, loan, invested,
    grossYield: p.rent * 12 / p.price * 100,
    capRate: y1.noi / p.price * 100,
    cashOnCash: y1.cashflow / invested * 100,
    irr: irr(flows) * 100, profit, equityMultiple: (profit + invested) / invested, rows, flows,
  };
}
if (typeof module !== "undefined") module.exports = { emi, balanceAfter, irr, analyze };
