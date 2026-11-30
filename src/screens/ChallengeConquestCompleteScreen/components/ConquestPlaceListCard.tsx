import React from 'react';
import {Dimensions} from 'react-native';
import styled from 'styled-components/native';

import {SccPressable} from '@/components/SccPressable';
import SccRemoteImage from '@/components/SccRemoteImage';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {PlaceListDto} from '@/generated-sources/openapi';

const IMAGE_HEIGHT = 110;
// 좌우 20 + 열 간격 16. 홀수 개일 때 마지막 카드가 전폭으로 늘어나지 않게 고정 폭을 쓴다.
const CARD_WIDTH = (Dimensions.get('window').width - 20 * 2 - 16) / 2;

// Figma 283:6322 권역 카드 (2열 그리드의 한 칸).
export default function ConquestPlaceListCard({
  placeList,
  onPress,
}: {
  placeList: PlaceListDto;
  onPress: () => void;
}) {
  const subtitle = placeList.description
    ? `${placeList.description} · ${placeList.placeCount}곳`
    : `${placeList.placeCount}곳`;
  return (
    <SccPressable
      elementName="challenge_conquest_complete_place_list_card"
      logParams={{place_list_id: placeList.id}}
      style={{width: CARD_WIDTH}}
      onPress={onPress}>
      <Container>
        {placeList.thumbnailUrl ? (
          <SccRemoteImage
            imageUrl={placeList.thumbnailUrl}
            fixedHeight={IMAGE_HEIGHT}
            style={{width: '100%', borderRadius: 12}}
          />
        ) : (
          <ImagePlaceholder />
        )}
        <TextBlock>
          <Title numberOfLines={2}>{placeList.name}</Title>
          <Subtitle numberOfLines={2}>{subtitle}</Subtitle>
        </TextBlock>
      </Container>
    </SccPressable>
  );
}

const Container = styled.View`
  gap: 12px;
`;

const ImagePlaceholder = styled.View`
  height: ${IMAGE_HEIGHT}px;
  border-radius: 12px;
  background-color: ${color.gray15v2};
`;

const TextBlock = styled.View`
  gap: 4px;
`;

const Title = styled.Text`
  font-size: 17px;
  font-family: ${font.pretendardSemibold};
  line-height: 24px;
  letter-spacing: -0.34px;
  color: ${color.gray90v2};
`;

const Subtitle = styled.Text`
  font-size: 13px;
  font-family: ${font.pretendardRegular};
  line-height: 18px;
  letter-spacing: -0.26px;
  color: ${color.gray50v2};
`;
