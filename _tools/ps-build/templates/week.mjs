import { esc, topbar, weeknav, sidebar, footer } from './components.mjs';
import { layout } from './layout.mjs';
import { CHEVRON } from '../lib/render.mjs';

export const KATEX_CSS =
  '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous">';

/** 펼친 채로 두는 섹션(PRD §4.1). 나머지는 <details>로 접는다. */
const OPEN_SECTIONS = new Set(['def', 'intuition', 'summary', 'other']);

const SECTION_LABEL = {
  def: '정의',
  intuition: '직관 — 왜 헷갈리는가',
  apply: '실생활 적용 예시',
  script: '말로 설명하는 30초 스크립트',
  summary: '핵심 요약',
  related: '관련 개념',
};

const FOCUS_ICON =
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
const UP_ICON =
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';

function sectionLabel(section) {
  return SECTION_LABEL[section.key] ?? section.heading.replace(/^\d+\.\s*/, '');
}

/** 섹션 제목 = 장(章) 구분 (DESIGN §2.1): 원본 번호를 살려 위치를 보여준다. */
function sectionTitle(section) {
  const no = /^(\d+)\./.exec(section.heading)?.[1];
  return `${no ? `<span class="sec-no">${no}</span>` : ''}${esc(sectionLabel(section))}`;
}

function sectionBlock(concept, section) {
  const label = sectionTitle(section);
  const id = `${concept.slug}-${section.key}`;
  if (!section.html.trim()) return '';
  if (OPEN_SECTIONS.has(section.key)) {
    return `<div class="sec sec-${section.key}" id="${id}"><h4 class="sec-title">${label}</h4>${section.html}</div>`;
  }
  return `<details class="sec sec-fold" id="${id}" data-sec="${id}">
  <summary class="sec-title">${label}${CHEVRON}</summary>
  <div class="sec-body">${section.html}</div>
</details>`;
}

/** 개념 블록 하나 — 주차 페이지와 guide.html(가이드 전문)이 함께 쓴다. */
export function conceptBlock(concept, { sims = [] } = {}) {
  const related = (concept.related ?? [])
    .map((r) => (r.resolved
      ? `<a href="${r.href}">${esc(r.title)}</a>`
      : `<span class="related-pending">${esc(r.title)}</span>`))
    .join(' · ');

  const simLinks = sims
    .map((s) => `<a href="lab.html#${s.id}">${esc(s.title)}</a>`)
    .join(' · ');

  const meta = [
    concept.kind === 'guide' ? '주차 횡단 문서' : `${concept.session ?? concept.week} · 개념 ${concept.no}`,
    concept.sourceShort ? `출처 ${concept.sourceShort}` : '',
  ].filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join('');

  return `
<section class="concept" id="${concept.slug}">
  <h2 class="concept-title">${esc(concept.title)}</h2>
  ${concept.english ? `<p class="concept-en">${esc(concept.english)}</p>` : ''}
  ${concept.question ? `<p class="concept-q">${esc(concept.question)}</p>` : ''}
  <div class="concept-meta">
    ${meta}
    <button type="button" class="focus-btn" data-focus-target="${concept.slug}" aria-label="집중 모드로 보기" title="집중 모드 (F)">${FOCUS_ICON}<span>집중해서 읽기</span></button>
  </div>
  ${concept.oneLinerHtml ? `<div class="sec sec-definition" id="${concept.slug}-oneliner"><h4>한 줄 정의</h4><p>${concept.oneLinerHtml}</p></div>` : ''}
  ${concept.sections.map((s) => sectionBlock(concept, s)).join('\n')}
  ${simLinks ? `<p class="concept-sim">시뮬레이터로 확인 → ${simLinks}</p>` : ''}
  ${related ? `<p class="concept-related">관련: ${related}</p>` : ''}
  <p class="concept-top"><a href="#top">${UP_ICON}맨 위로</a></p>
</section>`;
}

/**
 * 사이드바 하위 목차: 소제목(h3)이 있는 섹션만 섹션 이름 아래에 묶는다 —
 * 본문의 장 → 소제목 위계와 목차를 맞춘다.
 */
function conceptSubItems(concept) {
  const out = [];
  for (const s of concept.sections) {
    const hs = (concept.headings ?? []).filter((h) => h.section === s.key);
    if (!hs.length) continue;
    out.push({ href: `#${concept.slug}-${s.key}`, label: sectionLabel(s), kind: 'sec' });
    for (const h of hs) out.push({ href: `#${h.id}`, label: h.text.replace(/\s*\(.*?\)\s*$/, ''), kind: 'h' });
  }
  return out;
}

function weekSidebar(week) {
  const navItems = [];
  let first = true;
  for (const session of week.sessions) {
    if (week.sessions.length > 1) navItems.push({ group: `${session.id} · ${session.title}` });
    for (const c of session.concepts) {
      navItems.push({
        href: `#${c.slug}`,
        slug: c.slug,
        no: String(c.no),
        title: c.title,
        active: first,
        subItems: conceptSubItems(c),
      });
      first = false;
    }
  }
  return sidebar({
    chapterLabel: `${week.id} · ${week.dates} · 개념 ${week.concepts.length}개`,
    title: week.title,
    navItems,
  });
}

export function renderWeekPage({ week, weeks, simsFor }) {
  const blocks = [];
  for (const session of week.sessions) {
    if (week.sessions.length > 1) {
      blocks.push(`<h2 class="session-title" id="${esc(session.id)}">${esc(session.id)} · ${esc(session.title)}<span class="session-date">${esc(session.dates)}</span></h2>`);
    }
    for (const c of session.concepts) blocks.push(conceptBlock(c, { sims: simsFor(c) }));
  }

  const body = `
${topbar({ active: 'week' })}
${weeknav({ weeks, activeWeek: week.id })}
<div class="layout" id="top">
  ${weekSidebar(week)}
  <main>
    <div class="week-intro">
      <h1 class="week-title">${esc(week.title)}</h1>
      <p class="week-meta">${esc(week.id)} · ${esc(week.dates)} · 개념 ${week.concepts.length}개</p>
      ${week.note ? `<p class="legend">${esc(week.note)}</p>` : ''}
    </div>
    ${blocks.join('\n')}
    ${footer()}
  </main>
</div>`;

  return layout({
    title: `${week.id} · ${week.title} — 확률및통계학`,
    description: `${week.title} 개념 정리 ${week.concepts.length}개`,
    bodyClass: 'page-week',
    head: `<link rel="stylesheet" href="week.css">\n  ${KATEX_CSS}`,
    body,
    scripts: ['js/main.js'],
    hasSecondRow: true,
  });
}
