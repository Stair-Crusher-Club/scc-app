import React, {useState} from 'react';
import styled from 'styled-components/native';

import AngleBracketDownIcon from '@/assets/icon/ic_angle_bracket_down.svg';
import AngleBracketUpIcon from '@/assets/icon/ic_angle_bracket_up.svg';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {PlaceListConquerorsDto} from '@/generated-sources/openapi';
import {useMyNicknameFirst} from '@/hooks/useMyNicknameFirst';

// Figma 412:8375(최종본) 「함께 정복한 사람들」 폴딩 박스 — 제목 행(가운데, chevron 24) + 닉네임 문단. 접힘 = 제목 행만.
export default function ConquerorsFoldingBox({
  conquerors,
  isNicknamesCentered = false,
}: {
  conquerors: PlaceListConquerorsDto;
  /** 닉네임 문단 가운데 정렬(CGV 정복 화면 Figma 541:3). 저장리스트 상세는 기존대로 왼쪽. */
  isNicknamesCentered?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const nicknames = useMyNicknameFirst(conquerors.nicknames);
  return (
    <Container>
      <SccPressable
        elementName="place_list_detail_conquerors_toggle"
        accessibilityRole="button"
        accessibilityState={{expanded: isExpanded}}
        onPress={() => setIsExpanded(prev => !prev)}>
        <TitleRow>
          <Title>함께 정복한 사람들</Title>
          {isExpanded ? (
            <AngleBracketUpIcon
              width={24}
              height={24}
              color={color.conquestTitle}
            />
          ) : (
            <AngleBracketDownIcon
              width={24}
              height={24}
              color={color.conquestTitle}
            />
          )}
        </TitleRow>
      </SccPressable>
      {isExpanded ? (
        <Nicknames $centered={isNicknamesCentered}>
          {nicknames.join(' · ')}
        </Nicknames>
      ) : null}
    </Container>
  );
}

// 배경 #E3E4E8(gray20v2) — 사용자 지정(2026-12-01).
const Container = styled.View`
  padding: 8px 24px 32px 24px;
  gap: 8px;
  background-color: ${color.gray20v2};
`;

const TitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 20px 0 12px 0;
  gap: 6px;
`;

const Title = styled.Text`
  font-size: 20px;
  font-family: ${font.pretendardBold};
  line-height: 23.9px;
  color: ${color.conquestTitle};
`;

const Nicknames = styled.Text<{$centered: boolean}>`
  text-align: ${({$centered}) => ($centered ? 'center' : 'left')};
  font-size: 14px;
  font-family: ${font.pretendardRegular};
  line-height: 25.2px;
  color: ${color.conquestBody};
`;
