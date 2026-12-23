#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { loadConfig } from './lib/config.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** 빌드 전역에서 공유하는 경고 수집기 */
export class Warnings {
  constructor() { this.items = []; }
  add(scope, message) { this.items.push({ scope, message }); }
  get count() { return this.items.length; }
  print() {
    if (this.items.length === 0) return;
    console.warn(`\n경고 ${this.items.length}건:`);
    for (const { scope, message } of this.items) {
      console.warn(`  [${scope}] ${message}`);
    }
  }
}

const readJson = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));

/**
 * related 이름 → 개념. 제목과 정확히 같으면 그대로, 아니면 aliases.json.
 * 반환 { title, href, resolved, id }.
 */
export function resolveRelated(name, { byTitle, byId, aliases }) {
  const direct = byTitle.get(name);
  if (direct) return { id: direct.id, title: direct.title, href: direct.href, resolved: true };
  if (Object.hasOwn(aliases, name)) {
    const target = aliases[name] && byId.get(aliases[name]);
    if (target) return { id: target.id, title: target.title, href: target.href, resolved: true };
    return { title: name, resolved: false };
  }
  return null;
}

/** INDEX 세션 + weeks.json → 주차 6개. 각 주차는 세션 목록과 개념 목록을 가진다. */
export function buildWeeks(weekDefs, sessions, byFile, warnings) {
  const weeks = weekDefs.map((w) => ({ ...w, sessions: [], concepts: [], dates: '' }));
  const byId = new Map(weeks.map((w) => [w.id, w]));
  for (const s of sessions) {
    if (s.id === 'GUIDE') continue;
    const week = byId.get(s.id.slice(0, 3));
    if (!week) {
      warnings.add('weeks', `INDEX.md의 ${s.id}가 weeks.json에 없습니다`);
      continue;
    }
    const concepts = s.files.map((f) => byFile.get(f.normalize('NFC'))).filter(Boolean);
    for (const c of concepts) c.session = s.id;
    week.sessions.push({ id: s.id, title: s.title, dates: s.dates, concepts });
    week.concepts.push(...concepts);
  }
  for (const w of weeks) {
    const ds = w.sessions.map((s) => s.dates);
    w.dates = [...new Set(ds)].join(', ');
  }
  return weeks.filter((w) => w.concepts.length);
}

