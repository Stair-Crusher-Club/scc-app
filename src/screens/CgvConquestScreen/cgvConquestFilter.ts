import {
  CinemaSeatPositionDto,
  PlaceListItem,
} from '@/generated-sources/openapi';
import {distanceInMeter} from '@/utils/DistanceUtils';

/** 주소에서 자치구(`○○구`)를 뽑는다. `서울 용산구 한강대로23길 55` → `용산구`. 없으면 null. */
export function getDistrictFromAddress(
  address: string | null | undefined,
): string | null {
  return (
    (address ?? '').split(/\s+/).find(token => /^\S+구$/.test(token)) ?? null
  );
}

/** "서울 서대문구 신촌로 129" → "서대문구 신촌로 129" (첫 토큰이 시·도면 뺀다). */
export function stripCityFromAddress(
  address: string | null | undefined,
): string {
  const tokens = (address ?? '').trim().split(/\s+/);
  return tokens.length > 1 && /(시|도)$|^서울$/.test(tokens[0])
    ? tokens.slice(1).join(' ')
    : tokens.join(' ');
}

// Figma 칩 '접근 쉬움' 에 대응하는 실제 cardTags 값. 적재 산출물에 '접근 쉬움' 태그는 없고, Figma 에서 '접근 쉬움'
// 으로 묶인 코멘트(평지 이동·턱 없음)에 가장 가까운 태그가 이것이다(24곳 중 22곳 보유).
const EASY_ACCESS_TAG = '입구 계단 없음';

export interface CgvConquestFilter {
  seatPosition: CinemaSeatPositionDto | null;
  easyAccess: boolean;
  sortByDistance: boolean;
  /** 자치구(getDistrictFromAddress 값). */
  district: string | null;
}

export const EMPTY_CGV_CONQUEST_FILTER: CgvConquestFilter = {
  seatPosition: null,
  easyAccess: false,
  sortByDistance: false,
  district: null,
};

/** 목록 장소들의 자치구(중복 제거, 가나다순) — '지역' 칩 후보. */
export function listDistricts(items: PlaceListItem[]): string[] {
  const districts = new Set<string>();
  items.forEach(item => {
    const district = getDistrictFromAddress(item.place.address);
    if (district) {
      districts.add(district);
    }
  });
  return [...districts].sort((a, b) => a.localeCompare(b, 'ko'));
}

/** 클라이언트 필터·정렬. 거리순은 현재 위치가 있을 때만 적용한다. */
export function applyCgvConquestFilter<T extends PlaceListItem>(
  items: T[],
  filter: CgvConquestFilter,
  currentLocation: {latitude: number; longitude: number} | null | undefined,
): T[] {
  const filtered = items.filter(item => {
    const cinemaData = item.specialAccessibility?.cinemaData;
    if (
      filter.seatPosition != null &&
      !(cinemaData?.seatPositions ?? []).includes(filter.seatPosition)
    ) {
      return false;
    }
    if (
      filter.district != null &&
      getDistrictFromAddress(item.place.address) !== filter.district
    ) {
      return false;
    }
    if (
      filter.easyAccess &&
      !(cinemaData?.cardTags ?? []).includes(EASY_ACCESS_TAG)
    ) {
      return false;
    }
    return true;
  });
  if (!filter.sortByDistance || !currentLocation) {
    return filtered;
  }
  const distanceOf = (item: T) =>
    item.place.location
      ? distanceInMeter(currentLocation, {
          latitude: item.place.location.lat,
          longitude: item.place.location.lng,
        })
      : Number.POSITIVE_INFINITY;
  return [...filtered].sort((a, b) => distanceOf(a) - distanceOf(b));
}
