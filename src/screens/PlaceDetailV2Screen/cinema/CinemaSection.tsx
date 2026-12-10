import React from 'react';
import styled from 'styled-components/native';

import {CinemaSectionDto} from '@/generated-sources/openapi';

import {
  InfoRowsContainer,
  PhotoRow,
} from '../components/AccessibilityInfoComponents';
import CinemaInfoRow from './CinemaInfoRow';
import CinemaNotes from './CinemaNotes';
import CinemaSectionHeader from './CinemaSectionHeader';

// Figma 495:1044 「작성예시 구조」 섹션 — 제목·날짜 / 사진 / 키-값 행 / 회색 코멘트 박스. PDP 접근성 탭 부품 재사용.
export default function CinemaSection({section}: {section: CinemaSectionDto}) {
  return (
    <Container>
      <CinemaSectionHeader
        title={section.title}
        updatedDate={section.updatedDate}
      />
      <PhotoRow images={section.images.map(img => ({imageUrl: img.url}))} />
      {section.rows.length > 0 ? (
        <InfoRowsContainer>
          {section.rows.map((row, index) => (
            <CinemaInfoRow key={index} label={row.label} value={row.value} />
          ))}
        </InfoRowsContainer>
      ) : null}
      <CinemaNotes notes={section.notes} />
    </Container>
  );
}

const Container = styled.View`
  gap: 16px;
`;
