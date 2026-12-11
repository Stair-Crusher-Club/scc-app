import React from 'react';
import styled from 'styled-components/native';

import SccRemoteImage from '@/components/SccRemoteImage';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {PlaceListItem} from '@/generated-sources/openapi';
import {getPlaceCategoryLabel} from '@/models/Place';
import CinemaSeatPositionBadges, {
  getCinemaBadgeSeatPositions,
} from '@/screens/PlaceDetailV2Screen/cinema/CinemaSeatPositionBadges';
import {CINEMA_SEAT_POSITION_LABEL} from '@/screens/PlaceDetailV2Screen/cinema/cinemaSeatPosition';

import {
  getDistrictFromAddress,
  stripCityFromAddress,
} from '../cgvConquestFilter';

// Figma 541:236(목록) — 이름/카테고리, 자치구 · floorText, cardTags, 사진 3장.
// Figma 592:2472(지도 하단 카드) — 이름 16·카테고리/태그 없음·사진 95.
// 둘 다 이름 위에 휠체어석 위치 칩(맨 뒷줄/맨 앞줄, 둘 다 있으면 둘 다).
export default function CgvCinemaCard({
  item,
  onPress,
  variant = 'list',
}: {
  item: PlaceListItem;
  onPress: () => void;
  variant?: 'list' | 'map';
}) {
  const isMap = variant === 'map';
  const cinemaData = item.specialAccessibility?.cinemaData;
  // 목록: 자치구 · floorText (541:236). 지도: 시·도 뺀 주소 (592:2472 "서대문구 신촌로 129", 층 표기 없음).
  const subtitle = isMap
    ? stripCityFromAddress(item.place.address)
    : [getDistrictFromAddress(item.place.address), cinemaData?.floorText]
        .filter(Boolean)
        .join(' · ');
  const thumbnails = cinemaData?.thumbnailImageUrls.slice(0, 3) ?? [];
  const badgePositions = getCinemaBadgeSeatPositions(
    cinemaData?.seatPositions ?? [],
  );
  const hasSeatBadges = badgePositions.length > 0;
  // 칩으로 보여 준 위치는 태그(예: "휠체어석 맨 앞줄")에서 빼 같은 정보가 두 번 나오지 않게 한다.
  const badgeTags = new Set(
    badgePositions.map(p => `휠체어석 ${CINEMA_SEAT_POSITION_LABEL[p]}`),
  );
  const cardTags = (cinemaData?.cardTags ?? []).filter(
    tag => !badgeTags.has(tag),
  );
  return (
    <SccPressable
      elementName="cgv_conquest_cinema_card"
      logParams={{place_id: item.place.id}}
      onPress={onPress}>
      <Container $isMap={isMap}>
        <TitleBlock $isMap={isMap}>
          {hasSeatBadges && cinemaData ? (
            // 이름 위 휠체어석 위치 칩. 지도 카드는 블록 gap 4 + 4 = 칩~이름 8 (Figma 677:2321).
            <SeatBadgeSlot $isMap={isMap}>
              <CinemaSeatPositionBadges
                seatPositions={cinemaData.seatPositions}
              />
            </SeatBadgeSlot>
          ) : null}
          <NameRow>
            <Name numberOfLines={1} $isMap={isMap}>
              {item.place.name}
            </Name>
            {isMap ? null : (
              <Category>{getPlaceCategoryLabel(item.place)}</Category>
            )}
          </NameRow>
          {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
          {!isMap && cardTags.length > 0 ? (
            <TagRow>
              {cardTags.map(tag => (
                <Tag key={tag}>
                  <TagText>{tag}</TagText>
                </Tag>
              ))}
            </TagRow>
          ) : null}
        </TitleBlock>
        {thumbnails.length > 0 ? (
          <PhotoRow>
            {thumbnails.map(url => (
              <SccRemoteImage
                key={url}
                imageUrl={url}
                resizeMode="cover"
                style={{flex: 1, height: isMap ? 95 : 109}}
              />
            ))}
          </PhotoRow>
        ) : null}
      </Container>
    </SccPressable>
  );
}

const Container = styled.View<{$isMap: boolean}>`
  gap: ${({$isMap}) => ($isMap ? 8 : 12)}px;
`;

const TitleBlock = styled.View<{$isMap: boolean}>`
  gap: ${({$isMap}) => ($isMap ? 4 : 8)}px;
`;

const SeatBadgeSlot = styled.View<{$isMap: boolean}>`
  margin-bottom: ${({$isMap}) => ($isMap ? 4 : 0)}px;
`;

const NameRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Name = styled.Text<{$isMap: boolean}>`
  flex-shrink: 1;
  font-family: ${font.pretendardSemibold};
  font-size: ${({$isMap}) => ($isMap ? 16 : 18)}px;
  line-height: ${({$isMap}) => ($isMap ? 20.8 : 23.4)}px;
  color: ${color.black};
`;

const Category = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 18px;
  color: ${color.cgvCategory};
`;

const Subtitle = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 14.4px;
  color: ${color.gray55};
`;

const TagRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 6px;
`;

const Tag = styled.View`
  background-color: ${color.brand3};
  border-radius: 4px;
  padding: 4px;
`;

const TagText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 10px;
  line-height: 12px;
  color: ${color.gray55};
`;

const PhotoRow = styled.View`
  flex-direction: row;
  gap: 4px;
`;
