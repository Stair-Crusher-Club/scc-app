import React, {useState} from 'react';
import {ScrollView} from 'react-native';
import styled from 'styled-components/native';

import SccRemoteImage from '@/components/SccRemoteImage';
import {SccPressable} from '@/components/SccPressable';
import {SccTouchableOpacity} from '@/components/SccTouchableOpacity';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {
  CinemaScreenDto,
  CinemaSeatPositionDto,
} from '@/generated-sources/openapi';
import useNavigation from '@/navigation/useNavigation';
import {keepWordsTogether} from '@/utils/keepWordsTogether';

import CinemaNotes from './CinemaNotes';
import CinemaSectionHeader from './CinemaSectionHeader';
import {
  CINEMA_SEAT_POSITION_LABEL,
  CINEMA_SEAT_POSITION_TONE,
  groupScreensBySeatPosition,
} from './cinemaSeatPosition';

const SEAT_PHOTO_HEIGHT = 116;

// Figma 495:1773 「상영관별 휠체어석」 — 위치 그룹별 상영관 칩 + 그룹마다 선택된 관 카드.
export default function CinemaScreenSeats({
  screens,
}: {
  screens: CinemaScreenDto[];
}) {
  const navigation = useNavigation();
  const groups = groupScreensBySeatPosition(screens);
  // 그룹별 선택 관 이름. 없으면 그룹 첫 관.
  const [selected, setSelected] = useState<
    Partial<Record<CinemaSeatPositionDto, string>>
  >({});

  if (groups.length === 0) {
    return null;
  }
  const latestDate = screens
    .map(s => s.updatedDate)
    .filter((d): d is string => !!d)
    .sort()
    .pop();

  return (
    <Container>
      <CinemaSectionHeader title="상영관별 휠체어석" updatedDate={latestDate} />
      <Groups>
        {groups.map(group => {
          const label = CINEMA_SEAT_POSITION_LABEL[group.seatPosition];
          const tone = CINEMA_SEAT_POSITION_TONE[group.seatPosition];
          const current =
            group.screens.find(s => s.name === selected[group.seatPosition]) ??
            group.screens[0];
          return (
            <Group key={group.seatPosition}>
              <GroupLabel style={{color: tone.text}}>{label}</GroupLabel>
              <ChipRow>
                {group.screens.map(screen => {
                  const active = screen.name === current.name;
                  return (
                    <Chip
                      key={screen.name}
                      elementName="cinema_pdp_screen_chip"
                      logParams={{seat_position: group.seatPosition}}
                      activeOpacity={0.7}
                      $active={active}
                      accessibilityState={{selected: active}}
                      onPress={() =>
                        setSelected(prev => ({
                          ...prev,
                          [group.seatPosition]: screen.name,
                        }))
                      }>
                      <ChipText $active={active}>{screen.name}</ChipText>
                    </Chip>
                  );
                })}
              </ChipRow>
              <ScreenCard>
                <ScreenTitleBlock>
                  <ScreenTitleRow>
                    <ScreenTitle>
                      {current.floor
                        ? `${current.name} (${current.floor})`
                        : current.name}
                    </ScreenTitle>
                    <Badge style={{backgroundColor: tone.background}}>
                      <BadgeText style={{color: tone.text}}>{label}</BadgeText>
                    </Badge>
                  </ScreenTitleRow>
                  <SeatText>{keepWordsTogether(current.seatText)}</SeatText>
                </ScreenTitleBlock>
                {current.images.length === 1 ? (
                  // 사진 1장이면 카드 폭 × 316:184 틀(Figma 596:3778 IMAX 좌석 배치), contain + 어두운 배경.
                  <SccPressable
                    elementName="cinema_pdp_screen_photo"
                    logParams={{image_index: 0}}
                    accessibilityRole="imagebutton"
                    accessibilityLabel={
                      current.images[0].caption ?? '상영관 사진'
                    }
                    onPress={() =>
                      navigation.navigate('ImageZoomViewer', {
                        imageUrls: [current.images[0].url],
                        index: 0,
                        types: [current.images[0].caption ?? ''],
                      })
                    }>
                    <PhotoItem>
                      {/* 틀 높이를 먼저 확정한다. 높이 미지정(자동 높이)이면 원본 크기를 알기 전 뷰가 임시로
                          거대한 높이(실측 886x142171px)로 깔리고, Android Glide 가 그 크기로 디코딩하다
                          OutOfMemoryError → 회색 빈 상자(E2E B4). */}
                      <SinglePhotoFrame>
                        <SccRemoteImage
                          imageUrl={current.images[0].url}
                          resizeMode="contain"
                          wrapperBackgroundColor={null}
                          style={{height: '100%'}}
                        />
                      </SinglePhotoFrame>
                      {current.images[0].caption ? (
                        <PhotoCaption>
                          {keepWordsTogether(current.images[0].caption)}
                        </PhotoCaption>
                      ) : null}
                    </PhotoItem>
                  </SccPressable>
                ) : current.images.length > 1 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{gap: 8}}>
                    {current.images.map((image, index) => (
                      <SccPressable
                        key={`${image.url}-${index}`}
                        elementName="cinema_pdp_screen_photo"
                        logParams={{image_index: index}}
                        accessibilityRole="imagebutton"
                        accessibilityLabel={image.caption ?? '상영관 사진'}
                        onPress={() =>
                          navigation.navigate('ImageZoomViewer', {
                            imageUrls: current.images.map(img => img.url),
                            index,
                            types: current.images.map(img => img.caption ?? ''),
                          })
                        }>
                        <PhotoItem>
                          <PhotoWrapper>
                            <SccRemoteImage
                              imageUrl={image.url}
                              resizeMode="cover"
                              fixedHeight={SEAT_PHOTO_HEIGHT}
                            />
                          </PhotoWrapper>
                          {image.caption ? (
                            <PhotoCaption>
                              {keepWordsTogether(image.caption)}
                            </PhotoCaption>
                          ) : null}
                        </PhotoItem>
                      </SccPressable>
                    ))}
                  </ScrollView>
                ) : null}
                <CinemaNotes notes={current.notes} />
              </ScreenCard>
            </Group>
          );
        })}
      </Groups>
    </Container>
  );
}

