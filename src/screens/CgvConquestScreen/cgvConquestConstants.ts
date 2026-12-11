import {color} from '@/constant/color';

// CGV 서울 정복 목록 화면 상수(일회성 화면 — spec R4 "리포트·코멘트·함께 정복한 사람들은 앱 상수").
// 출처: scc-server/automation/cgv-conquest-import/out/report.json
//   - 극장 수·휠체어석 분포: seatDistribution(휠체어석 시트 26곳 195관, Figma 541:3 과 같은 범위).
//     목록의 '전체 N' 은 저장리스트 장소 수(API 응답)라 24 로 다를 수 있다.
//   - 참여자·기간: Figma 541:3 화면 값. 코멘트: editorComments 원문 / 정복자: crushers(SCC 닉네임).

export const CGV_THEATER_COUNT = 26;

export const PARTICIPANTS_TEXT = '에디터 크루 15명 · 객원 에디터 10명';

export const PERIOD_TEXT = '2026.09.24 - 2026.11.30';

export const SEAT_DISTRIBUTION_BASE_SCREENS = 195;

export const SEAT_DISTRIBUTION: {
  label: string;
  screens: number;
  ratio: number;
  color: string;
}[] = [
  {label: '맨 앞줄', screens: 118, ratio: 60.5, color: '#FF334D'},
  {label: '맨 뒷줄', screens: 50, ratio: 25.6, color: color.brand50},
  {label: '중간·뒤쪽', screens: 2, ratio: 1.0, color: '#8FB8F0'},
  {label: '휠체어석 없음', screens: 20, ratio: 10.3, color: '#B4B4BE'},
  {label: '확인 못 함', screens: 5, ratio: 2.6, color: color.gray25},
];

interface TheaterScreens {
  name: string;
  screens: number;
}

// Figma 처럼 '휠체어석이 있는 관 수' 많은 순 3곳만. 같은 수면 report.json 순서(가나다)를 유지한다(stable sort).
const topThree = (theaters: TheaterScreens[]) =>
  [...theaters].sort((a, b) => b.screens - a.screens).slice(0, 3);

export const ALL_BACKMOST_THEATERS: TheaterScreens[] = topThree([
  {name: 'CGV 등촌', screens: 6},
  {name: 'CGV 방학', screens: 7},
  {name: 'CGV 신촌아트레온', screens: 6},
]);

export const ALL_FRONTMOST_THEATERS: TheaterScreens[] = topThree([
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
]);

// report.json editorComments 의 tag 값(=극장 cardTags 첫 번째) 그대로. 색은 Figma 코멘트 태그 3종에서 가져왔다.
export type EditorCommentTag =
  | '입구 계단 없음'
  | '휠체어석 맨 뒷줄'
  | '휠체어석 맨 앞줄';

export const EDITOR_COMMENT_TAG_STYLE: Record<
  EditorCommentTag,
  {backgroundColor: string; textColor: string}
> = {
  '입구 계단 없음': {backgroundColor: '#E6F7F0', textColor: color.success30},
  '휠체어석 맨 뒷줄': {backgroundColor: color.brand5, textColor: color.brand50},
  '휠체어석 맨 앞줄': {
    backgroundColor: color.orange10,
    textColor: color.orange,
  },
};

// Figma 의 4개(여의도·신촌아트레온 7관·성신여대입구 2관·천호) 중 3개가 후보 10개에 없어, 태그가 섞이게 4개를 골랐다. 원문 그대로.
export const EDITOR_COMMENTS: {
  title: string;
  tag: EditorCommentTag;
  author: string;
  text: string;
}[] = [
  {
    title: 'CGV 강변',
    tag: '입구 계단 없음',
    author: '잔잔한고요',
    text: '직원 수가 많이 없습니다(주말 기준 3명 이내). 직원을 부르실 때 데스크 옆에 있는 번호표를 뽑아야 하며 상황에 따라 최소 5분~최대 20분 정도 대기하셔야 합니다.',
  },
  {
    title: 'CGV 방학',
    tag: '휠체어석 맨 뒷줄',
    author: 'INCANA',
    text: '8층 팝콘스테이션 무인 키오스크 근처에 별도 주차비 할인 키오스크가 있음',
  },
  {
    title: 'CGV 성신여대입구',
    tag: '휠체어석 맨 앞줄',
    author: 'Ozo',
    text: '이 글을 쓰는 오늘, 주변에 놓친게 없나 지나가며 보는데 성신여대입구역 2번출구 엘리베이터 점검 중이더군요. 이 엘리베이터를 이용하실 분은 꼭 확인 하시고 이용 부탁드립니다.',
  },
  {
    title: 'CGV 대학로',
    tag: '휠체어석 맨 앞줄',
    author: '권토중래',
    text: 'CGV 대학로는 휠체어 좌석이 제일 아래에 있어서 스크린이 한눈에 들어오지 않습니다.',
  },
];

// report.json crushers(SCC 닉네임) 그대로. 실명처럼 보이는 값도 본인이 SCC 에서 설정해 이미 공개 노출되는 닉네임이다.
export const CONQUEROR_NICKNAMES: string[] = [
  'INCANA',
  'Ozo',
  'ramunezia',
  'seoyeon3556',
  'sss2k',
  'yjy26590',
  '권토중래',
  '단쿠',
  '딱지',
  '또희',
  '박명석e뿌친자',
  '배리어프리',
  '송이',
  '숑숑이',
  '알로하최',
  '여노',
  '욘욘',
  '워니두잇',
  '유선',
  '윤진쓰',
  '잔잔한고요',
  '정지운',
  '추운날',
  '현서',
];
