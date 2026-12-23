import { esc, topbar, footer } from './components.mjs';
import { layout } from './layout.mjs';

const ARROW = '<svg class="ico frame-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/** 주차 카드: 세션 제목 + 개념별 "답하는 질문" (DESIGN §3). */
function weekCard(week) {
  const sessions = week.sessions.map((s) => `
      <div class="wc-session">
        ${week.sessions.length > 1 ? `<span class="wc-session-id">${esc(s.id)} · ${esc(s.title)}</span>` : ''}
        <ul class="wc-concepts">${s.concepts.map((c) => `
          <li><a href="${c.href}"><span class="wc-c-title">${esc(c.title)}</span>${c.question ? `<span class="wc-c-q">${esc(c.question)}</span>` : ''}</a></li>`).join('')}
        </ul>
      </div>`).join('');

  return `
<article class="week-card ps-week-card">
  <header class="wc-head">
    <a class="wc-id-link" href="${esc(week.id)}.html"><span class="wc-id">${esc(week.id)}</span> <span class="wc-topic">${esc(week.title)}</span></a>
    <span class="wc-count">${esc(week.dates)} · 개념 ${week.concepts.length}개</span>
  </header>
  ${week.note ? `<p class="wc-note">${esc(week.note)}</p>` : ''}
  ${sessions}
</article>`;
}

export function renderIndexPage({ weeks, stages, concepts, sims }) {
  const total = concepts.length;
  const cases = concepts.filter((c) => c.hasProjectCase && c.kind === 'concept');
  const guide = concepts.find((c) => c.kind === 'guide');

  const frame = stages.map((st, i) => {
    const ws = weeks.filter((w) => w.stage === st.id);
    const items = ws.flatMap((w) => w.concepts).map((c) => `<li><a href="${c.href}">${esc(c.title)}</a></li>`).join('');
    return `${i ? ARROW : ''}
    <div class="frame-col">
      <h3>${esc(st.title)}</h3>
      <p class="frame-note">${esc(ws.map((w) => w.id).join(' · '))} — ${esc(st.note)}</p>
      <ul>${items}</ul>
    </div>`;
  }).join('');

  const body = `
${topbar({ active: 'index' })}
<main class="index-main" id="top">
  <header class="index-hero">
    <h1>학기 지도</h1>
    <p class="hero-meta">CC.50011 확률및통계학 · KAIST 2026 여름학기 · 개념 ${total}개</p>
    <p class="index-lede">
      경영 의사결정을 위한 통계 수업의 개념을 정리했다. 모든 개념은
      <strong>정의 → 왜 헷갈리는가 → 실생활 적용 → 30초로 말하기 → 요약</strong> 순서로 읽고,
      마지막 줄은 언제나 "그래서 무엇을 결정할 수 있는가"로 끝난다.
    </p>
  </header>

  <section class="ps-tools" aria-label="도구">
    <a class="tool-card" href="guide.html">
      <span class="tool-title">검정 방법 선택</span>
      <span class="tool-desc">목적 → Y 유형 → X 유형 순으로 답하면 쓸 기법과 보고할 숫자를 알려준다.</span>
    </a>
    <a class="tool-card" href="lab.html">
      <span class="tool-title">시뮬레이터</span>
      <span class="tool-desc">${sims.map((s) => esc(s.title)).join(' · ')}</span>
    </a>
    <a class="tool-card" href="map.html">
      <span class="tool-title">개념 지도</span>
      <span class="tool-desc">개념 ${total}개가 서로 어떻게 이어지는지 — 주차를 넘는 연결을 따라간다.</span>
    </a>
  </section>

  <h2 class="section-title">과목의 흐름</h2>
  <p class="section-lede">강의 순서는 그대로 분석의 순서다. 데이터를 보고, 불확실성을 재고, 판단하고, 관계를 재서 예측한다.</p>
  <div class="frame-flow">${frame}
  </div>

  <h2 class="section-title">주차별 개념</h2>
  <div class="ps-week-grid">
    ${weeks.map(weekCard).join('')}
  </div>
  ${guide ? `<p class="section-lede">주차를 가로지르는 문서 — <a href="${guide.href}">${esc(guide.title)}</a>: ${esc(guide.question)}</p>` : ''}

  <h2 class="section-title">실제 분석에서 쓰인 개념</h2>
  <p class="section-lede">개념 ${cases.length}개에 실제 분석 사례가 들어 있다. 사례는 두 프로젝트에서 왔고, 본문에서는
    <span class="tag tag-case">개별 프로젝트 · 기업 AI 활용 분석</span> 같은 표지로 보인다. 각 프로젝트가 무엇이었는지는
    <a href="projects.html">프로젝트 소개</a>에 있다.</p>
  <ul class="case-list">${cases.map((c) => `<li><a href="${c.href}">${esc(c.title)}</a></li>`).join('')}</ul>

  ${footer()}
</main>`;

  return layout({
    title: '확률및통계학 개념 정리',
    description: 'CC.50011 확률및통계학 주차별 개념 정리, 검정 방법 선택 도우미, 시뮬레이터, 개념 지도',
    bodyClass: 'page-index',
    body,
    scripts: ['js/main.js'],
  });
}
