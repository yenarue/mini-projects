import fs from 'node:fs';
import path from 'node:path';

/**
 * 공개 범위 검사(PRD §3 결정 1, §10). 출력 HTML·JSON에 프로젝트 원문 경로,
 * 개인 식별 정보, 렌더 안 된 수식이 남아 있으면 빌드를 실패시킨다.
 */
export const FORBIDDEN = [
  /개별프로젝트\//, /팀(?:%20| )프로젝트\//, /\.\.\/(?:과제|강의자료)\//,
  /(?:href|src)="(?!https?:)[^"]*\.(?:pdf|ipynb|docx|xlsx|pptx|csv)"/,
  /김예나/, /20263864/, /곽영훈/, /최지희/,
  /\$\$/, /@@M[DI]\d/,
];

export function scanText(text, file) {
  const out = [];
  for (const re of FORBIDDEN) {
    const g = new RegExp(re.source, 'g');
    let m;
    while ((m = g.exec(text))) {
      const i = m.index;
      out.push({ file, pattern: re.source, context: text.slice(Math.max(0, i - 40), i + 40).replace(/\s+/g, ' ') });
    }
  }
  return out;
}

export function checkPublic(outDir) {
  const out = [];
  for (const f of fs.readdirSync(outDir)) {
    if (!/\.(html|json)$/.test(f)) continue;
    out.push(...scanText(fs.readFileSync(path.join(outDir, f), 'utf8'), f));
  }
  return out;
}
