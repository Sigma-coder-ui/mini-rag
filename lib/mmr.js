const cos = (a, b) => {
  let d = 0, x = 0, y = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2; }
  return d / (Math.sqrt(x * y) || 1);
};

// Maximal Marginal Relevance: keep relevant matches, skip near-duplicates.
export function mmr(matches, k, lambda = 0.7) {
  const pool = [...matches], picked = [];
  while (pool.length && picked.length < k) {
    const score = m => lambda * m.score -
      (1 - lambda) * Math.max(0, ...picked.map(p => cos(m.values, p.values)));
    let best = 0;
    pool.forEach((m, i) => { if (score(m) > score(pool[best])) best = i; });
    picked.push(pool.splice(best, 1)[0]);
  }
  return picked;
}
