import {match} from 'ts-pattern';

import {
  BbucleRoadAccessibilityDtoBbucleRoadTypeEnum,
  PlaceListItem,
  PlaceSpecialAccessibilityDtoAccessibilityTypeEnum,
} from '@/generated-sources/openapi';
import {getPlaceAccessibilityScore} from '@/utils/accessibilityCheck';

export type MarkerItem = {
  id: string;
  markerIcon?: {icon: MarkerIcon; level: MarkerLevel};
  displayName: string;
  location?: {lat: number; lng: number};
  hasReview?: boolean;
  /**
   * 접근성 등록된 장소의 브랜드 핀 SVG(서버 customMarkerIcon 원문). 지도가 레벨 색으로 몸통을 치환해 그린다.
   * 미등록 브랜드 장소는 이 값 없이 markerIcon 을 회색 점(default/none)으로 둔다.
   */
  brandMarkerIcon?: {defaultSvg: string; focusedSvg?: string | null};
};

export type MarkerIcon =
  | 'cafe'
  | 'conv'
  | 'phar'
  | 'rest'
  | 'hos'
  | 'default'
  | 'toilet'
  | 'bbucle_road_baseball'
  | 'bbucle_road_concert'
  | 'cinema';

export type MarkerLevel =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | 'none'
  | 'progress';

export function toPlaceMarkerItem(
  item: PlaceListItem,
): MarkerItem & PlaceListItem {
  // 특수 접근성 핀(뿌클로드·이번 서울 CGV 대상 영화관 팝콘). 일반 영화관(category CINEMA)은 카테고리 핀 그대로다.
  const specialAccessibility = item.specialAccessibility;
  const specialIcon: MarkerIcon | undefined = specialAccessibility
    ? (() => {
        const type = specialAccessibility.accessibilityType;
        switch (type) {
          case PlaceSpecialAccessibilityDtoAccessibilityTypeEnum.BbucleRoad:
            return match(specialAccessibility.bbucleRoadData?.bbucleRoadType)
              .with(
                BbucleRoadAccessibilityDtoBbucleRoadTypeEnum.BaseballStadium,
                () => 'bbucle_road_baseball' as const,
              )
              .with(
                BbucleRoadAccessibilityDtoBbucleRoadTypeEnum.ConcertHall,
                () => 'bbucle_road_concert' as const,
              )
              .with(undefined, () => undefined)
              .exhaustive();
          case PlaceSpecialAccessibilityDtoAccessibilityTypeEnum.Cinema:
            return 'cinema' as const;
          default:
            return type satisfies never;
        }
      })()
    : undefined;

  // 브랜드(customMarkerIcon) 장소: 등록이면 브랜드 핀(레벨 색), 미등록이면 회색 점 — 정복 지도와 같은 A안.
  const customMarkerIcon = item.customMarkerIcon;
  const isUnregisteredBrandPlace =
    customMarkerIcon != null && !item.hasPlaceAccessibility;

  const brandMarkerIcon =
    customMarkerIcon != null && item.hasPlaceAccessibility
      ? customMarkerIcon
      : undefined;
  // 우선순위: 미등록 브랜드(회색 점) > 특수 접근성 핀 > 카테고리. 등록 브랜드는 ItemMap 이 brandMarkerIcon 으로 덮는다.
  const icon: MarkerIcon = isUnregisteredBrandPlace
    ? 'default'
    : (specialIcon ??
      match<string | undefined, MarkerIcon>(item.place.category)
        .with('RESTAURANT', () => 'rest')
        .with('CAFE', () => 'cafe')
        .with('CONVENIENCE_STORE', () => 'conv')
        .with('PHARMACY', () => 'phar')
        .with('HOSPITAL', () => 'hos')
        .otherwise(() => 'default'));

  return {
    ...item,
    id: item.place.id,
    brandMarkerIcon,
    location: item.place.location,
    displayName: item.place.name,
    hasReview:
      item.accessibilityInfo?.reviewCount !== undefined
        ? item.accessibilityInfo.reviewCount > 0
        : false,
    markerIcon: {
      icon,
      level:
        isUnregisteredBrandPlace || specialIcon != null
          ? 'none'
          : match<number | undefined | 'processing', MarkerLevel>(
              getPlaceAccessibilityScore({
                score: item.accessibilityInfo?.accessibilityScore,
                hasPlaceAccessibility: item.hasPlaceAccessibility,
                hasBuildingAccessibility: item.hasBuildingAccessibility,
              }),
            )
              .with('processing', () => 'progress')
              .with(undefined, () => 'none')
              .when(
                score => score <= 0,
                () => '0',
              )
              .when(
                score => score <= 1,
                () => '1',
              )
              .when(
                score => score <= 2,
                () => '2',
              )
              .when(
                score => score <= 3,
                () => '3',
              )
              .when(
                score => score <= 4,
                () => '4',
              )
              .otherwise(() => '5'),
    },
  };
}

/**
 * CTPL(정복 대상 장소 목록) 화면 전용. 접근성 점수 대신 "정복 여부"로 마커 레벨을
 * 정한다 — level '0'(초록)/'none'(회색)이 MarkerColors 를 통해 그대로 정복/미정복
 * 대비가 된다(시안과 동일). icon 값 자체는 화면이 markerIconOverride 로 브랜드
 * SVG 를 덮어씌우므로 무의미하지만, 타입 일관성을 위해 toPlaceMarkerItem 이
 * 계산한 값을 그대로 둔다.
 *
 * toPlaceMarkerItem 의 시그니처 자체를 바꾸지 않는 이유: 기존 호출부들이
 * `.map(toPlaceMarkerItem)` 처럼 콜백을 직접 참조해서, 2번째 인자를 추가하면
 * Array.map 이 넘기는 index(number)가 그 자리에 끼어들어 타입 에러가 난다.
 */
