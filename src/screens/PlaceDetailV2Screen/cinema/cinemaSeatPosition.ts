import {color} from '@/constant/color';
import {CinemaSeatPositionDto} from '@/generated-sources/openapi';

/** 휠체어석 위치 라벨 (Record 로 enum 전 케이스를 강제한다). */
export const CINEMA_SEAT_POSITION_LABEL: Record<CinemaSeatPositionDto, string> =
  {
    FRONTMOST: '맨 앞줄',
    FRONT: '앞쪽',
    MIDDLE: '중간',
    BACK: '뒤쪽',
    BACKMOST: '맨 뒷줄',
    NONE: '휠체어석 없음',
    UNKNOWN: '확인 못 함',
  };

/** 그룹 라벨·위치 배지 색(Figma detail_screen: 맨 뒷줄 파랑, 맨 앞줄 주황, 나머지 중립). */
export const CINEMA_SEAT_POSITION_TONE: Record<
  CinemaSeatPositionDto,
  {text: string; background: string}
> = {
  BACKMOST: {text: color.brandColor, background: color.brand5},
  FRONTMOST: {text: color.orange, background: color.orange10},
  FRONT: {text: color.gray70, background: color.gray20},
  MIDDLE: {text: color.gray70, background: color.gray20},
  BACK: {text: color.gray70, background: color.gray20},
  NONE: {text: color.gray70, background: color.gray20},
  UNKNOWN: {text: color.gray70, background: color.gray20},
};

/** 칩·필터 노출 순서. */
export const CINEMA_SEAT_POSITION_ORDER: CinemaSeatPositionDto[] = [
  'BACKMOST',
  'FRONTMOST',
  'FRONT',
  'MIDDLE',
  'BACK',
  'NONE',
  'UNKNOWN',
];

export interface CinemaScreenGroup<T> {
  seatPosition: CinemaSeatPositionDto;
  screens: T[];
}

const screenNumber = (name: string): number | null => {
  const matched = /^(\d+)관/.exec(name);
  return matched ? Number(matched[1]) : null;
};

/**
 * 상영관을 휠체어석 위치별로 묶는다. 그룹 순서는 CINEMA_SEAT_POSITION_ORDER.
 * 그룹 안은 숫자관(1관, 2관, …, 10관) 자연 정렬 먼저, 그 뒤 이름관(IMAX·4DX 등)은 원래(시트) 순서.
 */
export function groupScreensBySeatPosition<
  T extends {name: string; seatPosition: CinemaSeatPositionDto},
>(screens: T[]): CinemaScreenGroup<T>[] {
  return CINEMA_SEAT_POSITION_ORDER.map(seatPosition => {
    const inGroup = screens.filter(s => s.seatPosition === seatPosition);
    const numbered = inGroup
      .filter(s => screenNumber(s.name) != null)
      .sort(
        (a, b) => (screenNumber(a.name) ?? 0) - (screenNumber(b.name) ?? 0),
      );
    const named = inGroup.filter(s => screenNumber(s.name) == null);
    return {seatPosition, screens: [...numbered, ...named]};
  }).filter(group => group.screens.length > 0);
}
