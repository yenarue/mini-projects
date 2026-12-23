import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { splitBody, extractOneLiner, fileId, normalizeSource, sectionKeyFor } from '../lib/parse.mjs';
import { parseIndex } from '../lib/index-md.mjs';
import { rewriteLink, splitAlt } from '../lib/links.mjs';
import { renderMarkdown, isCaseQuote } from '../lib/render.mjs';
import { scanText } from '../lib/publiccheck.mjs';
import { buildGuideData } from '../templates/guide.mjs';
import { resolveRelated } from '../build.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const c = (week, no, kind = 'concept') => ({ id: `${week}/${no}`, week, no, kind, title: `t${no}`, href: `${week}.html#c${no}` });
const byFile = new Map([
  ['W03_2_p-value와_유의수준.md', c('W03', 2)],
  ['GUIDE_검정_방법_선택_가이드.md', c('GUIDE', 1, 'guide')],
]);

test('파일명 → 주차·번호', () => {
  assert.deepEqual(fileId('W02_8_신뢰구간.md'), { week: 'W02', no: 8, kind: 'concept' });
  assert.equal(fileId('GUIDE_x.md').kind, 'guide');
  assert.equal(fileId('INDEX.md'), null);
  assert.equal(fileId('_TEMPLATE.md'), null);
});

test('섹션 분할 — 머리말·푸터를 걷어낸다', () => {
  const md = '# W01 — 제목\n\n> 출처: W01-2 「x」\n\n---\n\n## 1. 정의\n\n**정의 문장.** 나머지.\n\n## 관련 개념\n\n- a\n\n---\n\n*[Claude 활용 안내] 본 자료는 …*\n\n<!-- 주석 -->\n';
  const { sourceShort, sections } = splitBody(md);
  assert.equal(sourceShort, 'W01-2 「x」');
  assert.deepEqual(sections.map((s) => s.key), ['def', 'related']);
  assert.ok(!sections[1].md.includes('Claude'));
  assert.equal(sectionKeyFor('4. 말로 설명하는 연습용 스크립트 (30초 버전)'), 'script');
});

test('한 줄 정의', () => {
  assert.equal(extractOneLiner('**A는 B다.** 설명.\n\n다음').oneLiner, 'A는 B다.');
  assert.equal(extractOneLiner('확률분포는 **지도**다. 분포를 알면.').oneLiner, '확률분포는 **지도**다.');
  assert.equal(extractOneLiner('### 소제목\n\n본문').oneLiner, '');
  const t = extractOneLiner('**신뢰구간(CI)** 은 범위로 추정하는 방법이다. 점추정은 숨긴다.');
  assert.equal(t.oneLiner, '**신뢰구간(CI)** 은 범위로 추정하는 방법이다.');
  assert.equal(t.rest, '점추정은 숨긴다.');
  const c = extractOneLiner('**통계란 판단 과정이다** (강의자료 p.17).\n\n- 목록');
  assert.equal(c.oneLiner, '통계란 판단 과정이다 (강의자료 p.17).');
  assert.equal(c.rest, '- 목록');
});

test('출처 정리', () => {
  assert.equal(normalizeSource('W02_KAIST_확률및통계학_2026_Summer_Week2-2_표본추출과 신뢰의 측정.pdf — Part 3'), 'W02-2 「표본추출과 신뢰의 측정」 — Part 3');
  assert.equal(normalizeSource('[W06 안내](../강의자료/x.md) · Shmueli'), 'W06 안내 · Shmueli');
});

test('INDEX 표 파싱', () => {
  const md = '## 주차별 개념 맵\n\n### W02-1 (7/10) — 조건부확률, 확률분포\n\n| 상태 | 개념 | 문서 | 질문 |\n|---|---|---|---|\n| ✅ | 베이즈 | [W02_1_베이즈정리.md](W02_1_베이즈정리.md) | **양성**이면? |\n\n## 주차 횡단 문서\n\n| ✅ | 가이드 | [GUIDE_a.md](GUIDE_a.md) | 어떤 기법? | 시점 |\n\n## 개념 ↔ 과제\n\n| [x](W02_1_베이즈정리.md) | 다른 곳 |\n';
  const { sessions, questions } = parseIndex(md);
  assert.deepEqual(sessions.map((s) => s.id), ['W02-1', 'GUIDE']);
  assert.equal(sessions[0].dates, '7/10');
  assert.equal(questions.get('W02_1_베이즈정리.md'), '양성이면?');
  assert.equal(questions.get('GUIDE_a.md'), '어떤 기법?');
});

