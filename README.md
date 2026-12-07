# property-investment-analyzer

A web app for checking a rental property purchase before you commit. Enter the price, loan, rent and growth assumptions and it shows the EMI, gross yield, cap rate, year one cash on cash return, the IRR over your holding period, and a year by year cash flow table. A small grid shows how the IRR changes if price growth or rent growth turn out different from what you assumed.

**Live app:** https://soubhik-theallrounder.github.io/property-investment-analyzer/

## What it leaves out
No income tax, no loan prepayments, and vacancy is a flat percentage. It is meant to compare scenarios quickly, not to replace a proper tax and legal check.

## Run it
Open `index.html` in a browser. The maths is in `logic.js` and `node test.js` runs the tests (EMI against a known value, loan balance reaching zero, IRR on simple cases, and direction checks).

MIT licensed.
