import {describe, expect, it} from '@jest/globals';

import {getCinemaBadgeSeatPositions} from './CinemaSeatPositionBadges';

describe('getCinemaBadgeSeatPositions', () => {
  it('맨 뒷줄·맨 앞줄이 둘 다 있으면 맨 뒷줄, 맨 앞줄 순서로 둘 다', () => {
    expect(
      getCinemaBadgeSeatPositions(['FRONTMOST', 'NONE', 'BACKMOST']),
    ).toEqual(['BACKMOST', 'FRONTMOST']);
  });

  it('하나만 있으면 그 하나', () => {
    expect(getCinemaBadgeSeatPositions(['BACKMOST', 'NONE'])).toEqual([
      'BACKMOST',
    ]);
    expect(getCinemaBadgeSeatPositions(['FRONTMOST'])).toEqual(['FRONTMOST']);
  });

  it('맨 뒷줄·맨 앞줄이 없으면 칩 없음', () => {
    expect(
      getCinemaBadgeSeatPositions(['MIDDLE', 'BACK', 'NONE', 'UNKNOWN']),
    ).toEqual([]);
    expect(getCinemaBadgeSeatPositions([])).toEqual([]);
  });
});
