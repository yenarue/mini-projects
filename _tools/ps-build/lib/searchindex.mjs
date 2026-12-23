/**
 * 검색 색인 — js/main.js가 읽는 Doc 형태({ href, title, en, week, tags, oneLine, body, refs })를
 * 그대로 맞춘다. 개념 31개 + 시뮬레이터 4개.
 */
export function buildSearchIndex(concepts, weeks, sims = []) {
  const titleOf = new Map(weeks.map((w) => [w.id, w.title]));
  const docs = concepts.map((c) => ({
    id: c.id,
    week: c.kind === 'guide' ? '가이드' : (c.session ?? c.week),
    weekTopic: titleOf.get(c.week) ?? '',
    no: c.no,
    href: c.href,
    title: c.title,
    en: c.english,
    tags: [],
    oneLine: [c.oneLinerPlain, c.question].filter(Boolean).join(' '),
    body: c.sections.map((s) => s.plain).join(' ').replace(/\s+/g, ' ').trim(),
    refs: c.sourceShort ?? '',
  }));
  for (const s of sims) {
    docs.push({
      id: `lab/${s.id}`,
      week: '시뮬레이터',
      weekTopic: '',
      no: 0,
      href: `lab.html#${s.id}`,
      title: s.title,
      en: 'Simulator',
      tags: ['시뮬레이터'],
      oneLine: s.title,
      body: '',
      refs: '',
    });
  }
  return { builtAt: new Date().toISOString(), docs };
}

export function estimateSize(index) {
  return Buffer.byteLength(JSON.stringify(index), 'utf8');
}
