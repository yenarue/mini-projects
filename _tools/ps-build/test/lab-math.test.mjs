import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normCdf, normInv, power, nForPower, bayesGrid, zInterval, histogram, meanSd, POPULATIONS, sampleMean,
} from '../assets/js/lab-math.mjs';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test('정규 CDF·역함수', () => {
  near(normCdf(1.96), 0.975, 1e-4);
  near(normCdf(-1.96), 0.025, 1e-4);
  near(normCdf(0), 0.5, 1e-9);
  near(normInv(0.975), 1.959964, 1e-5);
  near(normInv(0.005), -2.575829, 1e-5);
  for (const p of [0.01, 0.2, 0.5, 0.9, 0.999]) near(normCdf(normInv(p)), p, 1e-6);
});

test('검정력 — 개념 문서(W03_3)의 수치와 맞는다', () => {
  near(power(0.5, 64, 0.05, 2), 0.80, 0.01);
  assert.equal(nForPower(0.5, 0.05, 0.8), 64);
  assert.equal(nForPower(0.2, 0.05, 0.8), 394);
  assert.ok(power(0.5, 64, 0.05, 1) > power(0.5, 64, 0.05, 2));
  assert.ok(power(0.5, 64, 0.01, 2) < power(0.5, 64, 0.05, 2));
});

test('베이즈 격자 — 유병률 1%·민감도 99%·특이도 95%면 PPV 16.7% (W02_1)', () => {
  const g = bayesGrid(0.01, 0.99, 0.95, 1000);
  assert.equal(g.tp + g.fn + g.fp + g.tn, 1000);
  near(g.ppv, 0.1667, 1e-3);
  near(bayesGrid(0.10, 0.99, 0.95).ppv, 0.6875, 1e-3);
});

test('z-구간 폭', () => {
  near(zInterval(50, 10, 100, 0.95).half, 1.96, 1e-3);
});

test('히스토그램·평균', () => {
  assert.deepEqual(histogram([0.1, 0.2, 0.9, 1.0, 2], [0, 1], 2), [2, 2]);
  const { mean, sd } = meanSd([1, 2, 3, 4]);
  near(mean, 2.5, 1e-9); near(sd, 1.2910, 1e-3);
});

test('모집단 이론값과 표본 — 고정 시드로 표본평균이 이론 평균에 가깝다', () => {
  let s = 42;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const pop of Object.values(POPULATIONS)) {
    const ms = Array.from({ length: 2000 }, () => sampleMean(pop, 30, rand));
    const { mean, sd } = meanSd(ms);
    near(mean, pop.mean, 0.05);
    near(sd, pop.sd / Math.sqrt(30), 0.03);
  }
});
