import { fileId } from './parse.mjs';

/** 개념 앵커: 주차 안의 순번 N → `c{N}` (PRD §5.4). */
export function conceptSlug(c) {
  return c.kind === 'guide' ? 'doc' : `c${c.no}`;
}

export function conceptHref(c) {
  return c.kind === 'guide' ? 'guide.html#doc' : `${c.week}.html#c${c.no}`;
}

const EXTERNAL = /^(https?:|mailto:)/i;

/**
 * 원본 마크다운 링크 → 사이트 링크 (PRD §5.3).
 * 반환: { href, external } 또는 null(평문으로 남김). 평문이 되는 이유는
 * reason으로 돌려줘서 경고 여부를 호출자가 고른다.
 *
 * @param {string} href 원본 href
 * @param {Map<string, object>} byFile 파일명(NFC) → 개념
 */
export function rewriteLink(href, byFile) {
  if (!href) return { plain: true, reason: 'empty' };
  if (EXTERNAL.test(href)) return { href, external: true };
  if (href.startsWith('#')) return { plain: true, reason: 'fragment' };

  let decoded = href;
  try { decoded = decodeURIComponent(href); } catch {}
  decoded = decoded.normalize('NFC');
  const pathPart = decoded.split('#')[0];

  // 프로젝트·팀 발표·과제·강의자료 원문은 공개하지 않는다(PRD §3 결정 1).
  if (pathPart.startsWith('../')) return { plain: true, reason: 'private' };
  if (pathPart === 'INDEX.md') return { href: 'index.html' };

  const name = pathPart.replace(/^\.\//, '');
  if (!name.includes('/') && fileId(name)) {
    const c = byFile.get(name);
    if (c) return { href: conceptHref(c) };
    return { plain: true, reason: 'missing' };
  }
  return { plain: true, reason: 'unknown' };
}

/** `img/x.svg` → `images/x.svg`. img/ 밖을 가리키면 null. */
export function rewriteImage(src) {
  const m = /^(?:\.\/)?img\/([^/]+)$/.exec(src);
  return m ? { href: `images/${m[1]}`, name: m[1] } : null;
}

/** `캡션|610` → { alt: '캡션', width: 610 } (Obsidian 폭 지정 문법). */
export function splitAlt(text) {
  const m = /^(.*)\|(\d+)\s*$/.exec(text ?? '');
  return m ? { alt: m[1].trim(), width: Number(m[2]) } : { alt: (text ?? '').trim(), width: null };
}
