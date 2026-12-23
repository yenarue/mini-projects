import { esc, topbar, footer } from './components.mjs';
import { layout } from './layout.mjs';


/**
 * 시나리오(PRD §6.4 개정): 시뮬레이터를 실제 상황 수치로 바꿔 본다.
 * set — 컨트롤 값, note — 상황 설명과 수치 출처, decision — 그 상황에서의 의사결정 문장.
 * 개념 문서·프로젝트에서 온 수치는 출처를 적고, 그 밖의 값은 "가상"이라고 밝힌다.
 */
export const SCENARIOS = {
  s1: [
    { id: 'manual', label: '직접 조정', set: { pop: 'skewed', n: 5 },
      note: '모집단 모양과 표본 크기를 직접 바꿔 본다.' },
    { id: 'clinic', label: '병원 외래 대기시간', set: { pop: 'skewed', n: 30 }, scale: 30, offset: 0, unit: '분', range: [0, 180],
      note: '외래 진료 대기시간이다. 평균은 30분인데, 대부분은 금방 진료를 받고 몇몇이 두세 시간씩 기다린다. 평균 30분은 W01 「데이터 탐색과 분포」의 병원 사례에서 가져왔고, 분포 모양은 가상으로 만들었다.',
      decision: '환자 한 명이 얼마나 기다릴지는 예측하기 어렵다. 하지만 하루 30명의 평균 대기시간은 날마다 크게 달라지지 않는다. 그러니 대기시간은 하루 평균으로 지켜보다가, 평소보다 눈에 띄게 길어진 날에 원인을 찾아보면 된다.' },
    { id: 'review', label: '평가가 갈린 제품 별점', set: { pop: 'bimodal', n: 30 }, scale: 0.8, offset: 3, unit: '점', range: [0.5, 5.5],
      note: '좋다는 사람과 별로라는 사람으로 평가가 갈린 제품의 별점이다(가상 수치). 3점을 준 사람은 거의 없다.',
      decision: '리뷰 30개를 모아 평균을 내면 대체로 3점 근처가 나온다. 그런데 이 3점은 "보통"이라는 뜻이 아니다. 좋다는 사람과 별로라는 사람이 섞여서 3점이 된 것이다. 평균만 보고하지 말고 별점 분포를 같이 보여 주자.' },
  ],
  s2: [
    { id: 'manual', label: '직접 조정', mu: 50, sigma: 10, unit: '',
      note: '모집단 N(μ = 50, σ = 10). σ를 안다고 보고 z-구간을 만든다.' },
    { id: 'medical', label: '가구 평균 의료비 조사', mu: 120, sigma: 60, unit: '만원',
      note: '가구 평균 의료비가 실제로 120만원이라고 하고, 같은 방식으로 조사를 여러 번 해 본다. 120만원은 W02 「신뢰구간」의 예시이고, 표준편차 60만원은 가상 값이다.',
      decision: '조사 한 번으로 나온 구간에 진짜 평균이 들어 있다고 장담할 수는 없다. 같은 방법으로 100번 조사하면 95번쯤 맞는다는 뜻일 뿐이다. 구간이 너무 넓어서 예산을 정하기 어렵다면, 신뢰수준을 낮추기보다 조사하는 가구 수를 늘리자.' },
  ],
  s3: [
    { id: 'manual', label: '직접 조정', set: { d: 0.5, n: 64 }, nMax: 400,
      note: '효과크기와 집단당 인원을 직접 바꿔 본다.' },
    { id: 'bp', label: '혈압약 임상시험', set: { d: 0.43, n: 10 }, nMax: 400,
      note: '새 혈압약이 기존 약보다 혈압을 평균 3mmHg 더 낮춘다. 사람마다 차이(표준편차)는 7mmHg라서 효과크기는 3 ÷ 7 ≈ 0.43이다. 수치는 W03 「가설검정의 논리」의 예시다.',
      decision: '한 군에 10명으로는 약이 실제로 효과가 있어도 잡아낼 확률이 15%밖에 안 된다. 시험을 해 놓고도 "효과 없음"이 나오기 쉽다는 뜻이다. 시작하기 전에 3mmHg 차이를 80% 확률로 잡아낼 인원(한 군 86명)부터 계산하고, 그만큼 모을 예산이 없다면 계획을 다시 세우자.' },
    { id: 'ab', label: '앱 개편 A/B 테스트', set: { d: 0.2, n: 100 }, nMax: 600,
      note: '앱 화면을 바꿨더니 만족도가 조금 올랐다(효과크기 0.2, 가상 수치). 작은 차이지만 사용자가 많으면 무시할 수 없다.',
      decision: '이 정도로 작은 차이를 확인하려면 한 그룹에 약 400명이 필요하다. 지금처럼 100명씩이면 효과가 있어도 열 번 중 일곱 번은 놓친다. 사용자가 그만큼 모이지 않는다면 테스트를 더 오래 돌리거나, 차이가 더 크게 날 만한 변화를 시험하자.' },
    { id: 'mine', label: '개별 프로젝트', set: { d: 0.26, n: 5925 }, nMax: 6000,
      note: '개별 프로젝트에서 AI 활용 기업(5,064곳)과 비활용 기업(7,139곳)의 업무 개선 인식을 비교했다. 효과크기는 d = 0.261이다. 두 집단 크기가 달라서 집단당 인원은 조화평균(5,925곳)으로 바꿔 계산했다.',
      decision: '기업이 1만 곳을 넘으면 아주 작은 차이도 거의 무조건 유의하게 나온다. 그래서 이 프로젝트에서는 "p < .001"보다 "효과크기가 작다(d = 0.261)"는 쪽을 더 무겁게 보고 결론을 냈다.' },
  ],
  s4: [
    { id: 'manual', label: '직접 조정', set: { prev: 0.01, sens: 99, spec: 95 },
      words: { tp: '진짜 양성', fp: '위양성', fn: '놓친 양성', tn: '진짜 음성', pos: '양성 판정', who: '명' },
      note: '유병률·민감도·특이도를 직접 바꿔 본다.' },
    { id: 'screen', label: '희귀질환 선별검사', set: { prev: 0.01, sens: 99, spec: 95 },
      words: { tp: '진짜 환자', fp: '위양성', fn: '놓친 환자', tn: '진짜 음성', pos: '양성 판정', who: '명' },
      note: '유병률 1%, 민감도 99%, 특이도 95%인 선별검사. W02 「베이즈 정리」의 예시와 같은 수치다.',
      decision: '양성이 나온 6명 중 5명은 실제로는 병이 없다. 그러니 선별검사에서 양성이 나오면 "병이 있다"가 아니라 "정밀검사를 받아 보자"고 안내하고, 확진은 다음 검사로 하자.' },
    { id: 'fraud', label: '카드 부정거래 알림', set: { prev: 0.001, sens: 95, spec: 99 },
      words: { tp: '잡아낸 부정거래', fp: '정상 거래 오탐', fn: '놓친 부정거래', tn: '정상 거래', pos: '알림', who: '건' },
      note: '거래 1,000건 중 1건이 부정거래이고, 탐지 모델의 민감도 95%, 특이도 99%인 상황(가상 수치).',
      decision: '알림 11건 중 10건은 정상 거래다. 알림이 뜰 때마다 카드를 바로 막으면 애꿎은 고객만 불편해진다. 알림이 오면 먼저 본인에게 확인하고, 그다음에 막을지 정하자.' },
    { id: 'hiring', label: 'AI 서류 심사', set: { prev: 0.1, sens: 90, spec: 80 },
      words: { tp: '통과한 적합자', fp: '통과한 부적합자', fn: '떨어진 적합자', tn: '걸러진 부적합자', pos: '서류 통과', who: '명' },
      note: '지원자 10명 중 1명이 직무에 맞고, AI 심사의 민감도 90%, 특이도 80%인 상황(가상 수치).',
      decision: '서류를 통과한 3명 중 2명은 직무에 맞지 않고, 맞는 사람 10명 중 1명은 서류에서 떨어진다. 이 도구로 합격과 불합격을 정하지 말고, 면접 볼 사람을 추리는 데까지만 쓰자.' },
  ],
};

