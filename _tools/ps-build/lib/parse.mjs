import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

/**
 * 31개 문서가 모두 같은 6섹션 구조다(PRD §4.1). 제목 앞 번호("1. ")를 떼고
 * startsWith로 비교한다.
 */
export const SECTION_KEYS = [
  { key: 'def',       match: '정의' },
  { key: 'intuition', match: '직관' },
  { key: 'apply',     match: '실생활 적용' },
  { key: 'script',    match: '말로 설명하는' },
  { key: 'summary',   match: '핵심 요약' },
  { key: 'related',   match: '관련 개념' },
];

const FILE_RE = /^(W\d{2})_(\d+)_(.+)\.md$/;
const GUIDE_RE = /^GUIDE_(.+)\.md$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export function sectionKeyFor(heading) {
  const clean = heading.replace(/^\d+\.\s*/, '').trim();
  return SECTION_KEYS.find((s) => clean.startsWith(s.match))?.key ?? null;
}

/** 파일명 → { week, no, kind }. 개념 파일이 아니면 null. */
export function fileId(file) {
  const m = FILE_RE.exec(file);
  if (m) return { week: m[1], no: Number(m[2]), kind: 'concept' };
  if (GUIDE_RE.test(file)) return { week: 'GUIDE', no: 1, kind: 'guide' };
  return null;
}

/**
 * 머리말(H1 + "> 출처:" 줄)과 꼬리(구분선 + Claude 활용 안내)를 떼어내고
 * 남은 본문을 `## ` 단위 섹션으로 나눈다.
 */
export function splitBody(body) {
  const lines = body.split('\n');
  let sourceShort = '';
  const sections = [];
  let cur = null;

  for (const line of lines) {
    if (/^#\s/.test(line) && !cur) continue;
    const src = /^>\s*출처:\s*(.+)$/.exec(line);
    if (src && !cur) { sourceShort = normalizeSource(src[1]); continue; }
    const h2 = /^##\s+(.+?)\s*$/.exec(line);
    if (h2) {
      cur = { heading: h2[1], key: sectionKeyFor(h2[1]), md: '' };
      sections.push(cur);
      continue;
    }
    if (cur) cur.md += `${line}\n`;
  }

  // 마지막 섹션 끝의 "---" + "*[Claude 활용 안내] …*" + HTML 주석은 사이트 푸터가 대신한다.
  const last = sections.at(-1);
  if (last) {
    last.md = last.md
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\n-{3,}\s*\n+\*\[Claude 활용 안내\][\s\S]*$/, '\n')
      .replace(/\n-{3,}\s*$/, '\n');
  }
  for (const s of sections) s.md = s.md.replace(/^\s*-{3,}\s*$/gm, '').trim();
  return { sourceShort, sections };
}

/**
 * 출처 표기 정리: 마크다운 링크는 텍스트만 남기고, 강의 PDF 파일명은
 * "W02-1 「제목」" 약칭으로 바꾼다(템플릿 작성 규칙의 본문 출처 형식).
 */
export function normalizeSource(raw) {
  return String(raw ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/W\d{2}(?:_\d)?_KAIST_확률및통계학_2026_Summer_Week(\d)-(\d)_(.+?)\.pdf/g, (_, w, n, t) => `W0${w}-${n} 「${t.trim()}」`)
    .replace(/\s+/g, ' ')
    .trim();
}

/** 정의 섹션 첫 문단이 **…**로 시작하면 그 굵은 문장이 한 줄 정의다. */
export function extractOneLiner(defMd) {
  const first = (defMd.trim().split(/\n\s*\n/)[0] ?? '').trim();
  const restParas = defMd.trim().split(/\n\s*\n/).slice(1);
  let m = /^\*\*(.+?)\*\*/.exec(first);
  // 굵게가 문장 전체가 아니라 용어만 감쌌으면("**신뢰구간** 은 …") 첫 문장 전체를 쓴다.
  if (m && !/다\.?$/.test(m[1].trim())) m = null;
  if (!m) {
    // 굵은 문장으로 시작하지 않는 문서는 첫 문단이 산문이면 그 첫 문장을 쓴다.
    // 표·수식·소제목·목록으로 시작하면 한 줄 정의 없이 둔다.
    if (!first || /^(#|\||\$\$|[-*] |>|!\[)/.test(first) || first.includes('\n')) return { oneLiner: '', rest: defMd };
    const s = /^(.+?다\.)(\s|$)/.exec(first);
    if (!s) return { oneLiner: '', rest: defMd };
    const remainder = first.slice(s[1].length).trim();
    return { oneLiner: s[1].trim(), rest: [remainder, ...restParas].filter(Boolean).join('\n\n') };
  }
  let remainder = first.slice(m[0].length).trim();
  let oneLiner = m[1].trim();
  // 굵은 문장 바로 뒤의 출처 괄호 "(강의자료 p.17)."는 한 줄 정의에 붙인다 — 본문에 홀로 남지 않게.
  const cite = /^(\([^)]*\))\.?\s*/.exec(remainder);
  if (cite) {
    oneLiner = `${oneLiner.replace(/\.$/, '')} ${cite[1]}.`;
    remainder = remainder.slice(cite[0].length).trim();
  }
  const rest = [remainder, ...restParas].filter(Boolean).join('\n\n');
  return { oneLiner, rest };
}

export function parseConceptFile(absPath, warnings) {
  const file = path.basename(absPath);
  const id = fileId(file);
  if (!id) return null;

  const raw = fs.readFileSync(absPath, 'utf8');
  const fm = FRONTMATTER.exec(raw);
  if (!fm) {
    warnings.add('parse', `${file}: frontmatter가 없어 건너뜁니다`);
    return null;
  }
  let meta;
  try {
    meta = yaml.load(fm[1]) ?? {};
  } catch (err) {
    warnings.add('parse', `${file}: frontmatter 파싱 실패 — ${err.message}`);
    return null;
  }

  const { sourceShort, sections } = splitBody(raw.slice(fm[0].length));
  for (const s of sections) {
    if (!s.key) {
      s.key = 'other';
      warnings.add('parse', `${file}: 알 수 없는 섹션 "${s.heading}" — 펼친 채로 싣습니다`);
    }
  }

  const def = sections.find((s) => s.key === 'def');
  let oneLiner = '';
  if (def) {
    const r = extractOneLiner(def.md);
    oneLiner = r.oneLiner;
    def.md = r.rest;
  }
  if (!oneLiner) warnings.add('parse', `${file}: 한 줄 정의(정의 섹션 첫 굵은 문장)를 찾지 못했습니다`);

  return {
    id: `${id.week}/${id.no}`,
    week: id.week,
    no: id.no,
    kind: id.kind,
    file,
    title: String(meta.concept ?? '').trim(),
    english: String(meta.english ?? '').trim(),
    relatedRaw: Array.isArray(meta.related) ? meta.related.map(String) : [],
    source: String(meta.source ?? ''),
    sourceShort: sourceShort || normalizeSource(meta.source),
    oneLiner,
    sections,
  };
}

export function collectConcepts(conceptDir, warnings) {
  const files = fs.readdirSync(conceptDir)
    .map((f) => f.normalize('NFC'))
    .filter((f) => fileId(f))
    .sort((a, b) => {
      const A = fileId(a), B = fileId(b);
      if (A.week !== B.week) return A.week === 'GUIDE' ? 1 : B.week === 'GUIDE' ? -1 : A.week.localeCompare(B.week);
      return A.no - B.no;
    });
  return files
    .map((f) => parseConceptFile(path.join(conceptDir, f), warnings))
    .filter(Boolean);
}
