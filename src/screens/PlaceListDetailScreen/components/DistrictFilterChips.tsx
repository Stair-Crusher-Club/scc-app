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
const CHIP_HEIGHT = 34;
const CHIP_WIDTH =
  (Dimensions.get('window').width -
    HORIZONTAL_PADDING * 2 -
    CHIP_GAP * (COLUMNS - 1)) /
  COLUMNS;

// Figma 288:7105(펼침) / 322:8476(접힘) — 지도뷰 자치구 칩. selected=null 은 `전체`.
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
      {/* 접기/펼치기는 별도 행이 아니라 그리드의 다음 칸이다 (Figma 288:7105 / 322:8476). */}
      <SccPressable
        elementName="place_list_detail_district_fold_toggle"
        logParams={{action: isExpanded ? 'collapse' : 'expand'}}
        accessibilityRole="button"
        accessibilityState={{expanded: isExpanded}}
        onPress={() => setIsExpanded(prev => !prev)}>
        <ToggleCell>
          <ToggleText>{isExpanded ? '접기' : '펼치기'}</ToggleText>
          {isExpanded ? (
            <AngleBracketUpIcon
              width={12}
              height={12}
              color={color.conquestMuted}
            />
          ) : (
            <AngleBracketDownIcon
              width={12}
              height={12}
              color={color.conquestMuted}
            />
          )}
        </ToggleCell>
      </SccPressable>
    </Container>
  );
}

const Container = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: ${CHIP_GAP}px;
  padding: 12px ${HORIZONTAL_PADDING}px;
  background-color: ${color.gray15v2};
`;

const Chip = styled.View<{$isSelected: boolean}>`
  width: ${CHIP_WIDTH}px;
  height: ${CHIP_HEIGHT}px;
  border-radius: 8px;
  align-items: center;
  justify-content: center;
  background-color: ${({$isSelected}) =>
    $isSelected ? color.brand40 : color.white};
`;

const ChipText = styled.Text<{$isSelected: boolean}>`
  font-size: 13px;
  font-family: ${({$isSelected}) =>
    $isSelected ? font.pretendardSemibold : font.pretendardMedium};
  line-height: 15.5px;
  color: ${({$isSelected}) => ($isSelected ? color.white : color.gray80v2)};
`;

const ToggleCell = styled.View`
  width: ${CHIP_WIDTH}px;
  height: ${CHIP_HEIGHT}px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 2px;
`;

const ToggleText = styled.Text`
  font-size: 13px;
  font-family: ${font.pretendardSemibold};
  line-height: 15.5px;
  color: ${color.conquestMuted};
`;
