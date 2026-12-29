/**
 * 사이트 문구와 수치의 단일 출처.
 * 기준: 김천호_경력기준원본_20261009.md (2026-12-28 갱신). 근거 없는 수치 추가 금지.
 */

export const profile = {
  name: '김천호',
  intro: ['33개 고객사 LMS를 개발·운영하는', '8년차 백엔드·풀스택 개발자'],
  github: 'https://github.com/macklinkim',
  email: 'kopsert@naver.com',
} as const

export const fleet = { webServers: 55, customers: 33 } as const

export const deploy = {
  title: '버튼 한 번 배포',
  period: '2026.11 – 2026.12',
  intro:
    '고객사마다 따로 설치된 서버에 사람이 파일을 보내던 일을, 버튼 하나로 끝나는 배포 체계로 바꿨습니다.',
  /** 커밋마다 컴파일을 검사하는 파일 수 */
  files: 2000,
  /** 배포 agent를 설치한 고객사 수(2026-12-29 사용자 확인: 33곳 모두 WAS 재시작 없이 같은 방식으로 완료). 동시에 배포한 수가 아니다. */
  installed: 33,
  customers: 33,
  /** 고객사 서버에서 잰 반영 시간(초) */
  seconds: 9,
  check: {
    name: '컴파일 검사',
    body: '커밋할 때마다 파일 2,000개를 자동으로 컴파일합니다. 통과한 변경만 개발 서버에 올라갑니다.',
  },
  install: {
    name: 'agent 설치',
    body: '고객사 서버에서 배포를 받는 agent를 직접 개발했습니다. WAS를 재시작하지 않는 방식으로 33곳 전체와 데모·개발·운영 테스트 서버에 설치했습니다.',
  },
  release: {
    name: '고객사 반영',
    body: '컴파일 확인부터 서명, 반영 확인까지 버튼 하나로 이어집니다. 고객사 서버에 반영되는 시간은 9초입니다.',
  },
} as const

export const numbers = [
  { label: '경력', value: 8, unit: '년', note: '회사 7곳' },
  { label: '고객사', value: fleet.customers, unit: '곳', note: 'LMS 개발·운영' },
  { label: '웹 서버', value: fleet.webServers, unit: '대', note: '고객사별 설치' },
  { label: '암호화한 데이터', value: 202, unit: '만 건', note: '약 6분에 전환' },
  { label: '배포 반영', value: deploy.seconds, unit: '초', note: '고객사 서버 기준' },
] as const

export const encrypt = {
  title: '개인정보 암호화',
  period: '2026.11 – 2026.12',
  intro: '개인정보 37개 항목을 AES-GCM으로 암호화했습니다. 고객사 33곳에 쌓여 있던 202만 건은 약 6분에 전환했습니다.',
  rows: 202,
  customers: 33,
  keys: {
    name: '고객사별 KMS 키',
    // 51분은 32곳을 적용한 시간이다. 33곳 전체와 테스트 서버 적용은 2026-12-29 사용자 확인.
    body: '고객사마다 다른 AWS KMS 키로 데이터 키를 보호합니다. 대부분을 51분 만에 WAS 재시작 없이 적용했고, 지금은 33곳 전체와 데모·개발·운영 테스트 서버까지 마쳤습니다.',
  },
  password: {
    name: '비밀번호 Argon2id',
    body: '비밀번호를 다시 설정하게 하지 않고 저장 방식을 바꿨습니다. 가장 큰 고객사는 12만 7천 계정입니다.',
  },
} as const

export const logwatch = {
  title: 'AI 로그 관제',
  intro: 'Fluent Bit로 모은 서버 로그를 Gemini가 공격·장애 14종으로 분류하고 심각도를 매깁니다. 위험한 로그는 Telegram으로 알리고 공격 IP는 자동으로 차단합니다.',
  before: 21.7,
  after: 82.7,
} as const

