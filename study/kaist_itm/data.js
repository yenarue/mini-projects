/* KAIST ITM 대시보드 콘텐츠. 이 파일만 고치면 페이지가 갱신된다.
   일정 출처(2026-09-29): ITM69000=강의 사이트, 그 외=각 과목 폴더 AGENTS.md 커리큘럼 표.
   개념정리 상태: live(공개) | planned(준비 중) | private(비공개, label 표시) */
window.ITM = {
  profile: {
    name: '김예나',
    nameEn: 'Yena Kim (Yenarue)',
    handle: 'Generalist Software Engineer',
    cohort: 'KAIST 기술경영전문대학원 ITM 32기',
    headline: 'Generalist Software Engineer',
    // ✏️ 한 줄 소개 — 본인이 직접 수정 (현재는 v1 About의 한 줄 소개)
    tagline: '기술을 만드는 사람에서, 기술이 가치를 만드는 방식을 탐구하는 사람으로',
    // ✏️ 프로필 사진 — 파일을 study/kaist_itm/assets/ 에 넣고 'assets/profile.jpg' 처럼 지정. 비우면 이니셜 아바타
    photo: 'assets/profile_latest.jpg',
    // [초안] 최종 문장은 본인이 다듬는다 (Honor Code)
    summary: [
      '디지털 세상에서 제품을 만들던 S/W 엔지니어가, 현실 세상에서 창업과 스타트업 · 대기업을 오가며 다양한 현실의 문제들을 경험해왔습니다. 그 과정에서 생긴 "기술을 어떻게 사람들의 삶에 연결하고, 실제 비즈니스 가치로 만들 것인가"라는 질문을 KAIST ITM에서 체계적으로 탐구하고 있습니다.'
    ],
    facts: [
      { label: '현재', value: '삼성전자 DX부문 MX사업부 DigitalWallet팀 Wallet개발그룹 · Staff Software Engineer' },
      { label: '학위', value: 'KAIST 기술경영전문대학원 I&TM 석사과정 1년차 (2026.03~)' },
      { label: '학사 전공', value: '컴퓨터공학 학사' },
      { label: '관심', value: 'Human-Centered Technology · AI & Organizational Transformation · Learning & Talent Development' },
      { label: '연락', value: 'yenarue@gmail.com', url: 'mailto:yenarue@gmail.com' }
    ],
    // ✏️ 관심 연구 주제 — 아래 4개는 느낌을 보기 위한 [샘플]. 본인이 직접 고쳐 쓴다.
    // 형식: { title: '주제', desc: '한두 문장 설명' }
    // 배열을 비우면 About 페이지에 "준비 중" 안내가 나온다
    // ① 기술이 사람의 삶을 어떻게 더 좋게 만드는가 → 사람
    // ② 기술이 조직의 일하는 방식을 어떻게 바꾸는가 → 조직
    // ③ 사람과 조직이 어떻게 배우고 성장하는가 → 성장.
    interests: [
      { title: 'Digital Life & Human-Centered Technology', desc: '기술이 실제 사람들의 일상과 삶에 어떤 변화를 일으키고, 어떻게 실질적 가치를 만들어내는가' },
      { title: 'AI & Digital Transformation (AX/DX)', desc: '기업이 디지털·AI 기술을 단순히 도입하는 것을 넘어 실제 업무와 조직에 정착시키는 Process Innovation · AI Adoptin & Value Realization' },
      { title: 'Organizational Innovation & Change', desc: '새로운 기술과 변화가 조직에 어떤 변화를 일으키고, 어떻게 정착하는가. 기술뿐 아니라 조직문화와 일하는 방식의 변화를 함께 만드는 방법' },
      { title: 'Learning, Coaching & Talent Development', desc: '사람과 조직이 어떻게 더 잘 배우고 성장할 수 있는가. 기술과 데이터, 코칭을 활용해 개인의 성장을 조직의 역량으로 연결하고 지속적인 성장을 촉진 및 설계하는 방법' }
    ],
    // ✏️ 경력·학력 오버뷰 — 한 방향 흐름 카드. 제목·설명은 본인이 직접 수정
    journey: [
      { title: '컴퓨터공학 출신 기술쟁이', desc: '보안·임베디드·AI 동아리와 경진대회로 기술의 기본기를 다짐' },
      { title: '삼성페이 초기 멤버', desc: '선행개발팀에 합류해 MVP부터 출시·안정화까지 함께하며 기술이 사람의 삶을 바꾸는 것에 대한 가치를 깨달음' },
      { title: '창업(Co-Founder,CTO)', desc: 'C-Lab 스핀오프 포메이커스를 공동창업해 제품·조직·사업 운영을 한꺼번에 경험하며 기술을 비즈니스로 연결하는 것에 대한 가치를 깨달음' },
      { title: '삼성월렛 디지털 키 · 조직문화', desc: '디지털 키 개발, 그룹 Change Agent로 160명 조직문화를 리딩하며 대규모 조직에서 기술을 개발하고 적용하는 방향 경험' },
      { title: 'KAIST I&TM', desc: '기술을 조직에 적용하고 사업으로 만들어가는 방법을 체계적으로 공부하는 중' }
    ],
    timeline: [
      { period: '2026.03 –', kind: 'education', role: 'I&TM 석사과정 (32기)', org: 'KAIST 기술경영전문대학원',
        highlights: ['혁신생태계론, 아키텍처 혁신, AI 특허전략, AI 경영과 법 수강 중'] },
      { period: '2021.08 –', kind: 'career', role: 'Staff Software Engineer', org: '삼성전자 Wallet개발그룹',
        highlights: ['Samsung Wallet 디지털 키 클라이언트 개발 (차량 CCC · 도어락 Aliro 표준)',
                     '2025 그룹 Change Agent: 구미·수원 약 160명 대상 조직문화 활동 리딩 ("칭찬의 신"·"번개의 신" 기획)',
                     '2026 그룹 AX 프로젝트 진행중: LLM Wiki 기반의 팀/그룹/개인 지식 관리 및 업무 포털 서비스 - 기획 및 개발 리딩'] },
      { period: '2020.12 – 2021.07', kind: 'career', role: 'Consultant', org: 'Freelance',
        highlights: ['스타트업 비즈니스 전략·프로덕트 기획·MVP 개발 자문 (디지털 전환)'] },
      { period: '2018.07 – 2021.02', kind: 'career', role: 'Co-Founder & CTO', org: '포메이커스 (삼성전자 C-Lab 스핀오프)',
        highlights: ['비대면 게임 테스트 플랫폼 "포메스 & 포메이커스" 기획·개발·로드맵',
                     '모바일 앱 사용 데이터 기반으로 게이머 취향 분석, 정성 피드백 자연어 처리·데이터 분석, 개발팀 채용·온보딩·문화 구축'] },
      { period: '2017.07 – 2018.06', kind: 'career', role: 'Full Stack Software Engineer', org: '삼성전자 C-Lab Looky팀',
        highlights: ['모바일 앱 사용 데이터 기반 사용자 인터뷰 플랫폼 AppBee MVP', 'TDD·페어 프로그래밍 기반 스몰팀 개발 → 스핀오프 창업'] },
      { period: '2014.03 – 2018.06', kind: 'career', role: 'Software Engineer', org: '삼성전자 무선사업부',
        highlights: ['삼성페이 선행개발 Common/KR 파트 (v1.2~3.9): 결제 흐름·네트워크·공통 DB 모듈', '무선사업부 전 프로젝트 소프트웨어 형상관리'] },
      { period: '2012.01 – 2014.01', kind: 'education', role: 'Software Member (22-1기)', org: '삼성소프트웨어멤버십',
        highlights: ['프로젝트 5건, SIG 4개 참여(보안 SIG 리더)'] },
      { period: '2010.03 – 2014.02', kind: 'education', role: '컴퓨터공학 학사', org: '', highlights: [] }
    ],
    // ✏️ year가 빈 항목은 연도 확인 후 채운다 (형식 'YYYY' 또는 'YYYY.MM')
    credentials: {
      patents: [
        { title: '테스트 서비스 제공 방법', year: '2020' },
        { title: '결제를 수행하는 전자 장치 및 방법', year: '2016' }
      ],
      awards: [
        { title: '제19회 캠퍼스특허유니버시아드 특허전략수립 부문 장려상', year: '2026' },
        { title: '제1회 예술데이터가 바꾸는 세상 우수상', year: '2020' },
        { title: '한국지능로봇경진대회 특허청장상', year: '2013' },
        { title: '창의작품경진대회 대상', year: '2013' },
        { title: '제9회 국제해킹방어대회(HDCon) 은상', year: '2013' },
        { title: '삼성소프트웨어멤버십 소프트웨어 프로젝트 1위', year: '2012' }
      ],
      certifications: [
        { title: 'Software Certification – Associate Architect (Best Practice)', year: '' },
        { title: 'Software Certification – Best Reviewer', year: '' },
        { title: 'Agile Coach Squared (AC2) Level 1·2', year: '' },
        { title: '정보처리기사', year: '' },
        { title: '리눅스마스터 2급', year: '' },
        { title: '데이터분석 준전문가 (ADsP)', year: '' }
      ],
      publications: [
        // ✏️ 학회명 확인 (블로그 기록 "전자공학회 논문 출품 2013" 기준)
        { title: 'Kinect와 Unity3D를 이용한 체감형 3D 가상현실 재활치료 시스템', year: '2013', venue: '대한전자공학회' }
      ]
    },
    links: [
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/yena-kim-yenarue/' },
      { label: 'Blog', url: 'https://yenarue.github.io' },
      { label: 'GitHub', url: 'https://github.com/yenarue' }
    ]
  },

  terms: [
    {
      id: '2026-fall', label: '2026 가을학기 (2학기)', start: '2026-08-31', current: true,
      courses: [
        { code: 'ITM69000', name: '인공지능 경영과 법', professor: '김병필', schedule: '목 19:00–22:00 · Zoom', color: '--brand',
          notes: { status: 'planned' },
          links: [{ label: '강의 사이트', url: 'https://byoungpil-kim.github.io/ai-law-lectures/itm690-2026-fall/' }] },
        { code: 'ITM60034', name: '혁신생태계론', professor: '임홍탁', schedule: '토 13:00–16:00', color: '--prof',
          notes: { status: 'live', url: 'notes/innovation_ecosystem/',
            extraLinks: [{ label: '🗺️ 개념 지도', url: 'notes/innovation_ecosystem/map.html' }, { label: '🏷️ 퀴즈', url: 'notes/innovation_ecosystem/quiz.html' }] }, links: [] },
        { code: 'ITM60062', name: '아키텍쳐 혁신과 모노즈쿠리', professor: '박정규', schedule: '토 16:00–19:00', color: '--slide',
          notes: { status: 'planned' }, links: [{ label: '미니세미나 · Mermaid', url: 'projects/mermaid-dsm-presentation/' }] },
        { code: 'ITM50023', name: '인공지능 특허전략', professor: '윤태성', schedule: '토', color: '--note',
          notes: { status: 'planned' }, links: [] }
      ]
    },
    {
      id: '2026-summer', label: '2026 여름학기', start: '2026-06-22', current: false,
      courses: [
        { code: 'CC.50011', name: '확률및통계학', professor: '', schedule: '', color: '--term',
          notes: { status: 'live', url: 'notes/probability_statistics/',
            extraLinks: [{ label: '🧭 검정 방법 선택', url: 'notes/probability_statistics/guide.html' }, { label: '🎲 시뮬레이터', url: 'notes/probability_statistics/lab.html' }] }, links: [] }
      ]
    },
    {
      id: '2026-spring', label: '2026 봄학기 (1학기)', start: '2026-03-02', current: false,
      courses: [
        { code: 'ITM50001', name: '이노베이션 경영', professor: '김의석', schedule: '', color: '--brand',
          notes: { status: 'live', url: 'notes/innovation_management_review/' }, links: [] },
        { code: 'ITM50002', name: '기업가정신', professor: '노수홍', schedule: '', color: '--prof',
          notes: { status: 'planned' }, links: [] },
        { code: 'ITM89912', name: '생성형 인공지능 활용 기술경영 연구', professor: '김하나', schedule: '', color: '--slide',
          notes: { status: 'private', label: '해외 저널 리뷰 중', url: 'projects/genai-paper/', urlLabel: '공개 개요 보기' }, links: [] }
      ]
    }
  ],

  events: [
    // ITM69000 인공지능 경영과 법 (목)
    { date: '2026-09-03', course: 'ITM69000', type: 'class', title: '강의소개 · 인공지능 기본 개념, 딥러닝' },
    { date: '2026-09-10', course: 'ITM69000', type: 'class', title: 'LLM과 기반모델' },
    { date: '2026-09-17', course: 'ITM69000', type: 'class', title: '실습 (1) GitHub · 웹 스크래핑' },
    { date: '2026-09-24', course: 'ITM69000', type: 'holiday', title: '추석 휴강' },
    { date: '2026-10-01', course: 'ITM69000', type: 'presentation', title: '수강생 발표 (1) 자기소개 페이지 · 스크래핑 분석' },
    { date: '2026-10-08', course: 'ITM69000', type: 'class', title: '법적 쟁점 (1) 개인정보 보호와 보안' },
    { date: '2026-10-15', course: 'ITM69000', type: 'class', title: '실습 (2) 웹 서비스 배포' },
    { date: '2026-10-22', course: 'ITM69000', type: 'holiday', title: '중간고사 기간 휴강' },
    { date: '2026-10-29', course: 'ITM69000', type: 'presentation', title: '수강생 발표 (2) 업무 적용 사례 · 배포 결과' },
    { date: '2026-11-05', course: 'ITM69000', type: 'class', title: '법적 쟁점 (2) AI 규제 (EU AI Act, 인공지능 기본법)' },
    { date: '2026-11-12', course: 'ITM69000', type: 'class', title: '실습 (3) 멀티에이전트 시스템' },
    { date: '2026-11-19', course: 'ITM69000', type: 'class', title: '법적 쟁점 (3) AI와 지식재산권' },
    { date: '2026-11-26', course: 'ITM69000', type: 'holiday', title: '휴강 (입학전형 면접)' },
    { date: '2026-12-03', course: 'ITM69000', type: 'class', title: '수강생 기말 발표 (1) AI 서비스 MVP + 법적 쟁점 (6명)', note: '내 발표 아님 · 순서는 랜덤 추첨 예정' },
    { date: '2026-12-10', course: 'ITM69000', type: 'presentation', title: '기말 발표 (2) AI 서비스 MVP + 법적 쟁점 (6명) · 내 발표', note: '순서는 랜덤 추첨 예정 · 공용 시트에 선정 주제 · 발표 링크(URL) 기입' },
    { date: '2026-12-17', course: 'ITM69000', type: 'holiday', title: '기말고사 기간 (보강 예비일)' },

    // ITM60034 혁신생태계론 (토 13:00)
    { date: '2026-09-05', course: 'ITM60034', type: 'class', title: 'Introduction: Innovation Ecosystem' },
    { date: '2026-09-12', course: 'ITM60034', type: 'class', title: '혁신의 미시적 기초' },
    { date: '2026-09-19', course: 'ITM60034', type: 'exam', title: 'Quiz 1 · 혁신에의 거시적 접근 I', note: '연기 → 10/10 수업 중 실시' },
    { date: '2026-09-26', course: 'ITM60034', type: 'holiday', title: '추석 휴강' },
    { date: '2026-10-03', course: 'ITM60034', type: 'class', title: '혁신에의 거시적 접근 II (Zoom)' },
    { date: '2026-10-10', course: 'ITM60034', type: 'class', title: '부문혁신시스템 (SIS)', note: '실제 진도: 국가혁신시스템 (NIS) · Quiz 1 실시' },
    { date: '2026-10-17', course: 'ITM60034', type: 'exam', title: 'Quiz 2 · 기술혁신시스템 (TIS) + GIS', note: '실제 진도: SIS, 과학기술혁신정책 · Quiz 2 미실시(공지 없음)' },
    { date: '2026-10-24', course: 'ITM60034', type: 'class', title: 'SSIP + 비즈니스 시스템 (Zoom)', note: '실제 진도: 기술혁신시스템 (TIS)' },
    { date: '2026-10-31', course: 'ITM60034', type: 'exam', title: 'Quiz 3 · 사회기술시스템 (StS)', note: '실제 진도: 글로벌혁신시스템 (GIS)' },
    { date: '2026-11-01', course: 'ITM60034', type: 'assignment', title: 'Term Paper Proposal 제출 (1–2p)', note: '23:59 마감 · KLMS 과제 제출' },
    { date: '2026-11-07', course: 'ITM60034', type: 'class', title: '시스템 전환론 I: 전환적 사회혁신', note: '실제 진도: 비즈니스 시스템 (BS) + SSIP' },
    { date: '2026-11-14', course: 'ITM60034', type: 'exam', title: 'Quiz 4 · 시스템 전환론 II: BMI', note: '실제 진도: 사회기술시스템 (StS, Geels MLP) + 중간정리 · 퀴즈 실시(두 번째)' },
    { date: '2026-11-21', course: 'ITM60034', type: 'class', title: '시스템 전환론 III: 일상생활방식 접근', note: '실제 진도: 비즈니스 모델 혁신 (BMI)' },
    { date: '2026-11-28', course: 'ITM60034', type: 'class', title: '시스템 전환론 IV: 임무지향형 혁신정책', note: '실제 진도: 사회적 실천 (SPT)으로서의 소비 · Quiz 5 미실시 · BM과 사회적 실천 덱 미진행(→12/5)' },
    { date: '2026-12-05', course: 'ITM60034', type: 'class', title: '시스템 전환과 국가의 역할: 개발국가', note: '실제 진도: BM과 사회적 실천(W13 이월) + 지식집약적 서비스 KIBS→KISS→KICS · 퀴즈 없음' },
    { date: '2026-12-12', course: 'ITM60034', type: 'exam', title: 'Quiz 6 · 시스템 전환과 시민의 역할' },
    { date: '2026-12-19', course: 'ITM60034', type: 'assignment', title: 'Final: Term Paper 제출', note: '강의·발표 없음 · 제출만 (W13 재확인)' },

    // ITM60062 아키텍쳐 혁신과 모노즈쿠리 (토 16:00)
    { date: '2026-09-05', course: 'ITM60062', type: 'class', title: '아키텍처 혁신론 소개 · Henderson & Clark' },
    { date: '2026-09-12', course: 'ITM60062', type: 'class', title: '모듈형 vs 통합형 아키텍처 · Ulrich' },
    { date: '2026-09-18', course: 'ITM60062', type: 'assignment', title: '과제1 Henderson 논문 요약' },
    { date: '2026-09-19', course: 'ITM60062', type: 'class', title: 'DSM (Design Structure Matrix) 실습' },
    { date: '2026-09-26', course: 'ITM60062', type: 'assignment', title: 'Process DSM 과제' },
    { date: '2026-09-26', course: 'ITM60062', type: 'holiday', title: '추석 휴강' },
    { date: '2026-10-03', course: 'ITM60062', type: 'holiday', title: '개천절 휴강' },
    { date: '2026-10-09', course: 'ITM60062', type: 'assignment', title: '과제2 Ulrich(1995) 요약' },
    { date: '2026-10-10', course: 'ITM60062', type: 'class', title: '중국 유사 오픈 아키텍처 · 공정 아키텍처', note: '온라인/현장 병행' },
    { date: '2026-10-11', course: 'ITM60062', type: 'assignment', title: 'Process DSM HW 과제', note: '23:59 · A~J 매트릭스 시퀀싱' },
    { date: '2026-10-16', course: 'ITM60062', type: 'assignment', title: "'당신의 엔지니어는 정말 소통해야 할 사람과 소통하고 있는가?' 에세이", note: '자정까지 · 6주차 과제' },
    { date: '2026-10-17', course: 'ITM60062', type: 'class', title: '아키텍처 포지셔닝 전략 · SDV · 서비스 산업의 아키텍처' },
    { date: '2026-10-24', course: 'ITM60062', type: 'class', title: 'GPU 특강 (문성재님)', note: 'Zoom 진행' },
    { date: '2026-10-31', course: 'ITM60062', type: 'class', title: '전략론 (포지셔닝 vs 캐퍼빌리티) · 공리적 설계+DSM 논문' },
    { date: '2026-11-06', course: 'ITM60062', type: 'assignment', title: '5 Force 분석', note: '23:59 · 자기 산업 또는 텀페이퍼 산업 · KLMS는 11/13' },
    { date: '2026-11-07', course: 'ITM60062', type: 'class', title: '전략론 리뷰 (SCP · 핵심역량) · 아키텍처 포트폴리오 DMM · 디지털 카메라의 아키텍처', note: '엑셀 실습: 아키텍처 포트폴리오' },
    { date: '2026-11-08', course: 'ITM60062', type: 'assignment', title: '텀페이퍼 주제 사전 검토 (NotebookLM 영상)', note: '23:59 · 관심 주제 자료로 NotebookLM 영상 → 내 유튜브 → 공용 시트에 링크 · 교수 확인' },
    { date: '2026-11-14', course: 'ITM60062', type: 'class', title: 'Design Rules (Baldwin) · 모듈러 오퍼레이터' },
    { date: '2026-11-21', course: 'ITM60062', type: 'class', title: '기능 · 온톨로지 · 팔란티어(케이스)' },
    { date: '2026-11-22', course: 'ITM60062', type: 'class', title: '온톨로지 특강1 (스페셜)', note: '일요일 · 온라인 16:00–18:00 · 이창현 박사' },
    { date: '2026-11-28', course: 'ITM60062', type: 'class', title: '특강 (디토닉 권진만 부사장) · 수강생 Term Project 발표 (4명)', note: '특강 16:00–17:00 온라인 · 발표는 내 차례 아님' },
    { date: '2026-11-29', course: 'ITM60062', type: 'class', title: '온톨로지 특강2 (스페셜)', note: '일요일 · 온라인 16:00–18:00 · 이창현 박사' },
    { date: '2026-12-05', course: 'ITM60062', type: 'holiday', title: '휴강 (기술경영인의 밤)', note: '17:00~ · 문지캠퍼스 스펙스홀' },
    { date: '2026-12-12', course: 'ITM60062', type: 'presentation', title: 'Term Project 발표 (4명) · 내 발표 · 쫑파티' },
    { date: '2026-12-19', course: 'ITM60062', type: 'holiday', title: '기말고사 기간 휴강' },
    { date: '2026-12-19', course: 'ITM60062', type: 'assignment', title: 'Term Project 발표 영상 등록', note: '13:00 (23:59 아님) · 전원 · 각자 녹화해 유튜브에 등록' },
    { date: '2026-12-20', course: 'ITM60062', type: 'assignment', title: '동료평가 이메일', note: '13:00 (23:59 아님) · 각자 채점해 교수에게 이메일' },

    // ITM50023 인공지능 특허전략 (토) — 발명 내용은 적지 않는다
    { date: '2026-09-05', course: 'ITM50023', type: 'class', title: '주제 선정 · 아이디어 발상' },
    { date: '2026-09-12', course: 'ITM50023', type: 'class', title: 'Flow Chart 작성 (data, BM)' },
    { date: '2026-09-19', course: 'ITM50023', type: 'class', title: '학습용 dataset 작성' },
    { date: '2026-09-26', course: 'ITM50023', type: 'holiday', title: '추석 · KIPRIS 검색 자습' },
    { date: '2026-10-03', course: 'ITM50023', type: 'holiday', title: '개천절 휴강' },
    { date: '2026-10-10', course: 'ITM50023', type: 'class', title: '내용 작성' },
    { date: '2026-10-17', course: 'ITM50023', type: 'presentation', title: '변리사 강연 + 아이디어 평가 ①' },
    { date: '2026-10-24', course: 'ITM50023', type: 'assignment', title: '중간리포트 KLMS 제출' },
    { date: '2026-10-31', course: 'ITM50023', type: 'class', title: '내용 작성' },
    { date: '2026-11-07', course: 'ITM50023', type: 'presentation', title: '특허심사 강연 + 아이디어 평가 ②' },
    { date: '2026-11-14', course: 'ITM50023', type: 'class', title: '내용 작성' },
    { date: '2026-11-21', course: 'ITM50023', type: 'class', title: '발명신고서 · 추가설명서 작성' },
    { date: '2026-11-28', course: 'ITM50023', type: 'presentation', title: '특허재판 강연 + 아이디어 평가 ③' },
    { date: '2026-12-05', course: 'ITM50023', type: 'assignment', title: '발명신고 (발명자 전원 서명)' },
    { date: '2026-12-12', course: 'ITM50023', type: 'assignment', title: '최종 자료 제출' }
  ],

  // 프로젝트 종류 — 프로젝트가 늘면 여기서 추가·수정한다
  // 이 순서가 About 페이지의 분류 순서다. 아래 projects 배열도 같은 분류 순서로 적는다
  projectCategories: [
    { id: 'research', label: '연구', desc: '논문·특허처럼 새로운 지식을 만드는 작업' },
    { id: 'analysis', label: '분석', desc: '데이터를 모으고 패턴을 찾는 작업' },
    // 분류명은 임시 — 비슷한 프로젝트가 늘면 다시 정한다
    { id: 'service', label: '서비스', desc: '실제로 배포해 동작하는 AI 서비스와 스킬' },
    { id: 'study', label: '학습', desc: '수업 내용을 정리하고 복습하는 도구' },
    { id: 'presentation', label: '발표', desc: '수업 발표와 미니세미나 자료' }
  ],

  // 대시보드는 이 배열 순서대로 카드를 보여준다
  projects: [
    // 심사 중 논문 — 상세 페이지는 공개 가능한 범위의 개요만 담는다
    { title: 'AI를 많이 쓰면 성과가 날까?', desc: '기업의 AI 활용이 성과로 이어지는 조직적 조건에 대한 연구 · 해외 저널 Information & Management 투고', category: 'research', courses: ['ITM89912'], url: 'projects/genai-paper/', status: 'live', linkLabel: '공개 개요 보기', badge: 'Under Review' },
    { title: 'AI와 인간의 의도 차이 식별 및 처리 방법', desc: '특허 아이디에이션 및 구체화 진행중 · 로봇 심리학/행동학 관련으로 Zoom In 피보팅 진행중', category: 'research', courses: ['ITM50023'], status: 'private', label: '출원 전 비공개' },
    { title: '대한민국 생성형 AI 연구 지도', desc: 'NTIS 국가 R&D 721개 프로젝트를 지역·기관·주제로 탐색 (W03 과제2)', category: 'analysis', courses: ['ITM69000'], url: 'projects/korea-genai-research-atlas/', status: 'live' },
    // 과목 외 활동 — 제목은 분석 주제, 대회명은 설명·활동 태그로
    { title: 'AI 모델 증류 방지 특허 분석 및 전략 수립', desc: '2026 캠퍼스 특허 유니버시아드 특허전략수립 부문 장려상 수상 · 특허 5,575건으로 찾은 기술 공백과 IP 전략 · 주제 출제 기관: 한국특허정보원', category: 'analysis', courses: [], activity: '캠퍼스 특허 유니버시아드 2026', url: 'projects/cpu-2026-ai-distillation/', status: 'live', badge: '🏆 장려상' },
    { title: 'Digital Key Spec Intelligence', desc: '디지털키 스펙에서 요구사항을 찾고 원문 근거·버전 차이를 보여주는 RAG 웹앱 + Codex 스킬 2종 · 데모용 가상 데이터 사용 (W07 과제)', category: 'service', courses: ['ITM69000'], url: 'https://digital-key-spec-intelligence.vercel.app/', status: 'live', linkLabel: '웹앱 열기',
      extraLinks: [{ label: '🧩 스킬', url: 'https://github.com/yenarue/digital-key-spec-intelligence/tree/main/.agents/skills' }, { label: 'GitHub', url: 'https://github.com/yenarue/digital-key-spec-intelligence' }] },
    { title: 'KAIST ITM 학업 대시보드', desc: '과목·일정·개념정리·프로젝트를 링크 하나로 (W03 과제1)', category: 'study', courses: ['ITM69000'], url: 'index.html', status: 'live' },
    { title: '혁신생태계론 개념정리 사이트', desc: '주차별 개념 정리와 검색, 주차를 넘나드는 개념 지도, 누적 범위 퀴즈 셀프테스트', category: 'study', courses: ['ITM60034'], url: 'notes/innovation_ecosystem/', status: 'live',
      extraLinks: [{ label: '🗺️ 개념 지도', url: 'notes/innovation_ecosystem/map.html' }, { label: '🏷️ 퀴즈', url: 'notes/innovation_ecosystem/quiz.html' }] },
    { title: '확률및통계학 개념정리 사이트', desc: '주차별 개념 31개, 검정 방법 선택 도우미, 중심극한정리·신뢰구간·검정력·베이즈 시뮬레이터, 개념 지도', category: 'study', courses: ['CC.50011'], url: 'notes/probability_statistics/', status: 'live',
      extraLinks: [{ label: '🧭 검정 방법 선택', url: 'notes/probability_statistics/guide.html' }, { label: '🎲 시뮬레이터', url: 'notes/probability_statistics/lab.html' }] },
    { title: '이노베이션 경영 개념 정리', desc: '기말시험 대비 핵심 개념 요약', category: 'study', courses: ['ITM50001'], url: 'notes/innovation_management_review/', status: 'live' },
    { title: '그림을 그리지 않고, 그림을 만드는 방법', desc: 'Mermaid와 생성형 AI를 활용한 다이어그램 시각화 · 모노즈쿠리 W08 미니세미나', category: 'presentation', courses: ['ITM60062'], url: 'projects/mermaid-dsm-presentation/', status: 'live', linkLabel: '발표 보기' }
  ],

  // 'KAIST ITM에서 이렇게 공부합니다' 섹션 설명
  workflowIntro: '수업마다 AI와 토론하며 개념을 정리하고, 그 결과를 이렇게 웹으로 쌓아 둡니다.',

  workflow: [
    { step: '강의자료', desc: '주차별 PDF와 수업 녹취를 과목 폴더에 모은다' },
    { step: 'AI와 토론', desc: '수업 중·후 AI와 개념을 검증하고 반론을 붙여 본다' },
    { step: '개념정리', desc: '주차별 마크다운으로 개념·논점·사례를 정리한다' },
    { step: '웹으로 배포', desc: '정리본을 정적 사이트로 빌드해 GitHub Pages에 올린다', evidence: { label: '혁신생태계론 정리', url: 'notes/innovation_ecosystem/' } },
    { step: '복습', desc: '퀴즈·개념 지도로 다시 꺼내 본다', evidence: { label: '퀴즈', url: 'notes/innovation_ecosystem/quiz.html' } }
  ]
};
