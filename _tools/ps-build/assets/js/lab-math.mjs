/**
 * 시뮬레이터 수학 — DOM을 모르는 순수 함수만 둔다. Node 테스트(test/lab-math.test.mjs)와
 * 브라우저(lab.js)가 함께 쓴다. 배포본에서는 build.mjs가 lab.js와 합쳐 classic script로 낸다.
 */

/** 표준정규 CDF — erf 근사(Abramowitz–Stegun 7.1.26, 오차 < 1.5e-7). */
export function normCdf(z) {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

export function normPdf(x, mu = 0, sd = 1) {
  const z = (x - mu) / sd;
  return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
}

/** 표준정규 역함수 — Acklam 근사(상대오차 < 1.2e-9). */
export function normInv(p) {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const lo = 0.02425;
  let q, r;
  if (p < lo) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= 1 - lo) {
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

/** 정규난수 — Box–Muller. rand는 [0,1) 난수 함수(테스트에서 고정 시드를 넣는다). */
export function randNormal(rand = Math.random) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/** S1 모집단 세 가지. mean·sd는 이론값, range는 그림의 x축. */
export const POPULATIONS = {
  uniform: { label: '균등', mean: 0.5, sd: Math.sqrt(1 / 12), range: [0, 1], draw: (r) => r() },
  skewed: { label: '오른쪽 꼬리', mean: 1, sd: 1, range: [0, 6], draw: (r) => { let u = 0; while (u === 0) u = r(); return -Math.log(u); } },
  bimodal: {
    label: '봉우리 둘', mean: 0, sd: Math.sqrt(0.36 + 2.25), range: [-4, 4],
    draw: (r) => (r() < 0.5 ? -1.5 : 1.5) + 0.6 * randNormal(r),
  },
};

export function sampleMean(pop, n, rand = Math.random) {
  let s = 0;
  for (let i = 0; i < n; i++) s += pop.draw(rand);
  return s / n;
}

/** 값 배열 → 구간별 개수. 범위 밖 값은 양 끝 구간에 넣지 않고 버린다. */
export function histogram(values, [lo, hi], bins) {
  const counts = new Array(bins).fill(0);
  const w = (hi - lo) / bins;
  for (const v of values) {
    if (v < lo || v > hi) continue;
    counts[Math.min(bins - 1, Math.floor((v - lo) / w))] += 1;
  }
  return counts;
}

export function meanSd(values) {
  const n = values.length;
  if (!n) return { mean: NaN, sd: NaN };
  const m = values.reduce((a, b) => a + b, 0) / n;
  const v = n > 1 ? values.reduce((a, b) => a + (b - m) * (b - m), 0) / (n - 1) : 0;
  return { mean: m, sd: Math.sqrt(v) };
}

/** S2: σ를 아는 z-구간 하나. */
export function zInterval(mean, sigma, n, level) {
  const z = normInv(1 - (1 - level) / 2);
  const half = z * sigma / Math.sqrt(n);
  return { lo: mean - half, hi: mean + half, half };
}

/**
 * S3: 두 독립표본 평균 비교의 검정력. 집단당 n, 효과크기 d.
 * 정규근사에 t-검정 보정(n에서 z²/4를 뺌, Guenther 1981)을 넣어
 * 개념 문서의 수치(d=0.5·n=64 → 80%, d=0.2 → 394명)와 맞춘다.
 */
export function power(d, n, alpha = 0.05, tails = 2) {
  const z = normInv(1 - alpha / tails);
  const nEff = Math.max(1, n - (z * z) / 4);
  const ncp = Math.abs(d) * Math.sqrt(nEff / 2);
  const p = normCdf(ncp - z);
  return tails === 2 ? p + normCdf(-ncp - z) : p;
}

export function ncpOf(d, n, alpha = 0.05, tails = 2) {
  const z = normInv(1 - alpha / tails);
  return Math.abs(d) * Math.sqrt(Math.max(1, n - (z * z) / 4) / 2);
}

/** 검정력 target에 필요한 집단당 최소 n. */
export function nForPower(d, alpha = 0.05, target = 0.8, tails = 2) {
  if (!d) return Infinity;
  const za = normInv(1 - alpha / tails);
  const zb = normInv(target);
  return Math.ceil(2 * ((za + zb) / d) ** 2 + (za * za) / 4);
}

/**
 * S4: N명 자연빈도. 기대 인원을 최대잉여법으로 반올림해 합이 정확히 N이 되게 한다.
 * ppv는 반올림 전 값으로 계산한다.
 */
export function bayesGrid(prev, sens, spec, N = 1000) {
  const exp = {
    tp: N * prev * sens,
    fn: N * prev * (1 - sens),
    fp: N * (1 - prev) * (1 - spec),
    tn: N * (1 - prev) * spec,
  };
  const keys = Object.keys(exp);
  const out = {};
  let used = 0;
  for (const k of keys) { out[k] = Math.floor(exp[k]); used += out[k]; }
  keys
    .map((k) => ({ k, r: exp[k] - Math.floor(exp[k]) }))
    .sort((a, b) => b.r - a.r)
    .slice(0, N - used)
    .forEach(({ k }) => { out[k] += 1; });
  const pos = exp.tp + exp.fp;
  return { ...out, ppv: pos ? exp.tp / pos : 0, npv: (exp.tn + exp.fn) ? exp.tn / (exp.tn + exp.fn) : 0 };
}
