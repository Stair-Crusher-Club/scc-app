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

// ponytail: 적재 스크립트(cardTags)에 '접근 쉬움' 태그가 아직 없어 '입구 계단 없음'도 같은 뜻으로 본다.
export const EASY_ACCESS_TAGS = ['접근 쉬움', '입구 계단 없음'];

export interface CgvConquestFilter {
  seatPosition: CinemaSeatPositionDto | null;
  easyAccess: boolean;
  sortByDistance: boolean;
}

export const EMPTY_CGV_CONQUEST_FILTER: CgvConquestFilter = {
  seatPosition: null,
  easyAccess: false,
  sortByDistance: false,
};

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
      filter.easyAccess &&
      !(cinemaData?.cardTags ?? []).some(tag => EASY_ACCESS_TAGS.includes(tag))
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
