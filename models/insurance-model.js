// Synthetic annual losses for the portfolio demonstration.
const InsuranceModel = (() => {
  const n = 10000;
  const minimum = 10000;

  // Mulberry32 (Tommy Ettinger). Midpoints keep uniforms strictly inside (0, 1).
  function generator(seed) {
    return function uniform() {
      seed = (seed + 0x6d2b79f5) | 0;
      let z = Math.imul(seed ^ (seed >>> 15), seed | 1);
      z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      return (((z ^ (z >>> 14)) >>> 0) + 0.5) / 4294967296;
    };
  }

  function simulate(lambda, shape, confidence) {
    if (!Number.isFinite(lambda) || lambda < 1 || lambda > 10 ||
        !Number.isFinite(shape) || shape < 2.1 || shape > 5 ||
        ![0.90, 0.95, 0.99].includes(confidence)) {
      throw new RangeError('Expected frequency 1–10, shape 2.1–5, and confidence 0.90, 0.95 or 0.99.');
    }
    const cutoff = Math.exp(-lambda);
    const losses = new Array(n);
    let total = 0, claims = 0, sumLogRatios = 0;
    for (let year = 0; year < n; year++) {
      // Reuse the same random draws for each year across slider settings.
      const uniform = generator(0xc0ffee + Math.imul(year, 0x9e3779b9));
      let product = 1, loss = 0;
      // Knuth's Poisson count. Each accepted event gets an independent
      // Pareto Type I severity via its inverse survival function.
      while ((product *= uniform()) > cutoff) {
        const severity = minimum * Math.pow(uniform(), -1 / shape);
        claims++;
        sumLogRatios += Math.log(severity / minimum);
        loss += severity;
      }
      losses[year] = loss;
      total += loss;
    }
    losses.sort((a, b) => a - b);
    const rank = Math.round(confidence * n);
    const tailCount = n - rank;
    let tailTotal = 0;
    for (let i = rank; i < n; i++) tailTotal += losses[i];
    return {
      n, mean: total / n, expected: lambda * minimum * shape / (shape - 1),
      claims, fittedShape: claims / sumLogRatios,
      quantile: losses[rank - 1], // Empirical quantile at the selected confidence.
      tvar: tailTotal / tailCount, tailCount, losses
    };
  }

  return {simulate};
})();
