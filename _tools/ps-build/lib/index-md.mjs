/**
 * INDEX.md에서 표만 읽는다(PRD §4.3) — 세션 구분, 세션 제목·날짜, 개념별
 * "이 문서가 답하는 질문". 진행 현황·메모·역링크 표는 읽지 않는다.
 *
 * 세션 헤딩: `### W02-1 (7/10) — 조건부확률·베이즈 정리, 확률분포`
 * 개념 행:   `| ✅ | 개념 | [W02_1_베이즈정리.md](W02_1_베이즈정리.md) | 질문 |`
 * 링크 셀 다음 셀이 질문이다(주차 횡단 표는 열 순서가 달라 위치로 찾지 않는다).
 */
const SESSION_RE = /^###\s+(W\d{2}(?:-\d)?)\s*\(([^)]*)\)\s*[—-]\s*(.+?)\s*$/;
const CROSS_RE = /^##\s+주차 횡단 문서/;
const LINK_CELL = /\[[^\]]*\]\(([^)]+\.md)\)/;

function cells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
}

function plain(s) {
  return s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

export function parseIndex(md, warnings) {
  const sessions = [];
  const questions = new Map(); // 파일명 → 질문
  let current = null;

  for (const line of md.split('\n')) {
    const h = SESSION_RE.exec(line);
    if (h) {
      current = { id: h[1], dates: h[2].trim(), title: plain(h[3]), files: [] };
      sessions.push(current);
      continue;
    }
    if (CROSS_RE.test(line)) {
      current = { id: 'GUIDE', dates: '', title: '주차 횡단 문서', files: [] };
      sessions.push(current);
      continue;
    }
    if (/^##\s/.test(line)) { current = null; continue; }
    if (!current || !line.trim().startsWith('|')) continue;

    const cs = cells(line);
    const i = cs.findIndex((c) => LINK_CELL.test(c));
    if (i < 0) continue;
    const file = decodeURIComponent(LINK_CELL.exec(cs[i])[1]);
    current.files.push(file);
    const q = cs[i + 1] ? plain(cs[i + 1]) : '';
    if (q) questions.set(file, q);
  }

  const used = sessions.filter((s) => s.files.length);
  if (!used.length) warnings?.add('index', 'INDEX.md에서 세션 표를 하나도 찾지 못했습니다 — 질문 없이 진행합니다');
  return { sessions: used, questions };
}

/**
 * INDEX.md 하단 "개념 ↔ 과제·프로젝트 연결" 표 → 프로젝트별 개념 파일 목록.
 * "쓰인 곳" 칸에 개별 프로젝트(최종보고서)가 있으면 solo, 팀 발표 자료가 있으면 team.
 */
export function parseUsage(md) {
  const out = { solo: [], team: [] };
  const start = md.search(/^##\s+개념 ↔ 과제·프로젝트 연결/m);
  if (start < 0) return out;
  for (const line of md.slice(start).split('\n')) {
    if (!line.trim().startsWith('|')) continue;
    const cs = cells(line);
    const m = LINK_CELL.exec(cs[0] ?? '');
    if (!m || cs.length < 2) continue;
    const file = decodeURIComponent(m[1]).normalize('NFC');
    const where = cs.slice(1).join(' ');
    if (/개별프로젝트|개별 프로젝트/.test(where) && !out.solo.includes(file)) out.solo.push(file);
    if (/팀(?:%20| )프로젝트|팀 발표/.test(where) && !out.team.includes(file)) out.team.push(file);
  }
  return out;
}