const Container = styled.View`
  gap: 16px;
`;

const Groups = styled.View`
  gap: 24px;
`;

const Group = styled.View`
  gap: 12px;
`;

const GroupLabel = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 12px;
  line-height: 16px;
`;

const ChipRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
`;

const Chip = styled(SccTouchableOpacity)<{$active: boolean}>`
  padding: 8px 14px;
  border-radius: 100px;
  border-width: 1px;
  align-items: center;
  justify-content: center;
  background-color: ${({$active}) => ($active ? color.brand5 : color.white)};
  border-color: ${({$active}) => ($active ? color.brand40 : color.gray20)};
`;

const ChipText = styled.Text<{$active: boolean}>`
  font-family: ${font.pretendardMedium};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.28px;
  color: ${({$active}) => ($active ? color.brand50 : color.black)};
`;

const ScreenCard = styled.View`
  padding: 16px;
  gap: 16px;
  border-radius: 12px;
  border-width: 1px;
  border-color: ${color.gray20};
  background-color: ${color.white};
`;

const ScreenTitleBlock = styled.View`
  gap: 4px;
`;

const ScreenTitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const ScreenTitle = styled.Text`
  flex-shrink: 1;
  font-family: ${font.pretendardSemibold};
  font-size: 18px;
  line-height: 26px;
  color: ${color.gray90};
`;

const Badge = styled.View`
  padding: 2px 6px;
  border-radius: 4px;
`;

const BadgeText = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 11px;
  line-height: 16px;
`;

const SeatText = styled.Text`
  font-family: ${font.pretendardMedium};
  font-size: 14px;
  line-height: 20px;
  color: ${color.gray50};
`;

const PhotoItem = styled.View`
  gap: 6px;
`;

const PhotoWrapper = styled.View`
  border-radius: 8px;
  overflow: hidden;
`;

const SinglePhotoFrame = styled.View`
  aspect-ratio: ${316 / 184};
  border-radius: 8px;
  overflow: hidden;
  background-color: ${color.cinemaSeatMapBg};
`;

const PhotoCaption = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  color: ${color.gray50};
`;