export const archive = {
  title: '맑은 아카이브',
  period: '2026.10 – 2026.12, 1인 개발·오픈 완료',
  intro: '직원의 역량을 진단해 학습을 추천하고, 다시 진단해 성장을 확인하는 기업교육 서비스입니다.',
  steps: [
    { name: '진단', image: 'diagnosis', body: '역량별 점수와 보완할 역량을 보여줍니다.' },
    { name: '추천', image: 'roadmap', body: '진단 결과에 맞는 학습을 순서대로 묶어 로드맵을 만듭니다.' },
    { name: '학습', image: 'learning', body: '콘텐츠 종류별 학습 시간과 진도를 한 화면에 모읍니다.' },
    { name: '재진단', image: 'growth', body: '학습 전후 점수를 비교합니다. 점수가 떨어지면 재학습을 권합니다.' },
  ],
  facts: [
    { label: '회원 화면', value: '41개' },
    { label: '관리자 화면', value: '약 80개' },
    { label: '신규 테이블', value: '약 57개' },
    { label: '코드', value: '약 6.3만 줄' },
    { label: '기존 LMS 테이블 변경', value: '1건' },
    { label: 'AI 자동 테스트', value: '700개' },
    { label: '테스트로 찾아 고친 결함', value: '30여 개' },
  ],
} as const

/**
 * servers의 합이 8, skills의 합이 14다. 규모는 AI_AX_경력사실_등록부(2026-10-07 측정).
 * skills는 직접 만든 것만 센다. 구성은 2026-12-29 사용자가 준 현재 목록이고, 외부 스킬을 고친 것은 뺐다.
 */
export const harness = {
  title: 'AI 작업 환경',
  intro: 'AI 코딩 도구가 실제 업무를 할 수 있게 DB, 서버, 파일을 연결하는 MCP 서버와 작업 지침(스킬)을 만들었습니다.',
  client: ['Claude Code', 'Codex'],
  servers: [
    { name: 'DB 조회', count: 3, note: '로컬·개발·운영 DB, 조회 명령만 통과' },
    { name: '서버 파일', count: 2, note: '개발·운영 서버, 쓰기 전에 자동 백업' },
    { name: '고객사 배포', count: 1, note: '반영하기 전에 모의 실행' },
    { name: '파일 전송', count: 1, note: '보낸 뒤 크기 확인' },
    { name: '코드 검색', count: 1, note: '이름을 몰라도 뜻으로 검색' },
  ],
  skills: [
    { group: '접수·계획', items: ['이슈 첨부 수집', '문의 답변 초안', '계획서 실행'] },
    { group: '개발', items: ['사내 규칙 코드 리뷰', '작업 브랜치 전환', '입력용 글 정리'] },
    { group: '검증', items: ['검증 브라우저 실행', '열어 둔 탭 확인', '브라우저 도구 전환'] },
    { group: '배포', items: ['배포 전 점검', '배포 문구 작성'] },
    { group: '운영·인계', items: ['공개 취약점 점검', '작업 이어받기', '작업 마무리'] },
  ],
  knowledge:
    '업무에서 알게 된 내용은 위키 90페이지와 작업 기록 374건에 남겨, 대화가 끊겨도 AI가 이어서 일합니다(2026.10 기준).',
} as const

export const guard = {
  title: 'AI 안전장치',
  intro: 'AI가 내린 명령은 실행 전에 자동 검사를 거칩니다. 조회는 통과시키고, 되돌릴 수 없는 명령은 막습니다.',
  commands: [
    { text: 'DELETE FROM member', pass: false, reason: '운영 DB는 읽기 전용입니다' },
    { text: 'SELECT COUNT(*) FROM course', pass: true, reason: '조회만 하는 명령입니다' },
    { text: 'rm -rf /data', pass: false, reason: '되돌릴 수 없는 삭제입니다' },
    { text: 'git diff', pass: true, reason: '변경 내용만 확인합니다' },
  ],
  approval: {
    name: '사람이 승인하는 업무 흐름',
    stops: ['접수', '조사', '계획', '검토', '승인'],
    body: 'Jira 접수부터 승인까지 LangGraph로 연결해 실제 업무에 쓰고 있습니다. 진행 상태를 PostgreSQL에 저장해 중간에 끊겨도 이어서 처리합니다.',
  },
  evals: {
    name: 'AI 지침 평가',
    count: 21,
    body: '실제 운영 문제에서 뽑은 질문 21개로 지침을 넣은 답과 뺀 답을 비교합니다. 지나치게 막는지도 확인합니다.',
  },
} as const

