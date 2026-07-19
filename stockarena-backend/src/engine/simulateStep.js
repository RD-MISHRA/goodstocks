// Shared price-simulation step: GBM + mean reversion + circuit clamp.
// Used by both the live 1s tick (PriceEngine) and the synthetic daily backfill,
// so historical bars and live prices come from the same model.

function randomNormal() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// One geometric-Brownian-motion step with mean reversion toward basePrice,
// clamped to the stock's circuit band. Returns a price rounded to 2 decimals.
//   lastPrice    - previous price
//   stock        - registry entry (basePrice, drift, volatility, meanReversionSpeed)
//   dt           - time step in years (1/(252*6.5*3600) per second, 1/252 per day)
//   volMultiplier- session volatility multiplier (default 1)
function simulateNextPrice(lastPrice, stock, dt, volMultiplier = 1) {
  const effectiveVol = stock.volatility * volMultiplier;
  const Z = randomNormal();

  let newPrice = lastPrice * Math.exp(
    (stock.drift - 0.5 * effectiveVol * effectiveVol) * dt +
    effectiveVol * Math.sqrt(dt) * Z
  );

  // mean reversion
  const pull = stock.meanReversionSpeed * (stock.basePrice - newPrice) / stock.basePrice * dt * 10;
  newPrice = newPrice + newPrice * pull;

  // clamp to circuit band
  newPrice = Math.max(stock.basePrice * 0.20, newPrice);
  newPrice = Math.min(stock.basePrice * 4.00, newPrice);

  return Math.round(newPrice * 100) / 100;
}

module.exports = { simulateNextPrice, randomNormal };
