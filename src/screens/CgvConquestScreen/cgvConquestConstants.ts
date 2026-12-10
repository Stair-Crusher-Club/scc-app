// CGV 서울 정복 목록 화면 상수(일회성 화면 — spec R4 "리포트·코멘트·함께 정복한 사람들은 앱 상수").
// 수치 출처: scc-server/automation/cgv-conquest-import/out/report.json (seatDistribution — 목록·저장리스트와 같은 24곳 범위).
// TODO(cgv-report): 아래 PARTICIPANTS_TEXT · EDITOR_COMMENTS · CONQUEROR_NICKNAMES 는 report.json 에 해당 값이 없어
//   Figma 541:3 시안 값을 그대로 넣었다(참여자 크루/객원 구분, 코멘트, 닉네임). 확정값으로 교체.

export const CGV_THEATER_COUNT = 24;

export const PARTICIPANTS_TEXT = '에디터 크루 15명 · 객원 에디터 10명';

export const PERIOD_TEXT = '2026.09.24 - 2026.12.09';

export const SEAT_DISTRIBUTION_BASE_SCREENS = 184;

export const SEAT_DISTRIBUTION: {
  label: string;
  screens: number;
  ratio: number;
  color: string;
}[] = [
  {label: '맨 앞줄', screens: 110, ratio: 59.8, color: '#FF334D'},
  {label: '맨 뒷줄', screens: 49, ratio: 26.6, color: '#0E64D3'},
  {label: '중간·뒤쪽', screens: 2, ratio: 1.1, color: '#8FB8F0'},
  {label: '휠체어석 없음', screens: 19, ratio: 10.3, color: '#B4B4BE'},
  {label: '확인 못 함', screens: 4, ratio: 2.2, color: '#D8D8DF'},
];

export const ALL_BACKMOST_THEATERS: {name: string; screens: number}[] = [
  {name: 'CGV 등촌', screens: 6},
  {name: 'CGV 방학', screens: 7},
  {name: 'CGV 신촌아트레온', screens: 6},
];

export const ALL_FRONTMOST_THEATERS: {name: string; screens: number}[] = [
  {name: 'CGV 강남', screens: 5},
  {name: 'CGV 구로', screens: 8},
  {name: 'CGV 대학로', screens: 5},
  {name: 'CGV 동대문', screens: 5},
  {name: 'CGV 명동', screens: 1},
  {name: 'CGV 미아', screens: 6},
  {name: 'CGV 불광', screens: 7},
  {name: 'CGV 성신여대입구', screens: 4},
  {name: 'CGV 수유', screens: 9},
  {name: 'CGV 연남', screens: 4},
  {name: 'CGV 중계', screens: 6},
  {name: 'CGV 천호', screens: 6},
  {name: 'CGV 홍대', screens: 6},
];

export type EditorCommentTag = 'easy' | 'backmost' | 'frontmost';

export const EDITOR_COMMENT_TAG_STYLE: Record<
  EditorCommentTag,
  {label: string; backgroundColor: string; textColor: string}
> = {
  easy: {label: '접근 쉬움', backgroundColor: '#E6F7F0', textColor: '#12AC74'},
  backmost: {
    label: '휠체어석 뒷줄',
    backgroundColor: '#EBF5FF',
    textColor: '#0E64D3',
  },
  frontmost: {
    label: '맨 앞줄',
    backgroundColor: '#FDDDBF',
    textColor: '#F67600',
  },
};

export const EDITOR_COMMENTS: {
  title: string;
  tag: EditorCommentTag;
  author: string;
  text: string;
}[] = [
  {
    title: 'CGV 여의도',
    tag: 'easy',
    author: '유선',
    text: '상영관으로의 이동은 모두 평지입니다. 바닥도 카페트가 아니여서 수동휠로도 편하게 이동가능해요.',
  },
  {
    title: 'CGV 신촌아트레온 7관',
    tag: 'backmost',
    author: '욘욘',
    text: '휠체어석이 객석 뒷쪽에 위치하고 있어 상영관 입구로 들어가면 바로 휠체어석으로 연결됩니다.',
  },
  {
    title: 'CGV 성신여대입구 2관',
    tag: 'frontmost',
    author: 'Ozo',
    text: '목을…엄청 들어야 했습니다. 진짜 한 층만 올라가도 뷰가 바뀌는데 왜이렇게 맨 앞좌석에 만들었을까 싶었습니다…',
  },
  {
    title: 'CGV 천호',
    tag: 'easy',
    author: '배리어프리',
    text: '모든 상영관 좌석까지 턱이 없어 이동이 편하나, 휠체어석에 좌석이 있어 좌석을 치울려면 처음부터 직원과 함께 동행하는게 편함',
  },
];

export const CONQUEROR_NICKNAMES: string[] = [
  '박명석e뿌친자',
  '정지운',
  '잔잔한고요',
  '권토중래',
  '알로하최',
  '욘욘',
  'seoyeon3556',
  '현서',
  'Ozo',
  '숑숑이',
  'sss2k',
  '유선',
  '워니두잇',
  '또희',
  '미아묭',
  '배리어프리',
  'muvimaker',
  '단쿠',
  '추운날',
  'INCANA',
  '윤진쓰',
  'yjy26590',
  '여노',
  '딱지',
  '송이',
];