/** 시뮬레이터 본문. 해설·의사결정 문장은 연결 개념 문서의 내용에서 가져왔다. */
const SIMS = {
  s1: {
    lede: '모집단이 어떤 모양이든, 표본평균을 많이 모으면 종 모양이 되고 n이 커질수록 좁아진다. 바뀌는 것은 데이터가 아니라 표본평균 x̄의 분포다.',
    controls: `
      <div class="ctl"><span class="ctl-label">모집단</span>
        <div class="seg" data-ctl="pop">
          <button type="button" data-v="uniform">균등</button>
          <button type="button" data-v="skewed" aria-pressed="true">오른쪽 꼬리</button>
          <button type="button" data-v="bimodal">봉우리 둘</button>
        </div></div>
      <div class="ctl"><label class="ctl-label" for="s1-n">표본 크기 n</label>
        <select id="s1-n" data-ctl="n">
          <option value="1">1</option><option value="2">2</option><option value="5" selected>5</option>
          <option value="10">10</option><option value="30">30</option><option value="100">100</option>
        </select></div>
      <div class="ctl ctl-actions">
        <button type="button" class="act" data-act="draw1">1번 뽑기</button>
        <button type="button" class="act" data-act="draw100">100번</button>
        <button type="button" class="act" data-act="draw1000">1000번</button>
        <button type="button" class="act act-quiet" data-act="reset">비우기</button>
      </div>`,
    charts: '<p class="chart-cap">모집단</p><svg class="chart" data-chart="pop" viewBox="0 0 640 120" role="img"></svg><p class="chart-cap">표본평균 x̄의 분포 <span class="chart-key"><i class="k k1"></i>뽑은 x̄ <i class="k kline"></i>이론 정규곡선 N(μ, σ/√n)</span></p><svg class="chart" data-chart="means" viewBox="0 0 640 220" role="img"></svg>',
    look: [
      '오른쪽 꼬리 모집단에서 n = 1이면 x̄의 분포도 꼬리를 그대로 닮는다. n = 30이면 거의 좌우 대칭이 된다.',
      'n을 4배로 늘리면 분포의 폭이 절반이 된다(SE = σ/√n). 아래 숫자의 표준편차와 이론 SE를 나란히 보라.',
      '봉우리가 둘인 모집단도 n이 커지면 봉우리 하나로 모인다. 데이터 자체가 정규분포가 되는 것은 아니다.',
    ],
    decision: '원래 데이터가 한쪽으로 치우쳐 있어도, 표본이 충분히 크면 평균으로 신뢰구간을 내고 검정해도 괜찮다. 다만 오차를 절반으로 줄이려면 표본이 네 배 필요하다. 조사 예산을 잡을 때 이 점부터 따져 보자.',
  },
  s2: {
    lede: '"95% 신뢰"는 구간 하나가 맞을 확률이 아니라, 이 방법으로 구간을 100번 만들면 그중 약 95개가 참값을 담는다는 뜻이다.',
    controls: `
      <div class="ctl"><span class="ctl-label">신뢰수준</span>
        <div class="seg" data-ctl="level">
          <button type="button" data-v="0.8">80%</button><button type="button" data-v="0.9">90%</button>
          <button type="button" data-v="0.95" aria-pressed="true">95%</button><button type="button" data-v="0.99">99%</button>
        </div></div>
      <div class="ctl"><label class="ctl-label" for="s2-n">표본 크기 n</label>
        <select id="s2-n" data-ctl="n">
          <option value="10">10</option><option value="30" selected>30</option><option value="100">100</option>
        </select></div>
      <div class="ctl ctl-actions">
        <button type="button" class="act" data-act="redraw">다시 100개</button>
        <button type="button" class="act" data-act="many">1000번 더</button>
      </div>`,
    charts: '<p class="chart-cap">구간 100개 — 모집단 N(μ = 50, σ = 10), σ를 안다고 둔 z-구간 <span class="chart-key"><i class="k k3"></i>참값을 담음 <i class="k k2"></i>놓침</span></p><svg class="chart" data-chart="ci" viewBox="0 0 640 260" role="img"></svg>',
    look: [
      '놓친 구간(주황 굵은 선)의 수가 신뢰수준과 대략 맞는다 — 95%면 100개 중 5개 안팎.',
      '99%로 올리면 놓치는 구간은 줄지만 구간이 넓어진다. 넓은 구간은 판단에 덜 쓸모 있다.',
      'n을 키우면 구간이 좁아진다. 그래도 놓치는 비율은 신뢰수준이 정한 그대로다.',
    ],
    decision: '구간을 좁히겠다고 신뢰수준을 낮추는 건 답이 아니다. 신뢰수준은 틀렸을 때 얼마나 손해인지 보고 정하고, 구간이 너무 넓으면 표본을 더 모으자. 보고서에도 숫자 하나보다 구간을 적는 편이 낫다.',
  },
  s3: {
    lede: '기각선을 어디에 긋느냐에 따라 α, β, 검정력이 한꺼번에 정해진다. α를 줄이면 β는 커진다.',
    controls: `
      <div class="ctl"><label class="ctl-label" for="s3-d">효과크기 d <output data-out="d">0.50</output></label>
        <input type="range" id="s3-d" data-ctl="d" min="0.1" max="1.2" step="0.01" value="0.5"></div>
      <div class="ctl"><label class="ctl-label" for="s3-n">집단당 n <output data-out="n">64</output></label>
        <input type="range" id="s3-n" data-ctl="n" min="5" max="400" step="1" value="64"></div>
      <div class="ctl"><span class="ctl-label">유의수준 α</span>
        <div class="seg" data-ctl="alpha">
          <button type="button" data-v="0.01">0.01</button><button type="button" data-v="0.05" aria-pressed="true">0.05</button><button type="button" data-v="0.1">0.10</button>
        </div></div>
      <div class="ctl"><span class="ctl-label">검정 방향</span>
        <div class="seg" data-ctl="tails">
          <button type="button" data-v="2" aria-pressed="true">양측</button><button type="button" data-v="1">단측</button>
        </div></div>
      <div class="ctl"><label class="ctl-label" for="s3-cost">1인당 비용(만원, 선택)</label>
        <input type="number" id="s3-cost" data-cost min="0" step="1" inputmode="numeric" placeholder="예: 50"></div>`,
    charts: '<p class="chart-cap">검정통계량의 분포 — 차이가 없을 때(H0)와 효과 d가 있을 때(H1) <span class="chart-key"><i class="k k1"></i>H0 <i class="k k3"></i>H1 · 검정력 <i class="k k2"></i>α <i class="k k2h"></i>β</span></p><svg class="chart" data-chart="power" viewBox="0 0 640 240" role="img"></svg>',
    look: [
      'α를 0.05 → 0.01로 줄이면 기각선이 오른쪽으로 가고 β(놓침)가 커진다.',
      'n을 늘리면 H1 분포가 H0에서 멀어져 β가 줄어든다. d = 0.5에서 집단당 64명이 검정력 80%다.',
      'd를 0.2로 낮추면 같은 80%에 집단당 394명이 필요하다. 작은 효과는 큰 표본으로만 보인다.',
    ],
    decision: '실험을 시작하기 전에 "이 정도 차이는 꼭 잡아내야 한다"는 기준부터 정하고, 거기에 맞춰 몇 명이 필요한지 계산하자. 이걸 건너뛰고 모은 데이터에서 "차이 없음"이 나오면, 정말 차이가 없는 건지 사람이 모자랐던 건지 알 수 없다.',
  },
  s4: {
    lede: '아무리 정확한 검사라도 드문 병을 찾을 때는 양성 판정 대부분이 가짜 양성이다. 그래서 양성 결과는 그 병이 얼마나 흔한지(유병률)와 함께 봐야 한다.',
    controls: `
      <div class="ctl"><span class="ctl-label">유병률</span>
        <div class="seg" data-ctl="prev">
          <button type="button" data-v="0.001">0.1%</button><button type="button" data-v="0.01" aria-pressed="true">1%</button>
          <button type="button" data-v="0.05">5%</button><button type="button" data-v="0.1">10%</button><button type="button" data-v="0.3">30%</button>
        </div></div>
      <div class="ctl"><label class="ctl-label" for="s4-sens">민감도 <output data-out="sens">99%</output></label>
        <input type="range" id="s4-sens" data-ctl="sens" min="50" max="99.9" step="0.1" value="99"></div>
      <div class="ctl"><label class="ctl-label" for="s4-spec">특이도 <output data-out="spec">95%</output></label>
        <input type="range" id="s4-spec" data-ctl="spec" min="50" max="99.9" step="0.1" value="95"></div>`,
    charts: '<p class="chart-cap">1,000명을 검사하면 <span class="chart-key"><i class="k k3"></i><span data-k="tp">진짜 양성</span> <i class="k k2"></i><span data-k="fp">위양성</span> <i class="k k2h"></i><span data-k="fn">놓친 환자</span> <i class="k k0"></i><span data-k="tn">진짜 음성</span></span></p><svg class="chart" data-chart="grid" viewBox="0 0 560 350" role="img"></svg>',
    look: [
      '유병률 1%·민감도 99%·특이도 95%면 양성 판정 중 진짜 환자는 16.7%뿐이다.',
      '유병률을 10%로만 올려도 양성 예측도는 68.75%로 뛴다.',
      '드문 병에서 양성 예측도를 올리려면 민감도보다 특이도를 높여야 한다. 특이도를 올리면 주황색(위양성) 칸이 얼마나 줄어드는지 보라.',
    ],
    decision: '양성 판정 하나만 보고 결정하지 말자. 원래 드문 걸 찾는 검사라면 1차 검사 뒤에 확인 검사를 한 번 더 두고, 분류 모델이라면 정확도보다 정밀도(양성이라고 한 것 중 진짜의 비율)를 보자.',
  },
};

