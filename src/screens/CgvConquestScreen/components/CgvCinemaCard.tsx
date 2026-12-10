import React from 'react';
import styled from 'styled-components/native';

import SccRemoteImage from '@/components/SccRemoteImage';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {PlaceListItem} from '@/generated-sources/openapi';
import {getPlaceCategoryLabel} from '@/models/Place';

import {getDistrictFromAddress} from '../cgvConquestFilter';

// Figma 541:236 — 이름/카테고리, 자치구 · floorText, cardTags, 사진 3장.
export default function CgvCinemaCard({
  item,
  onPress,
}: {
  item: PlaceListItem;
  onPress: () => void;
}) {
  const cinemaData = item.specialAccessibility?.cinemaData;
  const subtitle = [
    getDistrictFromAddress(item.place.address),
    cinemaData?.floorText,
  ]
    .filter(Boolean)
    .join(' · ');
  const thumbnails = cinemaData?.thumbnailImageUrls.slice(0, 3) ?? [];
  return (
    <SccPressable
      elementName="cgv_conquest_cinema_card"
      logParams={{place_id: item.place.id}}
      onPress={onPress}>
      <Container>
        <TitleBlock>
          <NameRow>
            <Name numberOfLines={1}>{item.place.name}</Name>
            <Category>{getPlaceCategoryLabel(item.place)}</Category>
          </NameRow>
          {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
          {cinemaData && cinemaData.cardTags.length > 0 ? (
            <TagRow>
              {cinemaData.cardTags.map(tag => (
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
                style={{flex: 1, height: 109}}
              />
            ))}
          </PhotoRow>
        ) : null}
      </Container>
    </SccPressable>
  );
}

const Container = styled.View`
  gap: 12px;
`;

const TitleBlock = styled.View`
  gap: 8px;
`;

const NameRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Name = styled.Text`
  flex-shrink: 1;
  font-family: ${font.pretendardSemibold};
  font-size: 18px;
  line-height: 23.4px;
  color: ${color.black};
`;

const Category = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 18px;
  color: #b5b5c0;
`;

const Subtitle = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 14.4px;
  color: #6a6a73;
`;

const TagRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 6px;
`;

const Tag = styled.View`
  background-color: #eff6ff;
  border-radius: 4px;
  padding: 4px;
`;

const TagText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 10px;
  line-height: 12px;
  color: #6a6a73;
`;

const PhotoRow = styled.View`
  flex-direction: row;
  gap: 4px;
`;
