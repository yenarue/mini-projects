import fs from 'node:fs';

/**
 * web/projects.md → { title, intro, projects: [{ id, label, md }] }.
 * "## 이름 {#id}" 하나가 카드 하나. 파일이 없으면 null(페이지는 빈 안내로 만든다).
 */
export function parseProjects(file, warnings) {
  if (!fs.existsSync(file)) {
    warnings.add('projects', `프로젝트 소개 원본이 없습니다: ${file}`);
    return null;
  }
  const raw = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  const title = fm ? (/^title:\s*(.+)$/m.exec(fm[1])?.[1] ?? '').trim() : '';
  const body = fm ? raw.slice(fm[0].length) : raw;

  const parts = body.split(/^##\s+/m);
  const intro = parts.shift().trim();
  const projects = parts.map((p) => {
    const nl = p.indexOf('\n');
    const head = (nl < 0 ? p : p.slice(0, nl)).trim();
    const m = /^(.*?)\s*\{#([\w-]+)\}\s*$/.exec(head);
    if (!m) warnings.add('projects', `"## ${head}"에 {#id}가 없습니다`);
    const md = nl < 0 ? '' : p.slice(nl + 1).trim();
    // 카드 안 첫 "### 제목"을 바로가기 줄에 함께 보여준다.
    const title = /^###\s+(.+)$/m.exec(md)?.[1].trim() ?? '';
    return { id: m ? m[2] : head, label: m ? m[1] : head, title, md };
  });
  return { title, intro, projects };
}