export function renderLabPage({ sims, byId }) {
  const nav = sims.map((s, i) => `<a href="#${s.id}"><span class="lab-no">S${i + 1}</span>${esc(s.title)}</a>`).join('');
  const sections = sims.map((s, i) => {
    const m = SIMS[s.id];
    const rel = s.concepts.map((id) => byId.get(id)).filter(Boolean)
      .map((c) => `<a href="${c.href}">${esc(c.title)}</a>`).join(' · ');
    return `
<section class="sim" id="${s.id}" data-sim="${s.id}">
  <h2>S${i + 1} · ${esc(s.title)}</h2>
  <p class="sim-lede">${esc(m.lede)}</p>
  <div class="sim-top">
  <div class="sim-scenario">
    <span class="ctl-label">시뮬레이션 시나리오</span>
    <div class="seg seg-scn" role="group" aria-label="시뮬레이션 시나리오">${(SCENARIOS[s.id] ?? []).map((sc, k) =>
      `<button type="button" data-scn="${sc.id}" aria-pressed="${k === 0}">${esc(sc.label)}</button>`).join('')}</div>
    <p class="sim-note" data-note>${esc(SCENARIOS[s.id]?.[0]?.note ?? '')}</p>
  </div>
  <div class="sim-decision" aria-live="polite"><h4>의사결정으로 옮기면</h4><p data-decision data-default="${esc(m.decision)}">${esc(SCENARIOS[s.id]?.[0]?.decision ?? m.decision)}</p></div>
  </div>
  <div class="sim-controls">${m.controls}</div>
  <div class="sim-charts">${m.charts}</div>
  <p class="sim-stats" data-stats aria-live="polite"></p>
  <h3>무엇을 보면 되나</h3>
  <ul class="sim-look">${m.look.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
  <p class="concept-related">관련 개념: ${rel}</p>
</section>`;
  }).join('\n');

  const body = `
${topbar({ active: 'lab' })}
<main class="lab-main" id="top">
  <header class="tool-hero">
    <h1>시뮬레이터</h1>
    <p class="index-lede">수식으로 읽으면 헷갈리는 네 가지를 손으로 움직여 본다. 숫자는 매번 새로 뽑으므로 조금씩 달라진다.</p>
  </header>
  <nav class="lab-nav" aria-label="시뮬레이터 목록">${nav}</nav>
  ${sections}
  ${footer()}
</main>
<script type="application/json" id="lab-scenarios">${JSON.stringify(SCENARIOS).replace(/</g, '\\u003c')}</script>`;

  return layout({
    title: '시뮬레이터 — 확률및통계학',
    description: '중심극한정리, 신뢰구간 포함률, 검정력, 베이즈 양성 예측도 시뮬레이터',
    bodyClass: 'page-lab',
    body,
    scripts: ['js/main.js', 'js/lab.js'],
  });
}
