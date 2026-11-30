import React, {useState} from 'react';
import {Dimensions, LayoutChangeEvent} from 'react-native';
import styled from 'styled-components/native';

import AngleBracketDownIcon from '@/assets/icon/ic_angle_bracket_down.svg';
import AngleBracketUpIcon from '@/assets/icon/ic_angle_bracket_up.svg';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';

import {toDistrictChipLabel} from '../districtFilter';

const COLUMNS = 4;
const HORIZONTAL_PADDING = 20;
const CHIP_GAP = 8;
const CHIP_WIDTH =
  (Dimensions.get('window').width -
    HORIZONTAL_PADDING * 2 -
    CHIP_GAP * (COLUMNS - 1)) /
  COLUMNS;

// Figma 288:6887(펼침) / 322:8446(접힘) — 지도뷰 자치구 칩. selected=null 은 `전체`.
export default function DistrictFilterChips({
  districts,
  selected,
  onSelect,
  onLayout,
}: {
  districts: string[];
  selected: string | null;
  onSelect: (district: string | null) => void;
  onLayout: (e: LayoutChangeEvent) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const options: (string | null)[] = [null, ...districts];
  const visibleOptions = isExpanded ? options : [selected];

  return (
    <Container onLayout={onLayout}>
      <ChipGrid>
        {visibleOptions.map(district => {
          const isSelected = district === selected;
          return (
            <SccPressable
              key={district ?? 'all'}
              elementName="place_list_detail_district_chip"
              logParams={{district: district ?? 'all'}}
              accessibilityRole="button"
              accessibilityState={{selected: isSelected}}
              onPress={() => onSelect(district)}>
              <Chip $isSelected={isSelected}>
                <ChipText $isSelected={isSelected}>
                  {district ? toDistrictChipLabel(district) : '전체'}
                </ChipText>
              </Chip>
            </SccPressable>
          );
        })}
        {isExpanded ? null : (
          <ToggleButton onPress={() => setIsExpanded(true)} label="펼치기" />
        )}
      </ChipGrid>
      {isExpanded ? (
        <ToggleButton onPress={() => setIsExpanded(false)} label="접기" />
      ) : null}
    </Container>
  );
}

function ToggleButton({
  label,
  onPress,
}: {
  label: '접기' | '펼치기';
  onPress: () => void;
}) {
  return (
    <SccPressable
      elementName="place_list_detail_district_fold_toggle"
      logParams={{action: label}}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}>
      <ToggleRow>
        <ToggleText>{label}</ToggleText>
        {label === '접기' ? (
          <AngleBracketUpIcon width={12} height={12} color={color.gray50v2} />
        ) : (
          <AngleBracketDownIcon width={12} height={12} color={color.gray50v2} />
        )}
      </ToggleRow>
    </SccPressable>
  );
}

const Container = styled.View`
  padding: 12px ${HORIZONTAL_PADDING}px;
  gap: 12px;
  background-color: ${color.gray10v2};
`;

const ChipGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: ${CHIP_GAP}px;
`;

const Chip = styled.View<{$isSelected: boolean}>`
  width: ${CHIP_WIDTH}px;
  height: 36px;
  border-radius: 8px;
  align-items: center;
  justify-content: center;
  border-width: 1px;
  border-color: ${({$isSelected}) =>
    $isSelected ? color.brand40 : color.gray20v2};
  background-color: ${({$isSelected}) =>
    $isSelected ? color.brand40 : color.white};
`;

const ChipText = styled.Text<{$isSelected: boolean}>`
  font-size: 14px;
  font-family: ${({$isSelected}) =>
    $isSelected ? font.pretendardSemibold : font.pretendardRegular};
  letter-spacing: -0.28px;
  color: ${({$isSelected}) => ($isSelected ? color.white : color.gray70v2)};
`;

const ToggleRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 2px;
  padding-horizontal: 8px;
`;

const ToggleText = styled.Text`
  font-size: 13px;
  font-family: ${font.pretendardRegular};
  line-height: 18px;
  color: ${color.gray50v2};
`;