test('링크 재작성 (PRD §5.3)', () => {
  assert.deepEqual(rewriteLink('W03_2_p-value와_유의수준.md', byFile), { href: 'W03.html#c2' });
  assert.deepEqual(rewriteLink('W03_2_p-value%EC%99%80_%EC%9C%A0%EC%9D%98%EC%88%98%EC%A4%80.md#x', byFile), { href: 'W03.html#c2' });
  assert.deepEqual(rewriteLink('GUIDE_검정_방법_선택_가이드.md', byFile), { href: 'guide.html#doc' });
  assert.deepEqual(rewriteLink('INDEX.md', byFile), { href: 'index.html' });
  assert.equal(rewriteLink('../개별프로젝트/03_최종보고서/최종보고서_김예나.md', byFile).reason, 'private');
  assert.equal(rewriteLink('../팀%20프로젝트/02_발표자료/QA대비노트.md', byFile).reason, 'private');
  assert.equal(rewriteLink('W09_1_없음.md', byFile).reason, 'missing');
  assert.equal(rewriteLink('https://youtu.be/x', byFile).external, true);
  assert.deepEqual(splitAlt('캡션|610'), { alt: '캡션', width: 610 });
});

test('렌더 — 수식·표 안의 |·사례 블록·비공개 링크', () => {
  const md = '| a | b |\n|---|---|\n| x | $P(B|A)$ |\n\n$$\\frac{a}{b}$$\n\n> **개별 프로젝트 실제 사례** — [보고서](../개별프로젝트/r.md)에서 +0.198.\n';
  const { html, plain } = renderMarkdown(md, { byFile, images: new Set(), idPrefix: 'c1', headings: [] });
  assert.ok(html.includes('class="katex"'));
  assert.ok(html.includes('math-display'));
  assert.equal((html.match(/<td>/g) ?? []).length, 2, '표 셀이 | 때문에 쪼개지면 안 된다');
  assert.ok(html.includes('blockquote class="case"'));
  assert.ok(!html.includes('개별프로젝트/'));
  assert.ok(plain.includes('P(B|A)'));
  assert.ok(isCaseQuote('> [개별 프로젝트](x)의'));
});

test('공개 범위 검사', () => {
  assert.equal(scanText('<a href="../개별프로젝트/x.md">', 'f').length, 1);
  assert.equal(scanText('<a href="https://x.edu/shmueli.pdf">', 'f').length, 0);
  assert.equal(scanText('<a href="report.pdf">', 'f').length, 1);
  assert.equal(scanText('개별 프로젝트 사례', 'f').length, 0);
});

test('related 해석 — 제목·별칭·없는 개념', () => {
  const a = { id: 'W02/7', title: '표본분포와 중심극한정리', href: 'W02.html#c7' };
  const ctx = { byTitle: new Map([[a.title, a]]), byId: new Map([[a.id, a]]), aliases: { 중심극한정리: 'W02/7', 교란변수: null } };
  assert.equal(resolveRelated('표본분포와 중심극한정리', ctx).href, 'W02.html#c7');
  assert.equal(resolveRelated('중심극한정리', ctx).id, 'W02/7');
  assert.equal(resolveRelated('교란변수', ctx).resolved, false);
  assert.equal(resolveRelated('없는이름', ctx), null);
});

test('도우미 트리 — 모든 경로가 결과에 닿고 참조가 실존한다', () => {
  const tree = yaml.load(fs.readFileSync(path.join(HERE, '..', 'guide-tree.yml'), 'utf8'));
  const ids = new Set();
  for (const r of Object.values(tree.results)) for (const id of r.refs ?? []) ids.add(id);
  const byId = new Map([...ids, ...tree.report.explain_refs, ...tree.report.predict_refs].map((id) => [id, { title: id, href: `${id}.html` }]));
  const warns = [];
  const data = buildGuideData(tree, byId, (s, m) => warns.push(m));
  assert.deepEqual(warns, []);
  const reached = new Set();
  const walk = (node, depth) => {
    assert.ok(depth < 8, '경로가 너무 길다');
    for (const o of data.nodes[node].options) {
      if (o.result) reached.add(o.result);
      else walk(o.next, depth + 1);
    }
  };
  walk(data.start, 0);
  assert.deepEqual([...reached].sort(), Object.keys(data.results).sort(), '도달하지 못하는 결과가 있다');
});

test('한국어 조사 앞의 굵게', () => {
  const { html } = renderMarkdown('**위기(replication crisis)**의 원인, **"질문"**를 적는다, **a** b **c**', { byFile, idPrefix: 'c1', headings: [] });
  assert.ok(!html.includes('**'), html);
  assert.equal((html.match(/<strong>/g) ?? []).length, 4);
});