const repo = (name: string) => `${profile.github}/${name}`

export type ProjectId = 'streamix' | 'market' | 'geopixel' | 'bench' | 'logs' | 'mev'

export const projects: {
  id: ProjectId
  name: string
  summary: string
  body: string
  stack: string
  demo?: string
  code: string
}[] = [
  {
    id: 'streamix',
    name: 'Streamix',
    summary: '실시간 방송 플랫폼',
    body: '방송을 켜고, 보고, 채팅하는 서비스입니다. 영상이 뜨기까지 9초대이던 시간을 2초 안팎으로 줄였고, 100명이 동시에 접속하는 채팅을 시험했습니다.',
    stack: 'TypeScript, Next.js, gRPC, Fly.io',
    demo: 'https://streamix-web.vercel.app',
    code: repo('streamix'),
  },
  {
    id: 'market',
    name: 'AI 시장 분석',
    summary: '미국 11개 업종 자금 흐름',
    body: '데이터 수집, 뉴스 수집, 판단을 에이전트 3개가 나눠 맡습니다. 신호는 3단계로 거르고, 확신도가 30%에 못 미치면 버립니다.',
    stack: 'Python, LangGraph, FastAPI, React',
    demo: 'https://sectoranalyzerfrontend2026.kopserf.workers.dev',
    code: repo('sector_analyzer'),
  },
  {
    id: 'geopixel',
    name: 'Geo Pixel Board',
    summary: '지도 위 공동 픽셀 캔버스',
    body: '장소마다 픽셀판이 하나씩 있고, 그 자리에 있는 사람만 그릴 수 있습니다. 위치는 칠할 때마다 서버가 확인하고 좌표는 저장하지 않습니다.',
    stack: 'Svelte, TypeScript, Cloudflare Durable Objects',
    demo: 'https://geo-pixel-board.kopserf.workers.dev',
    code: repo('geo_pixel_canvas'),
  },
  {
    id: 'bench',
    name: 'bench-100k',
    summary: '대용량 데이터 시각화',
    body: '10만~30만 건을 Rust 서버에서 받아 차트와 표로 그립니다. 필터를 바꾸면 0.02초 안에 화면이 갱신됩니다.',
    stack: 'Rust, Axum, SolidJS, Web Worker',
    demo: 'https://bench-100k.pages.dev',
    code: repo('bench-100k'),
  },
  {
    id: 'logs',
    name: 'AI 로그 분석',
    summary: '로그 분류와 알림',
    body: '앞에서 본 로그 관제의 공개 코드입니다. 수집은 Fluent Bit에 맡기고 분석과 필터링을 직접 개발했습니다.',
    stack: 'Python, Flask, Gemini, Next.js',
    code: repo('log_analyzer'),
  },
  {
    id: 'mev',
    name: 'Rust MEV 엔진',
    summary: '연구·교육용 이벤트 엔진',
    body: '이더리움 이벤트를 6단계로 나눠 처리합니다. 연구·교육용이며, 기본 설정에서는 거래를 제출하지 않습니다.',
    stack: 'Rust, revm, RocksDB',
    code: repo('rust_lmax_mev'),
  },
]

export type CompanyId = 'malgn' | 'shinwon' | 'being' | 'army' | 'cak' | 'nhis' | 'tmax'

