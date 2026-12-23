# ps-build — 확률및통계학 개념정리 사이트 빌드

Google Drive의 `CC.50011_확률및통계학/개념정리/*.md`를 읽어
`study/kaist_itm/notes/probability_statistics/`에 정적 사이트를 만든다.
ie-build(혁신생태계론)를 복제해 이 과목에 맞게 고친 도구다 — 두 도구는 서로 의존하지 않는다.

설계 문서: Google Drive `CC.50011_확률및통계학/web/` 의 PRD.md · DESIGN.md · PLAN.md

## 한 줄 요약

```bash
cd ~/Developers/mini-projects/_tools/ps-build
npm install        # 처음 한 번
node build.mjs --check
```

마지막 줄의 `요약:`과 `깨진 링크 없음`, `공개 검사 통과`를 확인하고 커밋·푸시한다.

```bash
cd ~/Developers/mini-projects
git add _tools/ps-build study/kaist_itm/notes/probability_statistics && git commit -m "content: 확률및통계학 개념정리 갱신"
```

## 만드는 페이지

| 페이지 | 원본 |
|---|---|
| `index.html` 학기 지도 | INDEX.md 표 + `weeks.json`(주차 제목·과목 흐름 4단) |
| `W01.html`~`W06.html` 주차별 개념 | `W0x_N_*.md` 30개 |
| `guide.html` 검정 방법 선택 | `guide-tree.yml`(도우미) + `GUIDE_*.md`(전문) |
| `lab.html` 시뮬레이터 4개 | `templates/lab.mjs` + `assets/js/lab.js`·`lab-math.mjs`, 연결 개념은 `sims.json` |
| `map.html` 개념 지도 | 각 문서 frontmatter `related` (+ `aliases.json`) |
| `search-index.json` | 개념 31 + 시뮬레이터 4 |

## 데이터 파일

- **`weeks.json`** — 주차별 짧은 이름·제목·과목 흐름 단계. 세션·개념 목록은 INDEX.md 표에서 읽으므로 여기 적지 않는다.
- **`aliases.json`** — frontmatter `related`의 이름이 개념 제목과 다를 때(`중심극한정리` → `W02/7`). `null`이면 위키에 없는 개념이라 평문으로 남긴다. 빌드 경고 `[related] … aliases.json에 추가하세요`가 뜨면 여기에 추가한다.
- **`guide-tree.yml`** — 도우미의 질문 트리. 내용은 GUIDE 문서의 표에서만 가져온다. 결과의 `refs`(`W03/5`)가 없는 개념이면 빌드 경고, 테스트가 "모든 경로가 결과에 닿는가"를 검사한다.
- **`sims.json`** — 시뮬레이터 ↔ 개념. 개념 페이지의 "시뮬레이터로 확인" 링크가 여기서 나온다.

## 원본 md 규칙 (빌드가 기대하는 것)

- 파일명 `Wxx_N_이름.md`(N이 앵커 `#cN`이 된다), 주차 횡단은 `GUIDE_이름.md`.
- 섹션 `## 1. 정의` … `## 5. 핵심 요약`, `## 관련 개념`. 정의 첫 문장(굵게 시작하거나 첫 문장)이 "한 줄 정의" 면이 된다.
- `> **개별 프로젝트 …**`처럼 프로젝트·팀 발표를 언급하는 인용은 "프로젝트 사례" 표지로 렌더된다.
- 수식 `$$…$$`, `$…$`는 빌드 때 KaTeX로 렌더한다. **수식 오류는 빌드 실패**다(깨진 수식이 게시되지 않게).
- `> 출처:` 줄의 강의 PDF 파일명은 `W02-1 「제목」`으로 줄여 보여준다. 출처 줄이 없으면 frontmatter `source`를 쓴다.
- 새 개념을 추가하면 INDEX.md 표에 행을 넣는다. 표에 없는 개념은 주차 페이지에 실리지 않고 경고가 뜬다.

## 공개 범위 (PRD §3)

`lib/publiccheck.mjs`가 출력물에서 아래를 찾으면 **빌드를 실패**시킨다.

- 프로젝트·팀 발표·과제·강의자료 원문 경로(`../개별프로젝트/…` 등) — 링크는 평문으로 바뀌어야 한다
- 상대경로 `.pdf`·`.ipynb`·`.docx` 등 파일 링크
- 이름·학번, 렌더 안 된 `$$`

사례 인용 문장과 수치는 공개 대상이다(사용자 결정). 사이트는 `noindex` + `robots.txt`로 색인만 막고, URL을 아는 사람은 볼 수 있다.

## 테스트

```bash
node --test      # 디렉터리 인자 없이 (Node 24에서 `node --test test/`는 크래시)
```

`lab-math.test.mjs`는 시뮬레이터 수치를 개념 문서와 맞춘다 — d=0.5·n=64 → 검정력 80%, d=0.2 → 집단당 394명, 유병률 1%·민감도 99%·특이도 95% → PPV 16.7%.

## 알려진 사항

- 경고 `[parse] W05_3_분류_성능지표.md: 한 줄 정의…`는 정상이다(정의 섹션이 표로 시작한다).
- `file://`로 직접 열면 검색만 꺼진다(fetch 제한). 확인하려면 `python3 -m http.server`로 띄운다.
- KaTeX CSS는 jsdelivr `katex@0.16.11`을 쓴다. `package.json`의 katex도 같은 버전으로 고정했다 — 올릴 때 둘을 같이 올린다.
