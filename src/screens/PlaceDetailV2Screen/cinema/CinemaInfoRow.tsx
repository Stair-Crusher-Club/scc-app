import React from 'react';
import styled from 'styled-components/native';

import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {keepWordsTogether} from '@/utils/keepWordsTogether';

// 영화관 키-값 행. 공용 InfoRow 는 값이 길면(25~40자) 줄바꿈 없이 화면 밖으로 넘쳐서, 영화관 전용으로
// 라벨 고정폭 + 값 줄바꿈·오른쪽 정렬로 둔다. 글자 스타일은 공용 InfoRow 와 같다.
export default function CinemaInfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <Row>
      <Label>{keepWordsTogether(label)}</Label>
      <Value>{keepWordsTogether(value)}</Value>
    </Row>
  );
}

const Row = styled.View`
  flex-direction: row;
  align-items: flex-start;
  gap: 16px;
`;

const Label = styled.Text`
  width: 112px;
  padding-top: 3px;
  font-family: ${font.pretendardMedium};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.28px;
  color: ${color.gray50};
`;

const Value = styled.Text`
  flex: 1;
  text-align: right;
  font-family: ${font.pretendardMedium};
  font-size: 16px;
  line-height: 26px;
  letter-spacing: -0.32px;
  color: ${color.gray90};
`;
