import { esc, topbar, footer } from './components.mjs';
import { layout } from './layout.mjs';
import { conceptBlock, KATEX_CSS } from './week.mjs';

/**
 * guide-tree.yml → 페이지에 심을 JSON. 개념 참조(W03/5)를 실제 제목·링크로 바꾸고,
 * 트리 구조(없는 노드·결과로 가는 선택지, 순환)를 검사한다.
 */
export function buildGuideData(tree, byId, warn) {
  const ref = (id) => {
    const c = byId.get(id);
    if (!c) { warn('guide', `guide-tree.yml: 개념 ${id}가 없습니다`); return null; }
    return { id, title: c.title, href: c.href };
  };
  const refs = (ids = []) => ids.map(ref).filter(Boolean);

  const nodes = tree.nodes ?? {};
  const results = {};
  for (const [id, r] of Object.entries(tree.results ?? {})) {
    results[id] = { ...r, refs: refs(r.refs) };
  }
  for (const [id, n] of Object.entries(nodes)) {
    for (const o of n.options ?? []) {
      if (o.next && !nodes[o.next]) warn('guide', `노드 ${id}의 선택지 "${o.label}" → 없는 노드 ${o.next}`);
      if (o.result && !results[o.result]) warn('guide', `노드 ${id}의 선택지 "${o.label}" → 없는 결과 ${o.result}`);
      if (!o.next && !o.result) warn('guide', `노드 ${id}의 선택지 "${o.label}"에 next/result가 없습니다`);
    }
  }
  // 순환 검사: 시작 노드에서 모든 경로가 결과에 닿아야 한다.
  const visit = (id, seen) => {
    if (seen.has(id)) { warn('guide', `순환: ${[...seen, id].join(' → ')}`); return; }
    const n = nodes[id];
    if (!n) return;
    for (const o of n.options ?? []) if (o.next) visit(o.next, new Set([...seen, id]));
  };
  visit(tree.start, new Set());

  const rep = tree.report ?? {};
  return {
    start: tree.start,
    nodes,
    results,
    report: {
      explain: { text: rep.explain, refs: refs(rep.explain_refs) },
      predict: { text: rep.predict, refs: refs(rep.predict_refs) },
    },
  };
}

export function renderGuidePage({ data, doc }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const body = `
${topbar({ active: 'guide' })}
<main class="guide-main" id="top">
  <header class="tool-hero">
    <h1>검정 방법 선택</h1>
    <p class="index-lede">내 상황에 맞는 기법을 질문 다섯 개 안에 찾는다. 분기표는 출발점이지 결론이 아니다 —
      결과 카드의 개념 문서에서 가정과 한계를 확인한다.</p>
  </header>

  <section class="wizard" id="wizard" aria-live="polite">
    <nav class="wz-path" id="wz-path" aria-label="지금까지 고른 답"></nav>
    <div class="wz-stage" id="wz-stage">
      <noscript><p>이 도우미는 JavaScript가 필요하다. 아래 가이드 전문의 표로 같은 판단을 할 수 있다.</p></noscript>
    </div>
  </section>

  <div class="guide-doc page-week-doc">
    ${doc ? conceptBlock(doc) : ''}
  </div>
  ${footer()}
</main>
<script type="application/json" id="guide-data">${json}</script>`;

  return layout({
    title: '검정 방법 선택 — 확률및통계학',
    description: '목적·변수 유형·집단 수로 통계 기법을 고르는 도우미',
    bodyClass: 'page-week page-guide',
    head: `<link rel="stylesheet" href="week.css">\n  ${KATEX_CSS}`,
    body,
    scripts: ['js/main.js', 'js/guide.js'],
  });
}
