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

/** 상영관을 휠체어석 위치별로 묶는다. 그룹 순서는 CINEMA_SEAT_POSITION_ORDER, 그룹 안은 원래 순서. */
export function groupScreensBySeatPosition<
  T extends {seatPosition: CinemaSeatPositionDto},
>(screens: T[]): CinemaScreenGroup<T>[] {
  return CINEMA_SEAT_POSITION_ORDER.map(seatPosition => ({
    seatPosition,
    screens: screens.filter(s => s.seatPosition === seatPosition),
  })).filter(group => group.screens.length > 0);
}
