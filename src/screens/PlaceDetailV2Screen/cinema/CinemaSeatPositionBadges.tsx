import React from 'react';
import styled from 'styled-components/native';

import {font} from '@/constant/font';
import {CinemaSeatPositionDto} from '@/generated-sources/openapi';

import {
  CINEMA_SEAT_POSITION_LABEL,
  CINEMA_SEAT_POSITION_TONE,
} from './cinemaSeatPosition';

/** 영화관 이름 위에 보여 주는 휠체어석 위치 칩. 맨 뒷줄·맨 앞줄만, 둘 다 있으면 둘 다. */
export const CINEMA_BADGE_SEAT_POSITIONS: CinemaSeatPositionDto[] = [
  'BACKMOST',
  'FRONTMOST',
];

export function getCinemaBadgeSeatPositions(
  seatPositions: readonly CinemaSeatPositionDto[],
): CinemaSeatPositionDto[] {
  return CINEMA_BADGE_SEAT_POSITIONS.filter(position =>
    seatPositions.includes(position),
  );
}

// Figma 지도 카드(677:2321)·목록 카드(541:236)·상세 상단(489:547) — 상영관 탭 배지(592:2852)와 같은 모양.
export default function CinemaSeatPositionBadges({
  seatPositions,
}: {
  seatPositions: readonly CinemaSeatPositionDto[];
}) {
  const positions = getCinemaBadgeSeatPositions(seatPositions);
  if (positions.length === 0) {
    return null;
  }
  return (
    <Row>
      {positions.map(position => {
        const tone = CINEMA_SEAT_POSITION_TONE[position];
        return (
          <Badge key={position} style={{backgroundColor: tone.background}}>
            <BadgeText style={{color: tone.text}}>
              {CINEMA_SEAT_POSITION_LABEL[position]}
            </BadgeText>
          </Badge>
        );
      })}
    </Row>
  );
}

const Row = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 4px;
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
