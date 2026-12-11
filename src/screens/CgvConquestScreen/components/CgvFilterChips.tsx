import React, {useState} from 'react';
import {ScrollView} from 'react-native';
import styled from 'styled-components/native';

import AngleBracketDownIcon from '@/assets/icon/ic_angle_bracket_down.svg';
import FilterIcon from '@/assets/icon/ic_filter.svg';
import {SccTouchableOpacity} from '@/components/SccTouchableOpacity';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {CinemaSeatPositionDto} from '@/generated-sources/openapi';
import {CINEMA_SEAT_POSITION_LABEL} from '@/screens/PlaceDetailV2Screen/cinema/cinemaSeatPosition';

import {
  CgvConquestFilter,
  EMPTY_CGV_CONQUEST_FILTER,
} from '../cgvConquestFilter';

// Figma 541:229 필터 칩 — 치수는 저장리스트 FilterBar 칩과 같다. 동작은 클라이언트 필터(최소 구현).
// '필터' = 전체 해제, '휠체어석 위치'·'지역'(541:234) = 아래 줄에 선택 칩을 펼친다(한 번에 한 줄).
// variant 'map' = 지도 모드 칩 행(Figma 477:7708): 흰 배경, 칩 30·글자 13, 좌우 12.
export default function CgvFilterChips({
  filter,
  onChange,
  seatPositions,
  districts,
  variant = 'list',
}: {
  filter: CgvConquestFilter;
  onChange: (filter: CgvConquestFilter) => void;
  /** 목록에 실제 있는 휠체어석 위치(칩 후보). */
  seatPositions: CinemaSeatPositionDto[];
  /** 목록 장소들의 자치구(칩 후보). */
  districts: string[];
  variant?: 'list' | 'map';
}) {
  const isMap = variant === 'map';
  const scrollContentStyle = {paddingHorizontal: isMap ? 12 : 20, gap: 6};
  const [openRow, setOpenRow] = useState<'seat' | 'district' | null>(null);
  const toggleRow = (row: 'seat' | 'district') =>
    setOpenRow(prev => (prev === row ? null : row));
  return (
    <Container $isMap={isMap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={scrollContentStyle}>
        <Chip
          elementName="cgv_conquest_filter_reset"
          activeOpacity={0.7}
          $isMap={isMap}
          $active={false}
          onPress={() => {
            setOpenRow(null);
            onChange(EMPTY_CGV_CONQUEST_FILTER);
          }}>
          <FilterIcon width={16} height={16} color={color.gray80v2} />
          <ChipText $isMap={isMap} $active={false}>
            필터
          </ChipText>
        </Chip>
        <Chip
          elementName="cgv_conquest_filter_distance"
          activeOpacity={0.7}
          $isMap={isMap}
          $active={filter.sortByDistance}
          accessibilityState={{selected: filter.sortByDistance}}
          onPress={() =>
            onChange({...filter, sortByDistance: !filter.sortByDistance})
          }>
          <ChipText $isMap={isMap} $active={filter.sortByDistance}>
            가까운순
          </ChipText>
          <AngleBracketDownIcon
            width={isMap ? 12 : 16}
            height={isMap ? 12 : 16}
            color={
              filter.sortByDistance
                ? color.brandColor
                : isMap
                  ? color.gray80v2
                  : color.gray90v2
            }
          />
        </Chip>
        <Chip
          elementName="cgv_conquest_filter_seat_position"
          activeOpacity={0.7}
          $isMap={isMap}
          $active={filter.seatPosition != null}
          accessibilityState={{expanded: openRow === 'seat'}}
          onPress={() => toggleRow('seat')}>
          <ChipText $isMap={isMap} $active={filter.seatPosition != null}>
            {filter.seatPosition != null
              ? CINEMA_SEAT_POSITION_LABEL[filter.seatPosition]
              : '휠체어석 위치'}
          </ChipText>
        </Chip>
        <Chip
          elementName="cgv_conquest_filter_easy_access"
          activeOpacity={0.7}
          $isMap={isMap}
          $active={filter.easyAccess}
          accessibilityState={{selected: filter.easyAccess}}
          onPress={() => onChange({...filter, easyAccess: !filter.easyAccess})}>
          <ChipText $isMap={isMap} $active={filter.easyAccess}>
            접근 쉬움
          </ChipText>
        </Chip>
        <Chip
          elementName="cgv_conquest_filter_district"
          activeOpacity={0.7}
          $isMap={isMap}
          $active={filter.district != null}
          accessibilityState={{expanded: openRow === 'district'}}
          onPress={() => toggleRow('district')}>
          <ChipText $isMap={isMap} $active={filter.district != null}>
            {filter.district ?? '지역'}
          </ChipText>
        </Chip>
      </ScrollView>
      {openRow === 'district' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={scrollContentStyle}>
          {districts.map(district => {
            const active = filter.district === district;
            return (
              <Chip
                key={district}
                elementName="cgv_conquest_filter_district_option"
                logParams={{district}}
                activeOpacity={0.7}
                $isMap={isMap}
                $active={active}
                accessibilityState={{selected: active}}
                onPress={() =>
                  onChange({...filter, district: active ? null : district})
                }>
                <ChipText $isMap={isMap} $active={active}>
                  {district}
                </ChipText>
              </Chip>
            );
          })}
        </ScrollView>
      ) : null}
      {openRow === 'seat' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={scrollContentStyle}>
          {seatPositions.map(position => {
            const active = filter.seatPosition === position;
            return (
              <Chip
                key={position}
                elementName="cgv_conquest_filter_seat_position_option"
                logParams={{seat_position: position}}
                activeOpacity={0.7}
                $isMap={isMap}
                $active={active}
                accessibilityState={{selected: active}}
                onPress={() =>
                  onChange({...filter, seatPosition: active ? null : position})
                }>
                <ChipText $isMap={isMap} $active={active}>
                  {CINEMA_SEAT_POSITION_LABEL[position]}
                </ChipText>
              </Chip>
            );
          })}
        </ScrollView>
      ) : null}
    </Container>
  );
}

const Container = styled.View<{$isMap: boolean}>`
  background-color: ${({$isMap}) => ($isMap ? color.white : color.gray5)};
  padding-top: ${({$isMap}) => ($isMap ? 4 : 10)}px;
  padding-bottom: 10px;
  gap: 8px;
`;

const Chip = styled(SccTouchableOpacity)<{$active: boolean; $isMap: boolean}>`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  border-radius: 56px;
  border-width: 1px;
  height: ${({$isMap}) => ($isMap ? 30 : 36)}px;
  padding-horizontal: ${({$isMap}) => ($isMap ? 13 : 12)}px;
  min-width: 56px;
  gap: ${({$isMap}) => ($isMap ? 4 : 2)}px;
  background-color: ${({$active}) =>
    $active ? color.chipActiveBg : color.white};
  border-color: ${({$active}) => ($active ? color.brandColor : color.gray19)};
`;

const ChipText = styled.Text<{$active: boolean; $isMap: boolean}>`
  font-family: ${font.pretendardMedium};
  font-size: ${({$isMap}) => ($isMap ? 13 : 14)}px;
  line-height: ${({$isMap}) => ($isMap ? 19.5 : 20)}px;
  letter-spacing: ${({$isMap}) => ($isMap ? 0 : -0.28)}px;
  color: ${({$active, $isMap}) =>
    $active ? color.brandColor : $isMap ? color.gray80v2 : color.gray90v2};
`;