export const career: {
  id: CompanyId
  from: string
  to: string
  company: string
  role: string
  body: string
}[] = [
  {
    id: 'malgn',
    from: '2026.02',
    to: '재직 중',
    company: '맑은소프트',
    role: '과장',
    body: '33개 고객사 LMS 개발·운영. 배포 자동화, 개인정보 암호화, AI 로그 관제, 맑은 아카이브를 맡았습니다.',
  },
  {
    id: 'shinwon',
    from: '2025.10',
    to: '2026.01',
    company: '㈜신원',
    role: '대리, 계약직',
    body: '인도네시아 전자 세관신고 시스템. 2개월 현지 출장을 포함해 요구사항 분석부터 오픈까지 수행했습니다.',
  },
  {
    id: 'being',
    from: '2025.02',
    to: '2025.06',
    company: '㈜비잉테크',
    role: '대리, 계약직',
    body: '해외 공장의 생산관리 시스템(MES)과 설비(PLC) 연동. 베트남 현지에서 33일간 검증했습니다.',
  },
  {
    id: 'army',
    from: '2020.02',
    to: '2023.10',
    company: '국군 제3707부대',
    role: '6급 군무원',
    body: '내부망 웹 시스템과 서버 모니터링 도구. DB 용량을 미리 알리는 도구를 만든 뒤 관련 장애가 재발하지 않았습니다.',
  },
  {
    id: 'cak',
    from: '2017.08',
    to: '2019.01',
    company: '대한건설협회',
    role: '사원',
    body: '실적신고와 증명서 발급 시스템, 정부·국회 요청 건설 통계.',
  },
  {
    id: 'nhis',
    from: '2016.07',
    to: '2017.08',
    company: '국민건강보험공단',
    role: '주임',
    body: '사내 교육관리와 예산관리 시스템.',
  },
  {
    id: 'tmax',
    from: '2015.03',
    to: '2015.10',
    company: '㈜티맥스데이터',
    role: '연구원',
    body: 'TMAX OS의 제어판과 파일 관리자를 C/C++로 개발했습니다.',
  },
]

export const education = { school: '숭실대학교', major: '컴퓨터학 전공' } as const

/** 기술을 쓴 곳. 회사는 기준원본, 개인 프로젝트는 공개 저장소에서 확인한 것만 적는다. */
export const skills: { group: string; items: { name: string; used: (CompanyId | ProjectId)[] }[] }[] = [
  {
    group: '언어',
    items: [
      { name: 'Java', used: ['malgn', 'shinwon', 'being', 'army', 'cak', 'nhis'] },
      { name: 'Python', used: ['malgn', 'shinwon', 'being', 'army', 'market', 'logs'] },
      { name: 'TypeScript', used: ['streamix', 'market', 'geopixel'] },
      { name: 'C/C++', used: ['tmax'] },
      { name: 'Rust', used: ['bench', 'mev'] },
    ],
  },
  {
    group: '백엔드·화면',
    items: [
      { name: 'Spring', used: ['shinwon', 'being', 'army', 'cak', 'nhis'] },
      { name: 'JSP/Servlet', used: ['malgn', 'army'] },
      { name: 'MyBatis', used: ['shinwon', 'army'] },
      { name: 'gRPC', used: ['streamix'] },
      { name: 'React', used: ['streamix', 'market', 'logs'] },
      { name: 'Nexacro', used: ['shinwon'] },
    ],
  },
  {
    group: '데이터베이스',
    items: [
      { name: 'MySQL/MariaDB', used: ['malgn', 'army'] },
      { name: 'Oracle', used: ['cak', 'nhis'] },
      { name: 'PostgreSQL', used: ['malgn', 'streamix', 'market', 'logs'] },
    ],
  },
  {
    group: '인프라',
    items: [
      { name: 'AWS', used: ['malgn', 'being'] },
      { name: 'Docker', used: ['malgn', 'streamix', 'market', 'logs'] },
      { name: 'Jenkins', used: ['malgn'] },
      { name: 'Prometheus/Grafana', used: ['malgn'] },
      { name: 'Cloudflare', used: ['streamix', 'market', 'geopixel', 'bench'] },
    ],
  },
  {
    group: 'AI',
    items: [
      { name: 'LangGraph', used: ['malgn', 'market'] },
      { name: 'MCP', used: ['malgn', 'market'] },
      { name: 'Gemini', used: ['malgn', 'logs'] },
    ],
  },
]

export const certificates = [
  { name: 'AWS Certified AI Practitioner', date: '2026.12' },
  { name: 'TOEIC 815', date: '2026.11' },
  { name: 'Anthropic Academy AI 과정 7개 수료', date: '2026.10' },
  { name: 'CS리더스관리사', date: '2026.06' },
  { name: '리눅스마스터', date: '2014.09' },
  { name: 'OCJP', date: '2014.09' },
  { name: '정보처리기사', date: '2014.05' },
  { name: 'MOS Master', date: '2013.12' },
] as const
