import React from 'react';
import {LayoutChangeEvent, ScrollView} from 'react-native';
import styled from 'styled-components/native';

import SccRemoteImage from '@/components/SccRemoteImage';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {CinemaAccessibilityDto} from '@/generated-sources/openapi';
import useNavigation from '@/navigation/useNavigation';

const HERO_IMAGE_WIDTH = 240;
const HERO_IMAGE_HEIGHT = 180;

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
        <PlaceName>{placeName}</PlaceName>
        {cinema.floorText ? <FloorText>{cinema.floorText}</FloorText> : null}
      </NameBlock>
      {cinema.summaryLines.length > 0 ? (
        <SummaryBox>
          <SummaryTitle>접근성 요약</SummaryTitle>
          {cinema.summaryLines.map((line, index) => (
            <SummaryLine key={index}>
              <Bullet>•</Bullet>
              <SummaryText>{line}</SummaryText>
            </SummaryLine>
          ))}
        </SummaryBox>
      ) : null}
      {cinema.heroImages.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingHorizontal: 20, gap: 8}}>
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
                  style={{width: HERO_IMAGE_WIDTH, height: HERO_IMAGE_HEIGHT}}
                />
              </HeroImageWrapper>
              {image.caption ? <Caption>{image.caption}</Caption> : null}
            </SccPressable>
          ))}
        </ScrollView>
      ) : null}
    </Container>
  );
}

const Container = styled.View`
  padding-top: 12px;
  padding-bottom: 24px;
  gap: 20px;
  background-color: ${color.white};
`;

const NameBlock = styled.View`
  padding-horizontal: 20px;
  gap: 4px;
`;

const PlaceName = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 20px;
  line-height: 28px;
  letter-spacing: -0.4px;
  color: ${color.black};
`;

const FloorText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 13px;
  line-height: 18px;
  letter-spacing: -0.26px;
  color: ${color.gray60};
`;

const SummaryBox = styled.View`
  margin-horizontal: 20px;
  padding: 16px;
  gap: 6px;
  border-radius: 12px;
  background-color: ${color.gray5};
`;

const SummaryTitle = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 15px;
  line-height: 22px;
  letter-spacing: -0.3px;
  color: ${color.gray90};
`;

const SummaryLine = styled.View`
  flex-direction: row;
  gap: 6px;
`;

const Bullet = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 14px;
  line-height: 22px;
  color: ${color.gray70};
`;

const SummaryText = styled.Text`
  flex: 1;
  font-family: ${font.pretendardRegular};
  font-size: 14px;
  line-height: 22px;
  letter-spacing: -0.28px;
  color: ${color.gray70};
`;

const HeroImageWrapper = styled.View`
  width: ${HERO_IMAGE_WIDTH}px;
  height: ${HERO_IMAGE_HEIGHT}px;
  border-radius: 8px;
  overflow: hidden;
`;

const Caption = styled.Text`
  margin-top: 6px;
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.24px;
  color: ${color.gray50};
`;
