import { Marked, Renderer } from 'marked';
import { extractMath, restoreMath, mathPlain } from './math.mjs';
import { rewriteLink, rewriteImage, splitAlt, conceptSlug } from './links.mjs';

export const CHEVRON =
  '<svg class="ico ico-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
/** 사례 인용이 어느 프로젝트 것인지 — 표지 문구와 projects.html 앵커를 정한다. */
export function caseKind(raw) {
  const solo = /개별\s?프로젝트|개별프로젝트|최종보고서/.test(raw);
  const team = /팀(?:\s|%20)프로젝트|팀 발표/.test(raw);
  if (/두 프로젝트/.test(raw) || (solo && team)) return 'both';
  return team ? 'team' : 'solo';
}

const CASE_LABEL = {
  solo: { href: 'projects.html#solo', text: '개별 프로젝트 · 기업 AI 활용 분석' },
  team: { href: 'projects.html#team', text: '팀 발표 · 생성형 AI 이용 행태' },
  both: { href: 'projects.html', text: '두 프로젝트 사례' },
};

export function caseTag(kind) {
  const l = CASE_LABEL[kind] ?? CASE_LABEL.solo;
  return `<a class="tag tag-case" href="${l.href}" title="프로젝트 소개 보기">${l.text}</a>`;
}

/** 개별 프로젝트·팀 발표 사례를 담은 인용인가 (PRD §4.1 특수 블록). */
export function isCaseQuote(raw) {
  return /개별\s?프로젝트|두 프로젝트|팀(?:\s|%20)프로젝트|팀 발표/.test(raw);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
}

/**
 * 한국어용 굵게 규칙. CommonMark는 닫는 `**` 앞이 문장부호(`)`·`"`)이고 뒤가 글자(조사)면
 * 굵게로 보지 않는다 — `**위기(replication crisis)**의`가 별표째 노출된다(W03 등 약 70곳).
 * 공백으로 시작·끝나지 않는 `**…**`는 앞뒤 글자와 상관없이 굵게로 읽는다.
 */
export const cjkStrong = {
  name: 'cjkStrong',
  level: 'inline',
  start(src) { const i = src.indexOf('**'); return i < 0 ? undefined : i; },
  tokenizer(src) {
    const m = /^\*\*(?![\s*])([^*]+?)(?<!\s)\*\*/.exec(src);
    if (!m) return undefined;
    return { type: 'strong', raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) };
  },
};

export function toPlainText(html) {
  return html
    .replace(/<annotation[\s\S]*?<\/annotation>/g, '')
    .replace(/<span class="katex-html"[\s\S]*?<\/span><\/span><\/span>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 마크다운 한 덩어리를 HTML로. ctx:
 *   byFile   파일명 → 개념 (링크 해석)
 *   images   Set — 참조된 SVG 이름을 모은다(복사 대상)
 *   warn     (scope, msg) 경고
 *   idPrefix h3 id 접두사(`c3`)
 *   headings 배열 — h3를 모은다(사이드바 하위 목차)
 *   section  섹션 키 — script 섹션의 인용은 "말로 하는 문장" 스타일
 *   where    오류 메시지용 위치
 */
export function renderMarkdown(md, ctx) {
  const { md: safe, items } = extractMath(md);
  const renderer = {
    link(token) {
      const text = this.parser.parseInline(token.tokens);
      const r = rewriteLink(token.href, ctx.byFile);
      if (r.plain) {
        if (r.reason === 'missing' || r.reason === 'unknown') {
          ctx.warn?.('link', `${ctx.where}: 링크 대상이 없어 평문으로 남깁니다 — ${token.href}`);
        }
        return `<span class="link-plain">${text}</span>`;
      }
      const ext = r.external ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${escapeHtml(r.href)}"${ext}>${text}</a>`;
    },
    image(token) {
      const { alt, width } = splitAlt(token.text);
      const img = rewriteImage(token.href);
      if (!img) {
        ctx.warn?.('image', `${ctx.where}: img/ 밖의 이미지는 싣지 않습니다 — ${token.href}`);
        return '';
      }
      ctx.images?.add(img.name);
      const w = width ? ` style="max-width:${Math.min(width, 900)}px"` : '';
      return `<figure class="concept-diagram"><img src="${img.href}" alt="${escapeHtml(alt)}" loading="lazy"${w}>` +
        `<figcaption class="diagram-caption">${escapeHtml(alt)}</figcaption></figure>`;
    },
    paragraph(token) {
      // 그림만 있는 문단은 <p>로 감싸지 않는다(figure는 블록 요소).
      if (token.tokens?.length === 1 && token.tokens[0].type === 'image') {
        return this.parser.parseInline(token.tokens);
      }
      return Renderer.prototype.paragraph.call(this, token);
    },
    heading(token) {
      const text = this.parser.parseInline(token.tokens);
      if (token.depth === 3 && ctx.headings) {
        const id = `${ctx.idPrefix}-h${ctx.headings.length + 1}`;
        ctx.headings.push({ id, text: toPlainText(mathPlain(items, text)), section: ctx.section });
        return `<h3 id="${id}">${text}</h3>\n`;
      }
      // 섹션 안의 h4 이하는 한 단계 내려 쓴다(h4는 섹션 라벨이 쓴다).
      const depth = Math.min(6, Math.max(token.depth, 4) + (token.depth >= 4 ? 1 : 0));
      return `<h${depth}>${text}</h${depth}>\n`;
    },
    blockquote(token) {
      const body = this.parser.parse(token.tokens);
      if (isCaseQuote(token.raw)) {
        return `<blockquote class="case"><p class="case-label">${caseTag(caseKind(token.raw))}</p>${body}</blockquote>\n`;
      }
      if (ctx.section === 'script') {
        return `<blockquote class="quote-prof quote-bare say">${body}</blockquote>\n`;
      }
      return `<blockquote>${body}</blockquote>\n`;
    },
    table(token) {
      return `<div class="table-scroll">${Renderer.prototype.table.call(this, token)}</div>\n`;
    },
  };

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({ renderer, extensions: [cjkStrong] });
  const raw = marked.parse(safe);
  return { html: restoreMath(raw, items, ctx.where), plain: toPlainText(mathPlain(items, raw)) };
}

/** 개념 하나의 모든 섹션·한 줄 정의를 렌더해 concept에 붙인다. */
export function renderConcept(concept, ctx) {
  const idPrefix = conceptSlug(concept);
  concept.slug = idPrefix;
  concept.headings = [];
  const base = { ...ctx, idPrefix, headings: concept.headings, where: concept.file };

  if (concept.oneLiner) {
    const r = renderMarkdown(concept.oneLiner, { ...base, headings: null });
    concept.oneLinerHtml = r.html.replace(/^<p>|<\/p>\s*$/g, '');
    concept.oneLinerPlain = r.plain;
  }
  for (const s of concept.sections) {
    const r = renderMarkdown(s.md, { ...base, section: s.key });
    s.html = r.html;
    s.plain = r.plain;
  }
  concept.hasProjectCase = concept.sections.some((s) => s.html.includes('class="case"'));
}
