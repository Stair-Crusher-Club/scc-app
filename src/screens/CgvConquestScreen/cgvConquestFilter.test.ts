import {describe, expect, it} from '@jest/globals';

import {PlaceListItem} from '@/generated-sources/openapi';

import {
  applyCgvConquestFilter,
  EMPTY_CGV_CONQUEST_FILTER,
  getDistrictFromAddress,
  listDistricts,
  stripCityFromAddress,
} from './cgvConquestFilter';

function cinema(
  id: string,
  lat: number,
  seatPositions: string[],
  cardTags: string[],
  address = '서울 용산구 한강대로23길 55',
): PlaceListItem {
  return {
    place: {
      id,
      name: id,
      address,
      location: {lat, lng: 127},
    },
    specialAccessibility: {
      accessibilityType: 'CINEMA',
      cinemaData: {
        floorText: '',
        thumbnailImageUrls: [],
        seatPositions,
        cardTags,
      },
    },
  } as unknown as PlaceListItem;
}

const A = cinema('A', 37.6, ['FRONTMOST'], ['입구 계단 없음']);
const B = cinema('B', 37.5, ['BACKMOST', 'NONE'], ['휠체어석 맨 뒷줄']);
const C = cinema(
  'C',
  37.7,
  ['FRONTMOST', 'BACKMOST'],
  ['휠체어석 맨 앞줄', '입구 계단 없음'],
);

describe('getDistrictFromAddress', () => {
  it('주소 토큰 중 ○○구를 뽑는다', () => {
    expect(getDistrictFromAddress('서울 용산구 한강대로23길 55')).toBe(
      '용산구',
    );
    expect(getDistrictFromAddress('서울특별시 중구 명동길 14')).toBe('중구');
    expect(getDistrictFromAddress('경기 성남시')).toBeNull();
    expect(getDistrictFromAddress(undefined)).toBeNull();
  });
});

describe('stripCityFromAddress', () => {
  it('첫 토큰이 시·도면 뺀다', () => {
    expect(stripCityFromAddress('서울 서대문구 신촌로 129')).toBe(
      '서대문구 신촌로 129',
    );
    expect(stripCityFromAddress('서울특별시 강남구 강남대로 438')).toBe(
      '강남구 강남대로 438',
    );
    expect(stripCityFromAddress('서대문구 신촌로 129')).toBe(
      '서대문구 신촌로 129',
    );
    expect(stripCityFromAddress(null)).toBe('');
  });
});

describe('지역 칩', () => {
  const D = cinema('D', 37.55, ['BACKMOST'], [], '서울 서대문구 신촌로 129');
  const E = cinema('E', 37.56, ['BACKMOST'], [], '서울 강남구 강남대로 438');

  it('후보는 목록 자치구 중복 제거·가나다순', () => {
    expect(listDistricts([A, D, B, E])).toEqual([
      '강남구',
      '서대문구',
      '용산구',
    ]);
  });

  it('선택한 자치구만 남긴다', () => {
    expect(
      applyCgvConquestFilter(
        [A, D, E],
        {...EMPTY_CGV_CONQUEST_FILTER, district: '서대문구'},
        null,
      ),
    ).toEqual([D]);
  });
});

describe('applyCgvConquestFilter', () => {
  it('필터 없으면 순서 그대로', () => {
    expect(
      applyCgvConquestFilter([A, B, C], EMPTY_CGV_CONQUEST_FILTER, null),
    ).toEqual([A, B, C]);
  });

  it('휠체어석 위치는 seatPositions 포함 여부', () => {
    expect(
      applyCgvConquestFilter(
        [A, B, C],
        {...EMPTY_CGV_CONQUEST_FILTER, seatPosition: 'BACKMOST'},
        null,
      ),
    ).toEqual([B, C]);
  });

  it('접근 쉬움 칩은 입구 계단 없음 태그', () => {
    expect(
      applyCgvConquestFilter(
        [A, B, C],
        {...EMPTY_CGV_CONQUEST_FILTER, easyAccess: true},
        null,
      ),
    ).toEqual([A, C]);
  });

  it('가까운순은 현재 위치 기준, 위치 없으면 원래 순서', () => {
    const filter = {...EMPTY_CGV_CONQUEST_FILTER, sortByDistance: true};
    expect(
      applyCgvConquestFilter([A, B, C], filter, {
        latitude: 37.5,
        longitude: 127,
      }),
    ).toEqual([B, A, C]);
    expect(applyCgvConquestFilter([A, B, C], filter, null)).toEqual([A, B, C]);
  });
});
