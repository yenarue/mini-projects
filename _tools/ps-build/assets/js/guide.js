(function () {
  'use strict';

  var raw = document.getElementById('guide-data');
  if (!raw) return;
  var DATA = JSON.parse(raw.textContent);
  var stage = document.getElementById('wz-stage');
  var pathNav = document.getElementById('wz-path');

  // 상태: 고른 답의 배열 [{node, key}]. URL 해시에 "purpose=explain&y=cont"로 남긴다.
  var picks = [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
    });
  }

  function optionOf(nodeId, key) {
    var n = DATA.nodes[nodeId];
    if (!n) return null;
    for (var i = 0; i < n.options.length; i++) if (n.options[i].key === key) return n.options[i];
    return null;
  }

  // 해시에서 상태 복원 — 트리를 따라가며 유효한 답만 받아들인다.
  function fromHash() {
    picks = [];
    var h = location.hash.replace(/^#/, '');
    if (!h || h === 'doc' || h.indexOf('=') < 0) return;
    var parts = h.split('&');
    var node = DATA.start;
    for (var i = 0; i < parts.length && node; i++) {
      var kv = parts[i].split('=');
      if (kv[0] !== node) break;
      var opt = optionOf(node, decodeURIComponent(kv[1] || ''));
      if (!opt) break;
      picks.push({ node: node, key: opt.key });
      node = opt.next || null;
    }
  }

  function toHash() {
    var h = picks.map(function (p) { return p.node + '=' + encodeURIComponent(p.key); }).join('&');
    // 문서 앵커(#doc, #doc-h3 …)로 들어온 경우는 건드리지 않는다.
    if (!h && location.hash.indexOf('=') < 0) return;
    if (history.replaceState) history.replaceState(null, '', h ? '#' + h : location.pathname);
  }

  function current() {
    var node = DATA.start;
    for (var i = 0; i < picks.length; i++) {
      var opt = optionOf(picks[i].node, picks[i].key);
      if (opt.result) return { result: opt.result };
      node = opt.next;
    }
    return { node: node };
  }

  function purpose() {
    return picks.length ? picks[0].key : null;
  }

  function renderPath() {
    if (!picks.length) { pathNav.innerHTML = ''; return; }
    var html = picks.map(function (p, i) {
      var opt = optionOf(p.node, p.key);
      return '<button type="button" class="wz-crumb" data-back="' + i + '" title="이 질문으로 돌아가기">' + esc(opt.label) + '</button>';
    }).join('<span class="wz-sep" aria-hidden="true">›</span>');
    pathNav.innerHTML = html + '<button type="button" class="wz-reset" data-back="0">다시 시작</button>';
  }

  function refLinks(refs) {
    return refs.map(function (r) { return '<a href="' + esc(r.href) + '">' + esc(r.title) + '</a>'; }).join(' · ');
  }

  function renderNode(id) {
    var n = DATA.nodes[id];
    var step = picks.length + 1;
    stage.innerHTML =
      '<p class="wz-step">질문 ' + step + '</p>' +
      '<h2 class="wz-q" tabindex="-1">' + esc(n.q) + '</h2>' +
      (n.note ? '<p class="wz-note">' + esc(n.note) + '</p>' : '') +
      '<div class="wz-options">' + n.options.map(function (o) {
        return '<button type="button" class="wz-opt" data-node="' + esc(id) + '" data-key="' + esc(o.key) + '">' +
          '<span class="wz-opt-label">' + esc(o.label) + '</span>' +
          (o.hint ? '<span class="wz-opt-hint">' + esc(o.hint) + '</span>' : '') + '</button>';
      }).join('') + '</div>' +
      (picks.length ? '<p class="wz-keys">Backspace — 이전 질문</p>' : '');
  }

  function renderResult(id) {
    var r = DATA.results[id];
    var p = purpose();
    var rep = r.report ? { text: r.report, refs: [] } : (DATA.report[p] || null);
    var rows = '';
    if (r.check && r.check.length) {
      rows += '<dt>확인할 것</dt><dd><ul>' + r.check.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></dd>';
    }
    if (rep && rep.text) {
      rows += '<dt>보고할 숫자</dt><dd>' + esc(rep.text) + (rep.refs && rep.refs.length ? '<span class="wz-refs"> — ' + refLinks(rep.refs) + '</span>' : '') + '</dd>';
    }
    if (r.refs && r.refs.length) rows += '<dt>읽을 개념</dt><dd>' + refLinks(r.refs) + '</dd>';
    stage.innerHTML =
      '<div class="wz-result' + (r.out ? ' is-out' : '') + '">' +
      '<p class="wz-step">' + (r.out ? '이 과목 범위 밖' : '추천 기법') + '</p>' +
      '<h2 class="wz-method" tabindex="-1">' + esc(r.method) + '</h2>' +
      '<p class="wz-why">' + esc(r.why) + '</p>' +
      '<dl class="wz-dl">' + rows + '</dl>' +
      (r.warn ? '<p class="wz-warn"><span class="tag">주의</span> ' + esc(r.warn) + '</p>' : '') +
      (p === 'predict' && /t-test|ANOVA|카이제곱/.test(r.method)
        ? '<p class="wz-warn"><span class="tag">예측 목적</span> 집단 비교 검정은 "차이가 있는가"에 답한다. 새 데이터를 맞히는 것이 목적이면 회귀·분류 모형을 검증 데이터로 평가한다.</p>'
        : '') +
      '<p class="wz-doc-link"><a href="#doc">가이드 전문에서 표로 다시 보기 ↓</a></p>' +
      '</div>';
  }

  function render(focus) {
    renderPath();
    var cur = current();
    if (cur.result) renderResult(cur.result);
    else renderNode(cur.node);
    toHash();
    if (focus) {
      var h = stage.querySelector('h2');
      if (h) h.focus({ preventScroll: true });
    }
  }

  stage.addEventListener('click', function (e) {
    var b = e.target.closest('.wz-opt');
    if (!b) return;
    picks.push({ node: b.getAttribute('data-node'), key: b.getAttribute('data-key') });
    render(true);
  });
  pathNav.addEventListener('click', function (e) {
    var b = e.target.closest('[data-back]');
    if (!b) return;
    picks = picks.slice(0, Number(b.getAttribute('data-back')));
    render(true);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Backspace' || !picks.length) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    e.preventDefault();
    picks.pop();
    render(true);
  });
  window.addEventListener('hashchange', function () {
    if (location.hash.indexOf('=') < 0 && location.hash !== '') return;
    fromHash();
    render(false);
  });

  fromHash();
  render(false);
})();
