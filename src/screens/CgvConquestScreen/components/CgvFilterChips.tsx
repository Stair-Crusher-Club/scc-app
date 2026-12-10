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
export default function CgvFilterChips({
  filter,
  onChange,
  seatPositions,
  districts,
}: {
  filter: CgvConquestFilter;
  onChange: (filter: CgvConquestFilter) => void;
  /** 목록에 실제 있는 휠체어석 위치(칩 후보). */
  seatPositions: CinemaSeatPositionDto[];
  /** 목록 장소들의 자치구(칩 후보). */
  districts: string[];
}) {
  const [openRow, setOpenRow] = useState<'seat' | 'district' | null>(null);
  const toggleRow = (row: 'seat' | 'district') =>
    setOpenRow(prev => (prev === row ? null : row));
  return (
    <Container>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{paddingHorizontal: 20, gap: 6}}>
        <Chip
          elementName="cgv_conquest_filter_reset"
          activeOpacity={0.7}
          $active={false}
          onPress={() => {
            setOpenRow(null);
            onChange(EMPTY_CGV_CONQUEST_FILTER);
          }}>
          <FilterIcon width={16} height={16} color={color.gray80v2} />
          <ChipText $active={false}>필터</ChipText>
        </Chip>
        <Chip
          elementName="cgv_conquest_filter_distance"
          activeOpacity={0.7}
          $active={filter.sortByDistance}
          accessibilityState={{selected: filter.sortByDistance}}
          onPress={() =>
            onChange({...filter, sortByDistance: !filter.sortByDistance})
          }>
          <ChipText $active={filter.sortByDistance}>가까운순</ChipText>
          <AngleBracketDownIcon
            width={16}
            height={16}
            color={filter.sortByDistance ? color.brandColor : color.gray90v2}
          />
        </Chip>
        <Chip
          elementName="cgv_conquest_filter_seat_position"
          activeOpacity={0.7}
          $active={filter.seatPosition != null}
          accessibilityState={{expanded: openRow === 'seat'}}
          onPress={() => toggleRow('seat')}>
          <ChipText $active={filter.seatPosition != null}>
            {filter.seatPosition != null
              ? CINEMA_SEAT_POSITION_LABEL[filter.seatPosition]
              : '휠체어석 위치'}
          </ChipText>
        </Chip>
        <Chip
          elementName="cgv_conquest_filter_easy_access"
          activeOpacity={0.7}
          $active={filter.easyAccess}
          accessibilityState={{selected: filter.easyAccess}}
          onPress={() => onChange({...filter, easyAccess: !filter.easyAccess})}>
          <ChipText $active={filter.easyAccess}>접근 쉬움</ChipText>
        </Chip>
        <Chip
          elementName="cgv_conquest_filter_district"
          activeOpacity={0.7}
          $active={filter.district != null}
          accessibilityState={{expanded: openRow === 'district'}}
          onPress={() => toggleRow('district')}>
          <ChipText $active={filter.district != null}>
            {filter.district ?? '지역'}
          </ChipText>
        </Chip>
      </ScrollView>
      {openRow === 'district' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingHorizontal: 20, gap: 6}}>
          {districts.map(district => {
            const active = filter.district === district;
            return (
              <Chip
                key={district}
                elementName="cgv_conquest_filter_district_option"
                logParams={{district}}
                activeOpacity={0.7}
                $active={active}
                accessibilityState={{selected: active}}
                onPress={() =>
                  onChange({...filter, district: active ? null : district})
                }>
                <ChipText $active={active}>{district}</ChipText>
              </Chip>
            );
          })}
        </ScrollView>
      ) : null}
      {openRow === 'seat' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingHorizontal: 20, gap: 6}}>
          {seatPositions.map(position => {
            const active = filter.seatPosition === position;
            return (
              <Chip
                key={position}
                elementName="cgv_conquest_filter_seat_position_option"
                logParams={{seat_position: position}}
                activeOpacity={0.7}
                $active={active}
                accessibilityState={{selected: active}}
                onPress={() =>
                  onChange({...filter, seatPosition: active ? null : position})
                }>
                <ChipText $active={active}>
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

const Container = styled.View`
  background-color: ${color.gray5};
  padding-vertical: 10px;
  gap: 8px;
`;

const Chip = styled(SccTouchableOpacity)<{$active: boolean}>`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  border-radius: 56px;
  border-width: 1px;
  height: 36px;
  padding-horizontal: 12px;
  min-width: 56px;
  gap: 2px;
  background-color: ${({$active}) =>
    $active ? color.chipActiveBg : color.white};
  border-color: ${({$active}) => ($active ? color.brandColor : color.gray19)};
`;

const ChipText = styled.Text<{$active: boolean}>`
  font-family: ${font.pretendardMedium};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.28px;
  color: ${({$active}) => ($active ? color.brandColor : color.gray90v2)};
`;
