import katex from 'katex';

/**
 * 수식은 marked보다 먼저 빼낸다(PRD §5, PLAN Task 3). 그대로 두면 marked가
 * `_`·`*`를 강조로 읽고, 표 셀 안의 `P(B|A)`의 `|`를 셀 구분자로 잘라 버린다.
 * 빼낸 자리에는 마크다운 문법과 겹치지 않는 표지(`@@MD0@@`)를 넣고,
 * HTML이 나온 뒤에 KaTeX 결과로 되돌린다. 수식이 깨진 채 게시되면 안 되므로
 * KaTeX 오류는 빌드 실패로 올린다(PRD §9).
 */
const DISPLAY = /\$\$([\s\S]+?)\$\$/g;
const INLINE = /(?<![\\$])\$(?!\$)([^\n$]+?)(?<![\\\s])\$(?!\$)/g;

export function extractMath(md) {
  const items = [];
  let out = md.replace(DISPLAY, (_, tex) => {
    items.push({ tex: tex.trim(), display: true });
    return `\n\n@@MD${items.length - 1}@@\n\n`;
  });
  out = out.replace(INLINE, (_, tex) => {
    items.push({ tex: tex.trim(), display: false });
    return `@@MI${items.length - 1}@@`;
  });
  return { md: out, items };
}

export function renderTex(tex, display, where = '') {
  try {
    return katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: 'ignore', output: 'htmlAndMathml' });
  } catch (err) {
    throw new Error(`수식 렌더 실패${where ? ` (${where})` : ''}: ${err.message}\n  수식: ${tex}`);
  }
}

export function restoreMath(html, items, where = '') {
  return html
    .replace(/<p>\s*@@MD(\d+)@@\s*<\/p>/g, (_, i) => `<div class="math-display">${renderTex(items[i].tex, true, where)}</div>`)
    .replace(/@@MD(\d+)@@/g, (_, i) => `<div class="math-display">${renderTex(items[i].tex, true, where)}</div>`)
    .replace(/@@MI(\d+)@@/g, (_, i) => renderTex(items[i].tex, false, where));
}

/** 검색 색인·툴팁용 평문: 수식은 TeX 원문을 그대로 남긴다. */
export function mathPlain(items, text) {
  return text.replace(/@@M[DI](\d+)@@/g, (_, i) => items[i].tex);
}
