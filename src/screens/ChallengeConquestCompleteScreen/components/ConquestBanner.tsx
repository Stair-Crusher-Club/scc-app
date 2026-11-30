import React, {useState} from 'react';
import {Image} from 'react-native';
import Svg, {Rect, Text as SvgText, TSpan} from 'react-native-svg';
import styled from 'styled-components/native';

import {SccPressable} from '@/components/SccPressable';
import {color} from '@/constant/color';
import {font} from '@/constant/font';

// Figma 322:7577 배너(350x112). Figma 좌표는 배너 바깥 기준인데 RN absolute 자식은
// border(2px) 안쪽 기준이라 모든 좌표에서 BORDER 를 뺀다.
const BANNER_HEIGHT = 112;
const BORDER = 2;
const HEADLINE_LEFT = 18 - BORDER;
const HEADLINE_FONT_SIZE = 22;
const HEADLINE_LINE_HEIGHT = 27.5;
// 첫 줄 baseline. 계산값 46(top 22 + (lh-fs)/2 + ascent 0.95fs)에서 에뮬레이터 실측 글리프 top 이
// Figma(26)보다 2.6 낮아 그만큼 올린다.
const HEADLINE_FIRST_BASELINE = 43.4 - BORDER;
// Figma stroke 2.5 OUTSIDE — svg 는 stroke 가 중앙 정렬이라 2배 굵기 stroke 레이어 위에 fill 레이어를 겹친다.
const HEADLINE_OUTLINE_OFFSET = 2.5;
const HEADLINE_OUTLINE_WIDTH = HEADLINE_OUTLINE_OFFSET * 2;
// `N명` 밑줄 — Android react-native-svg 는 TSpan textDecoration 을 그리지 않아 Rect 로 그린다.
// Figma 322:7577 export 실측: 밑줄 코어 y 45.33~46.33(배너 바깥 기준), 텍스트 시작 x 부터 `N명` 폭만큼.
const UNDERLINE_TOP = 45.3 - BORDER;
const UNDERLINE_THICKNESS = 1;

// 탭 → 정복자 닉네임 바텀시트.
export default function ConquestBanner({
  displayName,
  participantCount,
  onPress,
}: {
  displayName: string;
  participantCount: number;
  onPress: () => void;
}) {
  // `N명` 폭은 같은 폰트의 숨은 RN Text 로 잰다(svg 와 같은 Paint 로 측정된다).
  const [countWidth, setCountWidth] = useState(0);
  const countText = `${participantCount}명`;

  const renderHeadline = (layer: 'outline' | 'fill') => {
    const isOutline = layer === 'outline';
    const baseFill = isOutline ? color.brand30 : color.white;
    const underlineInset = isOutline ? HEADLINE_OUTLINE_OFFSET : 0;
    return (
      <>
        {countWidth > 0 ? (
          <Rect
            x={HEADLINE_LEFT - underlineInset}
            y={UNDERLINE_TOP - underlineInset}
            width={countWidth + underlineInset * 2}
            height={UNDERLINE_THICKNESS + underlineInset * 2}
            rx={underlineInset}
            fill={isOutline ? color.brand30 : color.conquestYellow}
          />
        ) : null}
        <SvgText
          x={HEADLINE_LEFT}
          y={HEADLINE_FIRST_BASELINE}
          fontFamily={font.pretendardBold}
          fontSize={HEADLINE_FONT_SIZE}
          fill={baseFill}
          stroke={isOutline ? color.brand30 : undefined}
          strokeWidth={isOutline ? HEADLINE_OUTLINE_WIDTH : undefined}
          strokeLinejoin="round">
          <TSpan fill={isOutline ? baseFill : color.conquestYellow}>
            {countText}
          </TSpan>
          <TSpan>과 함께</TSpan>
          <TSpan x={HEADLINE_LEFT} dy={HEADLINE_LINE_HEIGHT}>
            {`${displayName} 정복 완료!`}
          </TSpan>
        </SvgText>
      </>
    );
  };

  return (
    <SccPressable
      elementName="challenge_conquest_complete_banner"
      accessibilityRole="button"
      accessibilityLabel={`${participantCount}명과 함께 ${displayName} 정복 완료! 정복자 닉네임 보기`}
      onPress={onPress}>
      <Container>
        <Image
          source={require('@/assets/img/img_conquest_banner_store.png')}
          style={{
            position: 'absolute',
            left: 222 - BORDER,
            top: -4 - BORDER,
            width: 120,
            height: 120,
          }}
        />
        <Image
          source={require('@/assets/img/img_conquest_banner_willy.png')}
          style={{
            position: 'absolute',
            left: 296 - BORDER,
            top: 58 - BORDER,
            width: 52,
            height: 52,
          }}
        />
        <CountMeasurer
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          onLayout={e => setCountWidth(e.nativeEvent.layout.width)}>
          {countText}
        </CountMeasurer>
        <Svg
          width="100%"
          height={BANNER_HEIGHT}
          style={{position: 'absolute', left: 0, top: 0}}>
          {renderHeadline('outline')}
          {renderHeadline('fill')}
        </Svg>
        <Caption numberOfLines={1}>
          {`${participantCount}명을 누르면 정복자 닉네임을 볼 수 있어요 ›`}
        </Caption>
      </Container>
    </SccPressable>
  );
}

const Container = styled.View`
  height: ${BANNER_HEIGHT}px;
  border-width: ${BORDER}px;
  border-color: ${color.black};
  background-color: ${color.conquestSkyBg};
  overflow: hidden;
`;

const CountMeasurer = styled.Text`
  position: absolute;
  left: 0;
  top: 0;
  opacity: 0;
  font-family: ${font.pretendardBold};
  font-size: ${HEADLINE_FONT_SIZE}px;
`;

const Caption = styled.Text`
  position: absolute;
  left: ${18 - BORDER}px;
  top: ${86 - BORDER}px;
  font-size: 11px;
  font-family: ${font.pretendardMedium};
  line-height: 13.1px;
  color: ${color.brand30};
`;