async function main() {
  const startedAt = Date.now();
  const args = new Set(process.argv.slice(2));
  const cfg = loadConfig(HERE);
  if (args.has('--print-config')) {
    console.log(JSON.stringify(cfg, null, 2));
    return;
  }

  const warnings = new Warnings();
  const warn = (scope, msg) => warnings.add(scope, msg);

  // 1) 파싱
  const { collectConcepts } = await import('./lib/parse.mjs');
  const { parseIndex } = await import('./lib/index-md.mjs');
  const { conceptHref } = await import('./lib/links.mjs');
  const concepts = collectConcepts(cfg.conceptDir, warnings);
  const index = parseIndex(fs.readFileSync(cfg.indexFile, 'utf8'), warnings);

  const byFile = new Map(concepts.map((c) => [c.file, c]));
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const byTitle = new Map(concepts.map((c) => [c.title, c]));
  for (const c of concepts) {
    c.href = conceptHref(c);
    c.question = index.questions.get(c.file) ?? '';
    if (!c.question) warn('index', `${c.file}: INDEX.md에 "답하는 질문"이 없습니다`);
  }

  // 2) 렌더
  const { renderConcept } = await import('./lib/render.mjs');
  const images = new Set();
  for (const c of concepts) renderConcept(c, { byFile, images, warn });

  // 3) related 해석
  const aliases = readJson('aliases.json');
  for (const c of concepts) {
    c.related = c.relatedRaw.map((name) => {
      const r = resolveRelated(name, { byTitle, byId, aliases });
      if (!r) {
        warn('related', `${c.file}: related "${name}"를 찾지 못했습니다 — aliases.json에 추가하세요`);
        return { title: name, resolved: false };
      }
      return r;
    }).filter((r) => r.id !== c.id);
  }

  // 4) 주차·시뮬레이터 연결
  const weekCfg = readJson('weeks.json');
  const weeks = buildWeeks(weekCfg.weeks, index.sessions, byFile, warnings);
  const stageOf = new Map(weekCfg.weeks.map((w) => [w.id, w.stage]));
  for (const c of concepts) c.stage = stageOf.get(c.week) ?? null;
  const inWeek = new Set(weeks.flatMap((w) => w.concepts.map((c) => c.id)));
  for (const c of concepts) {
    if (c.kind === 'concept' && !inWeek.has(c.id)) warn('weeks', `${c.file}가 INDEX.md 표에 없어 주차 페이지에 실리지 않습니다`);
  }
  const sims = readJson('sims.json').sims;
  for (const s of sims) {
    for (const id of s.concepts) if (!byId.has(id)) warn('sims', `sims.json ${s.id}: 개념 ${id}가 없습니다`);
  }
  const simsFor = (c) => sims.filter((s) => s.concepts.includes(c.id));

  // 5) 정적 에셋
  fs.cpSync(path.join(HERE, 'assets'), cfg.outDir, { recursive: true });
  const { buildMapScript, buildLabScript } = await import('./lib/scripts.mjs');
  fs.writeFileSync(path.join(cfg.outDir, 'js', 'map.js'), buildMapScript(HERE), 'utf8');
  fs.writeFileSync(path.join(cfg.outDir, 'js', 'lab.js'), buildLabScript(HERE), 'utf8');
  for (const f of ['map-layout.mjs', 'lab-math.mjs']) fs.rmSync(path.join(cfg.outDir, 'js', f), { force: true });

  // 그림: 참조된 SVG만 복사, 남은 것은 고아로 지운다.
  const imgOut = path.join(cfg.outDir, 'images');
  fs.mkdirSync(imgOut, { recursive: true });
  for (const name of images) {
    const src = path.join(cfg.imgDir, name);
    if (!fs.existsSync(src)) { warn('image', `그림이 없습니다: img/${name}`); continue; }
    fs.copyFileSync(src, path.join(imgOut, name));
  }
  let orphans = 0;
  for (const f of fs.readdirSync(imgOut)) {
    if (!images.has(f.normalize('NFC'))) { fs.rmSync(path.join(imgOut, f)); orphans += 1; }
  }
  const unused = fs.readdirSync(cfg.imgDir).filter((f) => f.endsWith('.svg') && !images.has(f.normalize('NFC')));
  for (const f of unused) warn('image', `어느 문서도 참조하지 않는 그림: img/${f}`);

  // 6) 페이지
  const write = (name, html) => fs.writeFileSync(path.join(cfg.outDir, name), html, 'utf8');
  const { renderWeekPage } = await import('./templates/week.mjs');
  for (const week of weeks) write(`${week.id}.html`, renderWeekPage({ week, weeks, simsFor }));

  const { renderIndexPage } = await import('./templates/index.mjs');
  write('index.html', renderIndexPage({ weeks, stages: weekCfg.stages, concepts, sims }));

  const { buildGuideData, renderGuidePage } = await import('./templates/guide.mjs');
  const tree = yaml.load(fs.readFileSync(path.join(HERE, 'guide-tree.yml'), 'utf8'));
  const guideData = buildGuideData(tree, byId, warn);
  const guideDoc = concepts.find((c) => c.kind === 'guide');
  write('guide.html', renderGuidePage({ data: guideData, doc: guideDoc, weeks }));

  const { parseProjects } = await import('./lib/projects.mjs');
  const { parseUsage } = await import('./lib/index-md.mjs');
  const { renderMarkdown } = await import('./lib/render.mjs');
  const { renderProjectsPage } = await import('./templates/projects.mjs');
  const projData = parseProjects(cfg.projectsFile, warnings);
  if (projData) {
    const pctx = { byFile, images, warn, headings: [], idPrefix: 'p', where: 'web/projects.md' };
    projData.introHtml = renderMarkdown(projData.intro, pctx).html;
    for (const p of projData.projects) p.html = renderMarkdown(p.md, pctx).html;
  }
  const usage = parseUsage(fs.readFileSync(cfg.indexFile, 'utf8'));
  const usedBy = {};
  for (const [id, files] of Object.entries(usage)) {
    usedBy[id] = files.map((f) => byFile.get(f)).filter(Boolean);
    if (!usedBy[id].length) warn('projects', `INDEX.md 연결표에서 ${id} 프로젝트에 쓰인 개념을 찾지 못했습니다`);
  }
  write('projects.html', renderProjectsPage({ data: projData, usedBy }));

  const { renderLabPage } = await import('./templates/lab.mjs');
  write('lab.html', renderLabPage({ sims, byId }));

  const { buildGraph, renderMapPage } = await import('./templates/map.mjs');
  const graph = buildGraph(concepts, weekCfg.stages);
  write('map.html', renderMapPage({ graph, weeks, stages: weekCfg.stages }));

  // 7) 검색 색인
  const { buildSearchIndex, estimateSize } = await import('./lib/searchindex.mjs');
  const searchIndex = buildSearchIndex(concepts, weeks, sims);
  write('search-index.json', JSON.stringify(searchIndex));

  // 8) 검사
  const { assertNoModuleScripts, checkLinks } = await import('./lib/check.mjs');
  assertNoModuleScripts(cfg.outDir);
  const { checkPublic } = await import('./lib/publiccheck.mjs');
  const leaks = checkPublic(cfg.outDir);
  if (leaks.length) {
    for (const l of leaks) console.error(`  ${l.file}: "${l.pattern}" — …${l.context}…`);
    throw new Error(`공개 범위 검사 실패 ${leaks.length}건 (PRD §10) — 위 위치를 확인하세요`);
  }

  let broken = 0;
  if (args.has('--check')) {
    const result = checkLinks(cfg.outDir);
    broken = result.broken.length;
    console.log(`\n내부 링크 ${result.checked}건 검사`);
    if (broken) {
      console.log(`깨진 링크 ${broken}건:`);
      for (const b of result.broken) console.log(`  ${b.from} → ${b.href}  (${b.reason})`);
    } else {
      console.log('깨진 링크 없음');
    }
  }

  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `\n요약: 개념 ${concepts.length}개 · 주차 페이지 ${weeks.length}개 · 그림 ${images.size}개 (고아 ${orphans}개 삭제) · ` +
    `도우미 결과 ${Object.keys(guideData.results).length}개 · 지도 노드 ${graph.nodes.length}·엣지 ${graph.edges.length} · ` +
    `검색 ${searchIndex.docs.length}건 ${(estimateSize(searchIndex) / 1024).toFixed(0)}KB · 공개 검사 통과 · ` +
    `경고 ${warnings.count}건 · ${elapsed}초`
  );
  warnings.print();
  if (broken) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`\n빌드 실패: ${err.message}`);
    process.exit(1);
  });
}
