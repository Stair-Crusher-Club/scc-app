import React from 'react';
import {LayoutChangeEvent, ScrollView} from 'react-native';
import styled from 'styled-components/native';

import SccRemoteImage from '@/components/SccRemoteImage';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {CinemaAccessibilityDto} from '@/generated-sources/openapi';
import useNavigation from '@/navigation/useNavigation';
import {keepWordsTogether} from '@/utils/keepWordsTogether';

import CinemaSeatPositionBadges from './CinemaSeatPositionBadges';

const HERO_IMAGE_SIZE = 200;

// Figma 495:753 「CGV 상세 / 상단」 — 이름, floorText, 접근성 요약 박스, 히어로 사진 캐러셀.
export default function CinemaTopSection({
  placeName,
  cinema,
  onNameLayout,
}: {
  placeName: string;
  cinema: CinemaAccessibilityDto;
  onNameLayout?: (e: LayoutChangeEvent) => void;
}) {
  const navigation = useNavigation();
  const openViewer = (index: number) =>
    navigation.navigate('ImageZoomViewer', {
      imageUrls: cinema.heroImages.map(img => img.url),
      index,
      types: cinema.heroImages.map(img => img.caption ?? ''),
    });

  return (
    <Container>
      <NameBlock onLayout={onNameLayout}>
        <CinemaSeatPositionBadges
          seatPositions={cinema.screens.map(screen => screen.seatPosition)}
        />
        <PlaceName>{keepWordsTogether(placeName)}</PlaceName>
        {cinema.floorText ? (
          // Figma: "6층 · 7층" 의 가운뎃점은 글자가 아니라 2px 점.
          <FloorRow>
            {cinema.floorText.split('·').map((part, index) => (
              <React.Fragment key={index}>
                {index > 0 ? <FloorDot /> : null}
                <FloorText>{part.trim()}</FloorText>
              </React.Fragment>
            ))}
          </FloorRow>
        ) : null}
      </NameBlock>
      {cinema.summaryLines.length > 0 ? (
        <SummaryBox>
          <SummaryTitle>접근성 요약</SummaryTitle>
          {cinema.summaryLines.map((line, index) => (
            <SummaryLine key={index}>
              <Bullet>•</Bullet>
              <SummaryText>{keepWordsTogether(line)}</SummaryText>
            </SummaryLine>
          ))}
        </SummaryBox>
      ) : null}
      {cinema.heroImages.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 24,
            gap: 8,
          }}>
          {cinema.heroImages.map((image, index) => (
            <SccPressable
              key={`${image.url}-${index}`}
              elementName="cinema_pdp_hero_image"
              logParams={{image_index: index}}
              accessibilityRole="imagebutton"
              accessibilityLabel={image.caption ?? '영화관 사진'}
              onPress={() => openViewer(index)}>
              <HeroImageWrapper>
                <SccRemoteImage
                  imageUrl={image.url}
                  resizeMode="cover"
                  style={{width: HERO_IMAGE_SIZE, height: HERO_IMAGE_SIZE}}
                />
                {image.caption ? (
                  <CaptionLabel>
                    <Caption>{image.caption}</Caption>
                  </CaptionLabel>
                ) : null}
              </HeroImageWrapper>
            </SccPressable>
          ))}
        </ScrollView>
      ) : null}
    </Container>
  );
}

const Container = styled.View`
  background-color: ${color.white};
`;

const NameBlock = styled.View`
  padding: 12px 20px 20px 20px;
  gap: 4px;
`;

const PlaceName = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 20px;
  line-height: 28px;
  color: ${color.black};
`;

const FloorRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
`;

const FloorDot = styled.View`
  width: 2px;
  height: 2px;
  border-radius: 1px;
  background-color: ${color.gray60};
`;

const FloorText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 13px;
  line-height: 18px;
  color: ${color.gray60};
`;

const SummaryBox = styled.View`
  margin: 0 20px 20px 20px;
  padding: 16px;
  gap: 4px;
  border-radius: 4px;
  background-color: ${color.gray5};
`;

const SummaryTitle = styled.Text`
  padding-left: 4px;
  font-family: ${font.pretendardBold};
  font-size: 13px;
  line-height: 20px;
  color: ${color.cgvSummaryTitle};
`;

const SummaryLine = styled.View`
  flex-direction: row;
  padding-left: 8px;
`;

const Bullet = styled.Text`
  width: 14px;
  font-family: ${font.pretendardRegular};
  font-size: 15px;
  line-height: 24px;
  color: ${color.gray70};
`;

const SummaryText = styled.Text`
  flex: 1;
  font-family: ${font.pretendardRegular};
  font-size: 15px;
  line-height: 24px;
  color: ${color.gray70};
`;

const HeroImageWrapper = styled.View`
  width: ${HERO_IMAGE_SIZE}px;
  height: ${HERO_IMAGE_SIZE}px;
  border-radius: 8px;
  overflow: hidden;
`;

// Figma: 사진 위 우상단 반투명 라벨(top 12, right 8).
const CaptionLabel = styled.View`
  position: absolute;
  top: 12px;
  right: 8px;
  padding: 2px 8px;
  border-radius: 100px;
  background-color: ${color.blacka40};
`;

const Caption = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  color: ${color.white};
`;
