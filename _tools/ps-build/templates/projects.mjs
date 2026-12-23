import { esc, topbar, footer } from './components.mjs';
import { layout } from './layout.mjs';
import { KATEX_CSS } from './week.mjs';

/** 프로젝트 소개 (PRD §6.8). 카드 끝의 개념 목록은 INDEX.md 연결표에서 온다. */
export function renderProjectsPage({ data, usedBy }) {
  const cards = (data?.projects ?? []).map((p) => {
    const used = usedBy[p.id] ?? [];
    return `
<section class="concept project" id="${esc(p.id)}">
  <p class="project-kind">${esc(p.label)}</p>
  ${p.html}
  ${used.length ? `<div class="project-used"><h4>이 프로젝트에 쓰인 개념 ${used.length}개</h4>
    <ul>${used.map((c) => `<li><a href="${c.href}">${esc(c.title)}</a></li>`).join('')}</ul></div>` : ''}
</section>`;
  }).join('\n');

  const body = `
${topbar({ active: 'projects' })}
<main class="projects-main" id="top">
  <header class="tool-hero">
    <h1>${esc(data?.title || '프로젝트')}</h1>
    ${data?.introHtml ?? '<p>아직 올린 내용이 없습니다.</p>'}
  </header>
  ${(data?.projects ?? []).length > 1 ? `<nav class="project-nav" aria-label="프로젝트 바로가기">${data.projects.map((p) =>
    `<a href="#${esc(p.id)}"><span class="lab-no">${esc(p.label)}</span> ${esc(p.title ?? '')}</a>`).join('')}</nav>` : ''}
  ${cards}
  ${footer()}
</main>`;

  return layout({
    title: '프로젝트 — 확률및통계학',
    description: '개념 문서의 사례가 나온 개별 프로젝트와 팀 발표 프로젝트 소개',
    bodyClass: 'page-week page-projects',
    head: `<link rel="stylesheet" href="week.css">\n  ${KATEX_CSS}`,
    body,
    scripts: ['js/main.js'],
  });
}
