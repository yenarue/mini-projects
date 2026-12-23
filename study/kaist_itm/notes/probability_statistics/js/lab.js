// 이 파일은 빌드 산출물이다 — assets/js/lab-math.mjs + assets/js/lab.js를
// _tools/ps-build/lib/scripts.mjs가 합쳐 classic script로 만든 것이다.
// 소스를 고치려면 위 두 파일을 고치고 node build.mjs를 다시 돌려라.
/**
 * 시뮬레이터 수학 — DOM을 모르는 순수 함수만 둔다. Node 테스트(test/lab-math.test.mjs)와
 * 브라우저(lab.js)가 함께 쓴다. 배포본에서는 build.mjs가 lab.js와 합쳐 classic script로 낸다.
 */

/** 표준정규 CDF — erf 근사(Abramowitz–Stegun 7.1.26, 오차 < 1.5e-7). */
function normCdf(z) {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

function normPdf(x, mu = 0, sd = 1) {
  const z = (x - mu) / sd;
  return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
}

/** 표준정규 역함수 — Acklam 근사(상대오차 < 1.2e-9). */
function normInv(p) {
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
function randNormal(rand = Math.random) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/** S1 모집단 세 가지. mean·sd는 이론값, range는 그림의 x축. */
const POPULATIONS = {
  uniform: { label: '균등', mean: 0.5, sd: Math.sqrt(1 / 12), range: [0, 1], draw: (r) => r() },
  skewed: { label: '오른쪽 꼬리', mean: 1, sd: 1, range: [0, 6], draw: (r) => { let u = 0; while (u === 0) u = r(); return -Math.log(u); } },
  bimodal: {
    label: '봉우리 둘', mean: 0, sd: Math.sqrt(0.36 + 2.25), range: [-4, 4],
    draw: (r) => (r() < 0.5 ? -1.5 : 1.5) + 0.6 * randNormal(r),
  },
};

function sampleMean(pop, n, rand = Math.random) {
  let s = 0;
  for (let i = 0; i < n; i++) s += pop.draw(rand);
  return s / n;
}

/** 값 배열 → 구간별 개수. 범위 밖 값은 양 끝 구간에 넣지 않고 버린다. */
function histogram(values, [lo, hi], bins) {
  const counts = new Array(bins).fill(0);
  const w = (hi - lo) / bins;
  for (const v of values) {
    if (v < lo || v > hi) continue;
    counts[Math.min(bins - 1, Math.floor((v - lo) / w))] += 1;
  }
  return counts;
}

function meanSd(values) {
  const n = values.length;
  if (!n) return { mean: NaN, sd: NaN };
  const m = values.reduce((a, b) => a + b, 0) / n;
  const v = n > 1 ? values.reduce((a, b) => a + (b - m) * (b - m), 0) / (n - 1) : 0;
  return { mean: m, sd: Math.sqrt(v) };
}

/** S2: σ를 아는 z-구간 하나. */
function zInterval(mean, sigma, n, level) {
  const z = normInv(1 - (1 - level) / 2);
  const half = z * sigma / Math.sqrt(n);
  return { lo: mean - half, hi: mean + half, half };
}

/**
 * S3: 두 독립표본 평균 비교의 검정력. 집단당 n, 효과크기 d.
 * 정규근사에 t-검정 보정(n에서 z²/4를 뺌, Guenther 1981)을 넣어
 * 개념 문서의 수치(d=0.5·n=64 → 80%, d=0.2 → 394명)와 맞춘다.
 */
function power(d, n, alpha = 0.05, tails = 2) {
  const z = normInv(1 - alpha / tails);
  const nEff = Math.max(1, n - (z * z) / 4);
  const ncp = Math.abs(d) * Math.sqrt(nEff / 2);
  const p = normCdf(ncp - z);
  return tails === 2 ? p + normCdf(-ncp - z) : p;
}

function ncpOf(d, n, alpha = 0.05, tails = 2) {
  const z = normInv(1 - alpha / tails);
  return Math.abs(d) * Math.sqrt(Math.max(1, n - (z * z) / 4) / 2);
}

/** 검정력 target에 필요한 집단당 최소 n. */
function nForPower(d, alpha = 0.05, target = 0.8, tails = 2) {
  if (!d) return Infinity;
  const za = normInv(1 - alpha / tails);
  const zb = normInv(target);
  return Math.ceil(2 * ((za + zb) / d) ** 2 + (za * za) / 4);
}

/**
 * S4: N명 자연빈도. 기대 인원을 최대잉여법으로 반올림해 합이 정확히 N이 되게 한다.
 * ppv는 반올림 전 값으로 계산한다.
 */
function bayesGrid(prev, sens, spec, N = 1000) {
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

(function () {
  'use strict';

  var SCN = {};
  try { SCN = JSON.parse(document.getElementById('lab-scenarios').textContent); } catch (e) {}

  function fmt(x, d) { return Number(x).toFixed(d == null ? 2 : d); }
  function pct(x, d) { return (x * 100).toFixed(d == null ? 1 : d) + '%'; }
  function num(x) { return Number(x).toLocaleString('ko-KR'); }

  // SVG 조각을 문자열로 쌓는다. 색은 CSS 변수(ps.css의 --c1·--c2·--c3)를 쓴다.
  function rect(x, y, w, h, cls) { return '<rect x="' + fmt(x, 1) + '" y="' + fmt(y, 1) + '" width="' + fmt(Math.max(0, w), 1) + '" height="' + fmt(Math.max(0, h), 1) + '" class="' + cls + '"/>'; }
  function line(x1, y1, x2, y2, cls) { return '<line x1="' + fmt(x1, 1) + '" y1="' + fmt(y1, 1) + '" x2="' + fmt(x2, 1) + '" y2="' + fmt(y2, 1) + '" class="' + cls + '"/>'; }
  function text(x, y, s, cls, anchor) { return '<text x="' + fmt(x, 1) + '" y="' + fmt(y, 1) + '" class="' + (cls || 'ax-t') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function path(pts, cls, close) {
    if (!pts.length) return '';
    var d = 'M' + pts.map(function (p) { return fmt(p[0], 1) + ',' + fmt(p[1], 1); }).join('L') + (close ? 'Z' : '');
    return '<path d="' + d + '" class="' + cls + '"/>';
  }
  function setSvg(svg, html, label) {
    svg.innerHTML = html;
    if (label) svg.setAttribute('aria-label', label);
  }

  // 세그먼트 버튼·슬라이더 공통 처리
  function bindControls(root, state, onChange) {
    root.querySelectorAll('.sim-controls .seg').forEach(function (seg) {
      var key = seg.getAttribute('data-ctl');
      seg.querySelectorAll('button').forEach(function (b) {
        if (b.getAttribute('aria-pressed') !== 'true') b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          pressSeg(seg, b.getAttribute('data-v'));
          var v = b.getAttribute('data-v');
          state[key] = isNaN(Number(v)) ? v : Number(v);
          onChange(key, true);
        });
      });
    });
    root.querySelectorAll('.sim-controls select[data-ctl]').forEach(function (sel) {
      var key = sel.getAttribute('data-ctl');
      sel.addEventListener('change', function () { state[key] = Number(sel.value); onChange(key, true); });
    });
    root.querySelectorAll('.sim-controls input[type=range]').forEach(function (inp) {
      var key = inp.getAttribute('data-ctl');
      inp.addEventListener('input', function () { state[key] = Number(inp.value); onChange(key, true); });
    });
  }
  function pressSeg(seg, v) {
    seg.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-v') === String(v) ? 'true' : 'false'); });
  }
  // 시나리오가 컨트롤 값을 정할 때 — 화면의 버튼·슬라이더도 같이 맞춘다.
  function setControl(root, state, key, v) {
    state[key] = v;
    var seg = root.querySelector('.sim-controls .seg[data-ctl="' + key + '"]');
    if (seg) pressSeg(seg, v);
    var sel = root.querySelector('.sim-controls select[data-ctl="' + key + '"]');
    if (sel) sel.value = String(v);
    var inp = root.querySelector('.sim-controls input[data-ctl="' + key + '"]');
    if (inp) {
      if (Number(inp.max) < v) inp.max = v;
      inp.value = v;
    }
  }
  function setOut(root, key, v) {
    var o = root.querySelector('[data-out="' + key + '"]');
    if (o) o.textContent = v;
  }

  /**
   * 시나리오 선택 바. onPick(sc)는 값이 바뀐 뒤 다시 그린다.
   * 반환하는 toManual()은 시나리오와 충돌하는 값을 손으로 바꿨을 때 "직접 조정"으로 되돌린다
   * — 설명 문장과 화면 수치가 어긋나지 않게.
   */
  function bindScenarios(root, simId, onPick) {
    var list = SCN[simId] || [];
    var bar = root.querySelector('.seg-scn');
    var note = root.querySelector('[data-note]');
    var dec = root.querySelector('[data-decision]');
    var current = list[0];
    function show(sc) {
      current = sc;
      bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-scn') === sc.id ? 'true' : 'false'); });
      note.textContent = sc.note || '';
      dec.textContent = sc.decision || dec.getAttribute('data-default');
    }
    if (bar) bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-scn]');
      if (!b) return;
      var sc = list.filter(function (x) { return x.id === b.getAttribute('data-scn'); })[0];
      if (!sc) return;
      show(sc);
      onPick(sc);
    });
    return {
      current: function () { return current; },
      toManual: function () { if (current && current.id !== 'manual' && list[0]) show(list[0]); },
    };
  }

  // 공통 x축
  function xAxis(W, H, pad, lo, hi, ticks, fmtTick) {
    var s = line(pad, H - 22, W - pad, H - 22, 'ax');
    for (var i = 0; i < ticks.length; i++) {
      var x = pad + (ticks[i] - lo) / (hi - lo) * (W - 2 * pad);
      s += line(x, H - 22, x, H - 18, 'ax') + text(x, H - 6, fmtTick ? fmtTick(ticks[i]) : ticks[i]);
    }
    return s;
  }
  function ticksFor(lo, hi, n) {
    var out = [];
    for (var i = 0; i <= n; i++) out.push(lo + (hi - lo) * i / n);
    return out;
  }

  /* ---------- S1 중심극한정리 ---------- */
  function initS1(root) {
    var state = { pop: 'skewed', n: 5 };
    var means = [];
    var popSamples = {};
    var popSvg = root.querySelector('[data-chart="pop"]');
    var meanSvg = root.querySelector('[data-chart="means"]');
    var stats = root.querySelector('[data-stats]');
    var BINS = 40, W = 640, PAD = 24;
    var scn;

    // 시나리오 단위로 늘이고 옮긴 모집단 (예: 오른쪽 꼬리 × 30 → 평균 30분 대기시간)
    function popNow() {
      var base = POPULATIONS[state.pop];
      var sc = scn && scn.current();
      if (!sc || !sc.scale) return { key: state.pop, label: base.label, mean: base.mean, sd: base.sd, range: base.range, draw: base.draw, unit: '' };
      var k = sc.scale, o = sc.offset || 0;
      return {
        key: state.pop + ':' + sc.id, label: sc.label, mean: base.mean * k + o, sd: base.sd * k,
        range: sc.range || [base.range[0] * k + o, base.range[1] * k + o],
        draw: function (r) { return base.draw(r) * k + o; }, unit: sc.unit || '',
      };
    }

    function popDraws(pop) {
      if (!popSamples[pop.key]) {
        var arr = [];
        for (var i = 0; i < 20000; i++) arr.push(pop.draw(Math.random));
        popSamples[pop.key] = arr;
      }
      return popSamples[pop.key];
    }

    function bars(counts, H, top, cls, maxC) {
      var bw = (W - 2 * PAD) / counts.length, s = '';
      for (var i = 0; i < counts.length; i++) {
        var h = maxC ? counts[i] / maxC * (H - top - 26) : 0;
        s += rect(PAD + i * bw + 0.5, H - 22 - h, bw - 1, h, cls);
      }
      return s;
    }

    function draw() {
      var pop = popNow();
      var lo = pop.range[0], hi = pop.range[1];
      var ticks = ticksFor(lo, hi, 4);
      var dig = hi - lo > 4 ? 0 : (hi - lo > 2 ? 1 : 2);
      var fmtT = function (t) { return fmt(t, dig) + pop.unit; };

      var pc = histogram(popDraws(pop), pop.range, BINS);
      var pmax = Math.max.apply(null, pc);
      var mx = PAD + (pop.mean - lo) / (hi - lo) * (W - 2 * PAD);
      setSvg(popSvg, bars(pc, 120, 8, 'bar-n', pmax) + line(mx, 8, mx, 98, 'mark') + text(mx + 4, 18, 'μ', 'ax-t', 'start') + xAxis(W, 120, PAD, lo, hi, ticks, fmtT),
        '모집단 ' + pop.label + ' 분포, 평균 ' + fmt(pop.mean) + pop.unit);

      var H = 220;
      var mc = histogram(means, pop.range, BINS);
      var se = pop.sd / Math.sqrt(state.n);
      var bw = (hi - lo) / BINS;
      // 이론곡선의 최고점(= 1/(SE√2π) × 개수 × 구간폭)과 막대 최고값 중 큰 쪽에 맞춘다.
      var curvePeak = means.length * bw * normPdf(pop.mean, pop.mean, se);
      var maxC = Math.max(Math.max.apply(null, mc), curvePeak, 1);
      var pts = [];
      for (var i = 0; i <= 200; i++) {
        var x = lo + (hi - lo) * i / 200;
        var y = means.length * bw * normPdf(x, pop.mean, se);
        pts.push([PAD + (x - lo) / (hi - lo) * (W - 2 * PAD), H - 22 - y / maxC * (H - 8 - 26)]);
      }
      var html = bars(mc, H, 8, 'bar-1', maxC) + (means.length ? path(pts, 'curve') : '') + xAxis(W, H, PAD, lo, hi, ticks, fmtT);
      if (!means.length) html += text(W / 2, H / 2, '아래 버튼으로 표본을 뽑는다', 'ax-t empty');
      var ms = meanSd(means);
      var d2 = pop.unit ? 1 : 2;
      setSvg(meanSvg, html, '표본평균 ' + means.length + '개의 분포');
      stats.innerHTML = means.length
        ? '표본평균 <b>' + num(means.length) + '</b>개 · 평균 <b>' + fmt(ms.mean, d2) + pop.unit + '</b> · 표준편차 <b>' + fmt(ms.sd, d2 + 1) + pop.unit + '</b> <span class="muted">(이론 SE = σ/√n = ' + fmt(se, d2 + 1) + pop.unit + ')</span>'
        : '아직 뽑은 표본이 없다.';
    }

    function add(k) {
      var pop = popNow();
      for (var i = 0; i < k; i++) means.push(sampleMean(pop, state.n));
      if (means.length > 50000) means = means.slice(-50000);
      draw();
    }

    scn = bindScenarios(root, 's1', function (sc) {
      Object.keys(sc.set || {}).forEach(function (k) { setControl(root, state, k, sc.set[k]); });
      means = []; add(1000);
    });
    bindControls(root, state, function (key) {
      if (key === 'pop') scn.toManual();
      means = []; add(1000);
    });
    root.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-act');
        if (a === 'reset') { means = []; draw(); }
        else add(a === 'draw1' ? 1 : a === 'draw100' ? 100 : 1000);
      });
    });
    add(1000);
  }

  /* ---------- S2 신뢰구간 100개 ---------- */
  function initS2(root) {
    var K = 100;
    var state = { level: 0.95, n: 30 };
    var ivs = [], hit = 0, total = 0;
    var svg = root.querySelector('[data-chart="ci"]');
    var stats = root.querySelector('[data-stats]');
    var W = 640, H = 260, PADL = 52, PADR = 8, TOP = 10, BOT = 14;
    var scn;

    function pop() {
      var sc = (scn && scn.current()) || { mu: 50, sigma: 10, unit: '' };
      return { MU: sc.mu, SIGMA: sc.sigma, RANGE: 2 * sc.sigma, unit: sc.unit || '' };
    }
    function one(p) {
      var s = 0;
      for (var i = 0; i < state.n; i++) s += p.MU + p.SIGMA * randNormal();
      var iv = zInterval(s / state.n, p.SIGMA, state.n, state.level);
      iv.mean = s / state.n;
      iv.hit = iv.lo <= p.MU && p.MU <= iv.hi;
      return iv;
    }

    function draw() {
      var p = pop();
      function y(v) { return TOP + (1 - (v - (p.MU - p.RANGE)) / (2 * p.RANGE)) * (H - TOP - BOT); }
      var step = (W - PADL - PADR) / K, s = '';
      [p.MU - p.RANGE, p.MU - p.RANGE / 2, p.MU, p.MU + p.RANGE / 2, p.MU + p.RANGE].forEach(function (t) {
        s += line(PADL - 4, y(t), PADL, y(t), 'ax') + text(PADL - 7, y(t) + 4, t + p.unit, 'ax-t', 'end');
      });
      s += line(PADL, y(p.MU), W - PADR, y(p.MU), 'mu-line') + text(W - PADR, y(p.MU) - 5, '참값 μ = ' + p.MU + p.unit, 'ax-t', 'end');
      var miss = 0;
      ivs.forEach(function (iv, i) {
        var x = PADL + step * (i + 0.5);
        var lo = Math.max(iv.lo, p.MU - p.RANGE), hi = Math.min(iv.hi, p.MU + p.RANGE);
        s += line(x, y(lo), x, y(hi), iv.hit ? 'iv-hit' : 'iv-miss');
        s += '<circle cx="' + fmt(x, 1) + '" cy="' + fmt(y(iv.mean), 1) + '" r="1.6" class="' + (iv.hit ? 'dot-hit' : 'dot-miss') + '"/>';
        if (!iv.hit) miss++;
      });
      setSvg(svg, s, '신뢰구간 ' + K + '개 중 ' + (K - miss) + '개가 참값을 포함');
      var half = ivs.length ? ivs[0].half : 0;
      var ex = ivs.length ? ivs[0] : null;
      stats.innerHTML = '이번 100개 중 포함 <b>' + (K - miss) + '</b>개 · 놓침 <b>' + miss + '</b>개 · 누적 <b>' + num(hit) + ' / ' + num(total) +
        '</b> (' + pct(hit / total) + ') · 구간 반폭 ±' + fmt(half, 1) + p.unit +
        (ex && p.unit ? ' <span class="muted">(첫 구간 예: ' + fmt(ex.lo, 0) + '~' + fmt(ex.hi, 0) + p.unit + ')</span>' : '');
    }

    function redraw() {
      var p = pop();
      ivs = [];
      for (var i = 0; i < K; i++) {
        var iv = one(p);
        ivs.push(iv);
        total++; if (iv.hit) hit++;
      }
      draw();
    }
    function many() {
      var p = pop();
      for (var i = 0; i < 1000; i++) { total++; if (one(p).hit) hit++; }
      redraw();
    }

    scn = bindScenarios(root, 's2', function () { hit = 0; total = 0; redraw(); });
    bindControls(root, state, function () { hit = 0; total = 0; redraw(); });
    root.querySelector('[data-act="redraw"]').addEventListener('click', redraw);
    root.querySelector('[data-act="many"]').addEventListener('click', many);
    redraw();
  }

  /* ---------- S3 α·β·검정력 ---------- */
  function initS3(root) {
    var state = { d: 0.5, n: 64, alpha: 0.05, tails: 2 };
    var svg = root.querySelector('[data-chart="power"]');
    var stats = root.querySelector('[data-stats]');
    var cost = root.querySelector('[data-cost]');
    var nInput = root.querySelector('input[data-ctl="n"]');
    var W = 640, H = 240, PAD = 24, TOP = 16;
    var scn;

    function draw() {
      var ncp = ncpOf(state.d, state.n, state.alpha, state.tails);
      var crit = normInv(1 - state.alpha / state.tails);
      var lo = -4, hi = Math.max(6, ncp + 4);
      var peak = normPdf(0);
      function X(v) { return PAD + (v - lo) / (hi - lo) * (W - 2 * PAD); }
      function Y(p) { return H - 22 - p / peak * (H - 22 - TOP); }
      function area(mu, a, b, cls) {
        a = Math.max(a, lo); b = Math.min(b, hi);
        if (b <= a) return '';
        var pts = [[X(a), Y(0)]];
        for (var i = 0; i <= 80; i++) { var v = a + (b - a) * i / 80; pts.push([X(v), Y(normPdf(v, mu))]); }
        pts.push([X(b), Y(0)]);
        return path(pts, cls, true);
      }
      function curve(mu, cls) {
        var pts = [];
        for (var i = 0; i <= 240; i++) { var v = lo + (hi - lo) * i / 240; pts.push([X(v), Y(normPdf(v, mu))]); }
        return path(pts, cls);
      }
      var s = '';
      // β: H1에서 기각역에 못 들어간 부분, 검정력: 기각역에 들어간 부분
      s += area(ncp, state.tails === 2 ? -crit : lo, crit, 'fill-2h');
      s += area(ncp, crit, hi, 'fill-3');
      if (state.tails === 2) s += area(ncp, lo, -crit, 'fill-3');
      // α: H0의 기각역
      s += area(0, crit, hi, 'fill-2');
      if (state.tails === 2) s += area(0, lo, -crit, 'fill-2');
      s += curve(0, 'curve-1') + curve(ncp, 'curve-3');
      s += line(X(crit), TOP - 6, X(crit), H - 22, 'crit') + text(X(crit) + 4, TOP + 2, '기각선', 'ax-t', 'start');
      if (state.tails === 2 && -crit > lo) s += line(X(-crit), TOP - 6, X(-crit), H - 22, 'crit');
      s += text(X(0), Y(peak) - 4, 'H0', 'ax-t lbl');
      s += text(X(ncp), Y(peak) - 4, 'H1', 'ax-t lbl');
      var ticks = [];
      var tstep = hi - lo > 40 ? 20 : hi - lo > 12 ? 4 : 2;
      for (var t = Math.ceil(lo / tstep) * tstep; t <= hi; t += tstep) ticks.push(t);
      s += xAxis(W, H, PAD, lo, hi, ticks, function (v) { return v; });
      var pw = power(state.d, state.n, state.alpha, state.tails);
      setSvg(svg, s, '검정력 ' + pct(pw));
      var need = nForPower(state.d, state.alpha, 0.8, state.tails);
      var c = cost && cost.value ? Number(cost.value) : 0;
      stats.innerHTML = 'α <b>' + fmt(state.alpha) + '</b> · β <b>' + fmt(1 - pw) + '</b> · 검정력 <b>' + pct(pw) + '</b>' +
        ' · 검정력 80%에 필요한 인원 집단당 <b>' + num(need) + '</b>명(총 ' + num(need * 2) + '명)' +
        (c > 0 ? ' · 예산 약 <b>' + num(need * 2 * c) + '</b>만원' : '') +
        ' <span class="muted">(정규근사 + t-검정 보정)</span>';
    }

    function syncOut() { setOut(root, 'd', fmt(state.d)); setOut(root, 'n', num(state.n)); }
    scn = bindScenarios(root, 's3', function (sc) {
      if (nInput) nInput.max = sc.nMax || 400;
      Object.keys(sc.set || {}).forEach(function (k) { setControl(root, state, k, sc.set[k]); });
      syncOut(); draw();
    });
    bindControls(root, state, function (key) {
      if (key === 'd' || key === 'n') scn.toManual();
      syncOut(); draw();
    });
    if (cost) cost.addEventListener('input', draw);
    draw();
  }

  /* ---------- S4 베이즈 자연빈도 ---------- */
  function initS4(root) {
    var state = { prev: 0.01, sens: 99, spec: 95 };
    var svg = root.querySelector('[data-chart="grid"]');
    var stats = root.querySelector('[data-stats]');
    var COLS = 40, CELL = 14;
    var scn;

    function words() {
      var sc = scn && scn.current();
      return (sc && sc.words) || { tp: '진짜 양성', fp: '위양성', fn: '놓친 양성', tn: '진짜 음성', pos: '양성 판정', who: '명' };
    }

    function draw() {
      var w = words();
      ['tp', 'fp', 'fn', 'tn'].forEach(function (k) {
        var el = root.querySelector('[data-k="' + k + '"]');
        if (el) el.textContent = w[k];
      });
      var g = bayesGrid(state.prev, state.sens / 100, state.spec / 100, 1000);
      var order = [];
      [['tp', 'cell-tp'], ['fn', 'cell-fn'], ['fp', 'cell-fp'], ['tn', 'cell-tn']].forEach(function (p) {
        for (var i = 0; i < g[p[0]]; i++) order.push(p[1]);
      });
      var s = '';
      order.forEach(function (cls, i) {
        var r = Math.floor(i / COLS), c = i % COLS;
        s += rect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2, cls);
      });
      setSvg(svg, s, '1000' + w.who + ' 중 ' + w.tp + ' ' + g.tp + w.who + ', ' + w.fp + ' ' + g.fp + w.who + ', ' + w.fn + ' ' + g.fn + w.who);
      stats.innerHTML = w.pos + ' <b>' + num(g.tp + g.fp) + '</b>' + w.who + ' 중 ' + w.tp + ' <b>' + num(g.tp) + '</b>' + w.who +
        ' → 양성 예측도(정밀도) <b>' + pct(g.ppv) + '</b> · ' + w.fn + ' ' + num(g.fn) + w.who + ' · ' + w.fp + ' ' + num(g.fp) + w.who +
        ' <span class="muted">(1,000' + w.who + ' 기준 반올림, 예측도는 반올림 전 값)</span>';
    }

    function syncOut() {
      setOut(root, 'sens', fmt(state.sens, 1).replace(/\.0$/, '') + '%');
      setOut(root, 'spec', fmt(state.spec, 1).replace(/\.0$/, '') + '%');
    }
    scn = bindScenarios(root, 's4', function (sc) {
      Object.keys(sc.set || {}).forEach(function (k) { setControl(root, state, k, sc.set[k]); });
      syncOut(); draw();
    });
    bindControls(root, state, function () { scn.toManual(); syncOut(); draw(); });
    draw();
  }

  var INIT = { s1: initS1, s2: initS2, s3: initS3, s4: initS4 };
  document.querySelectorAll('[data-sim]').forEach(function (el) {
    var f = INIT[el.getAttribute('data-sim')];
    if (f) f(el);
  });
})();
