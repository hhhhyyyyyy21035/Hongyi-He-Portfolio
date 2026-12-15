// Illustrative data only. Each pair is a separate, invented price-change event.
// Units are percentages: x = price change, y = change in cases ordered.
// Promotions coincide with discounts and extra orders in this example.
const PricingModel = (() => {
  const regular = [
    [-7.5, 3.3], [-6, -2.5], [-5, 8.2], [-4.5, 0.6], [-4, -5.5],
    [-3.5, 4.4], [-3, -1.1], [-2.5, 6.5], [-2, 2.3], [-1.5, -5.2],
    [1.5, 3.1], [2.5, -3.8], [3, 6.2], [3.5, -6.1], [4.5, 0.9],
    [5, -4.5], [5.5, 3.5], [6.5, -7.5], [7, -0.2], [8, 2.7]
  ];
  const promotions = [
    [-9, 15.1], [-8, 11.9], [-6.5, 18.1], [-5.5, 8.9],
    [-4.5, 12.5], [-3, 8.4], [-2, 10.1]
  ];

  function fit(includePromos) {
    const all = [
      ...regular.map(([x, y]) => ({ x, y, promo: false })),
      ...promotions.map(([x, y]) => ({ x, y, promo: true }))
    ];
    const rows = includePromos ? all : all.filter(row => !row.promo);
    const n = rows.length;
    const reps = 2000;
    // Restart the Park–Miller generator on each fit to make toggling reproducible.
    let seed = 47169203;
    function draw() {
      seed = (48271 * seed) % 2147483647;
      return rows[Math.floor((seed / 2147483647) * n)];
    }
    // Resample whole (x, y) events with replacement and refit through zero.
    function throughZero(resample) {
      let xy = 0, xx = 0;
      for (let i = 0; i < n; i++) {
        const { x, y } = resample ? draw() : rows[i];
        xy += x * y;
        xx += x * x;
      }
      return xy / xx;
    }
    const slope = throughZero(false);
    const estimates = Array.from({ length: reps }, () => throughZero(true));
    estimates.sort((a, b) => a - b);
    function percentile(p) {
      const index = p * (reps - 1);
      const i = Math.floor(index);
      return estimates[i] + (index - i) * (estimates[i + 1] - estimates[i]);
    }
    return { all, slope, low: percentile(0.025), high: percentile(0.975), n, reps };
  }

  return { fit };
})();
