import React, {useState} from 'react';
import styled from 'styled-components/native';

import AngleBracketDownIcon from '@/assets/icon/ic_angle_bracket_down.svg';
import AngleBracketUpIcon from '@/assets/icon/ic_angle_bracket_up.svg';
import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {PlaceListConquerorsDto} from '@/generated-sources/openapi';
import {useMyNicknameFirst} from '@/hooks/useMyNicknameFirst';
import {keepWordsTogether} from '@/utils/keepWordsTogether';

// Figma 412:8375(최종본) 「함께 정복한 사람들」 폴딩 박스 — 제목 행(가운데, chevron 24) + 닉네임 문단. 접힘 = 제목 행만.
export default function ConquerorsFoldingBox({
  conquerors,
  isCgvConquest = false,
}: {
  conquerors: PlaceListConquerorsDto;
  /** CGV 정복 화면(Figma 541:163): 닉네임 가운데 정렬 + 16/26 #24262B 자간 -0.32, 접히면 제목 행만(하단 32 제거).
   * 저장리스트 상세는 기존 그대로. */
  isCgvConquest?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const nicknames = useMyNicknameFirst(conquerors.nicknames);
  return (
    <Container $noBottomPadding={isCgvConquest && !isExpanded}>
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
        <Nicknames $isCgvConquest={isCgvConquest}>
          {isCgvConquest
            ? // Figma 541:3: 가운뎃점은 앞 닉네임에 붙어 줄 끝에 남는다(NBSP).
              keepWordsTogether(nicknames.join('\u00a0· '))
            : nicknames.join(' · ')}
        </Nicknames>
      ) : null}
    </Container>
  );
}

// 배경 #E3E4E8(gray20v2) — 사용자 지정(2026-12-01).
const Container = styled.View<{$noBottomPadding: boolean}>`
  padding: 8px 24px ${({$noBottomPadding}) => ($noBottomPadding ? 0 : 32)}px
    24px;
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

const Nicknames = styled.Text<{$isCgvConquest: boolean}>`
  font-family: ${font.pretendardRegular};
  ${({$isCgvConquest}) =>
    $isCgvConquest
      ? `text-align: center;
  font-size: 16px;
  line-height: 26px;
  letter-spacing: -0.32px;
  color: ${color.gray80v2};`
      : `text-align: left;
  font-size: 14px;
  line-height: 25.2px;
  color: ${color.conquestBody};`}
`;
