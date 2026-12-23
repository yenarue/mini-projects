import { esc, topbar, footer } from './components.mjs';
import { layout } from './layout.mjs';
import { conceptHref } from '../lib/links.mjs';

/**
 * 개념 지도(map.html)의 그래프 데이터.
 *
 * `related`는 build.mjs가 이미 해석해 둔 배열이다({week, no, href, title, resolved}) —
 * 대상 개념이 아직 없으면 resolved:false지만 배열에는 남아 있다. 여기서는 그
 * 대상이 `concepts` 안에 실제로 있는지(=현재 그래프에 노드가 있는지)만 다시
 * 확인한다. 없으면 조용히 제외한다 — related 파싱 경고는 build.mjs가 이미
 * 냈으므로 여기서 또 경고를 내면 같은 문제를 두 번 보여주는 것이 된다.
 */
export function buildGraph(concepts, stages = []) {
  const stageTitle = new Map(stages.map((s) => [s.id, s.title]));
  const ids = new Set(concepts.map((c) => c.id));
  const weekOf = new Map(concepts.map((c) => [c.id, c.week]));
  const degree = new Map();
  const seen = new Set();
  const edges = [];

  for (const c of concepts) {
    for (const r of c.related ?? []) {
      if (!r.resolved || !ids.has(r.id) || r.id === c.id) continue;
      const key = [c.id, r.id].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ source: c.id, target: r.id, crossWeek: c.week !== weekOf.get(r.id) });
      degree.set(c.id, (degree.get(c.id) ?? 0) + 1);
      degree.set(r.id, (degree.get(r.id) ?? 0) + 1);
    }
  }

  const nodes = concepts.map((c) => ({
    id: c.id,
    week: c.week,
    no: c.no,
    slug: c.slug,
    title: c.title,
    en: c.english,
    href: c.href,
    oneLine: (c.question || c.oneLinerPlain || '').slice(0, 140),
    tags: [c.kind === 'guide' ? '주차 횡단' : stageTitle.get(c.stage), c.hasProjectCase ? '프로젝트 사례' : null].filter(Boolean),
    degree: degree.get(c.id) ?? 0,
  }));

  return { nodes, edges };
}

export function renderMapPage({ graph, weeks, stages = [] }) {
  const withConcepts = weeks.filter((w) => w.concepts.length);
  const allTags = [...new Set(graph.nodes.flatMap((n) => n.tags))].sort();

  const crossCount = graph.edges.filter((e) => e.crossWeek).length;

  const data = JSON.stringify(graph).replace(/</g, '\\u003c');

  const body = `
${topbar({ active: 'map' })}
<main class="page-map-main">
  <h1>개념 지도</h1>
  <p class="lede">
    각 개념 문서의 "관련 개념"으로 이은 그래프다. 개념 ${graph.nodes.length}개 ·
    연결 ${graph.edges.length}개 · 그중 주차를 넘는 연결 <strong>${crossCount}개</strong>는 굵고 진하게 표시했다.
    노드의 색은 주차, <strong class="plain">크기는 연결 수</strong>다 — 클수록 여러 개념과 이어진 허브 개념이다.
    개념을 클릭하면 바로 이어진 개념만 남기고 나머지를 흐리게 한다 — 한 번 더 누르면 개념 페이지로 간다.
  </p>

  <div class="map-controls">
    <label class="ctrl ctrl-search">
      <span>키워드</span>
      <input type="search" id="map-q" placeholder="예: 표본, p-value, 회귀" autocomplete="off" spellcheck="false">
    </label>
    <label class="ctrl ctrl-inline" title="키워드에 맞는 개념과 바로 이어진 개념도 함께 보여준다">
      <input type="checkbox" id="map-q-near" checked>
      <span>연결된 개념도</span>
    </label>
    <span class="map-q-count" id="map-q-count" aria-live="polite"></span>
    <label class="ctrl">
      <span>주차</span>
      <select id="map-week">
        <option value="all">전체</option>
        ${withConcepts.map((w) => `<option value="${esc(w.id)}">${esc(w.id)} · ${esc(w.title)}</option>`).join('')}
      </select>
    </label>
    <label class="ctrl">
      <span>흐름</span>
      <select id="map-tag">
        <option value="all">전체</option>
        ${allTags.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
      </select>
    </label>
    <label class="ctrl ctrl-inline">
      <input type="checkbox" id="map-cross-only">
      <span>주차 간 연결만</span>
    </label>
    <button type="button" id="map-relayout" class="side-btn">다시 배치</button>
  </div>

  <div class="map-wrap">
    <svg id="map-svg" viewBox="0 0 960 680" role="img" aria-label="개념 관계 그래프"></svg>
    <div class="map-zoom" role="group" aria-label="확대·축소">
      <button type="button" id="map-zoom-in" aria-label="확대" title="확대 (+)">+</button>
      <button type="button" id="map-zoom-out" aria-label="축소" title="축소 (−)">−</button>
      <button type="button" id="map-zoom-fit" class="map-zoom-fit" title="전체 보기 (0)">전체</button>
      <span class="map-zoom-level" id="map-zoom-level" aria-live="polite">100%</span>
    </div>
    <p class="map-zoom-hint">⌘/Ctrl + 스크롤·핀치·더블클릭으로 확대, 확대한 뒤 드래그로 이동</p>
    <div class="map-tip" id="map-tip" hidden></div>
    <aside class="map-focus" id="map-focus" aria-live="polite" hidden></aside>
    <p class="map-empty" id="map-empty" hidden>조건에 맞는 개념이 없다.</p>
  </div>
  <p class="map-legend" id="map-legend"></p>

  ${footer()}
</main>
<script type="application/json" id="map-data">${data}</script>`;

  return layout({
    title: '개념 지도 — 확률및통계학',
    description: '개념 간 연결 그래프',
    bodyClass: 'page-map',
    body,
    scripts: ['js/main.js', 'js/map.js'],
  });
}
