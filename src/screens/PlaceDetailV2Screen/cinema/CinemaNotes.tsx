import dayjs from 'dayjs';
import React from 'react';
import styled from 'styled-components/native';

import {color} from '@/constant/color';
import {font} from '@/constant/font';
import {CinemaNoteDto} from '@/generated-sources/openapi';
import {keepWordsTogether} from '@/utils/keepWordsTogether';

/**
 * 회색 코멘트 박스(작성자·날짜) — Figma 495:1044. 작성자·날짜가 없으면 그 줄을 숨긴다(Figma 596:3784).
 * PDP 공용 FieldCommentBox 와 작성자 굵기(SemiBold)·날짜 색(gray50)·자간이 달라 영화관 전용으로 둔다(공용 화면 영향 X).
 */
export default function CinemaNotes({notes}: {notes: CinemaNoteDto[]}) {
  return (
    <>
      {notes.map((note, index) => (
        <Box key={index}>
          <CommentText>{keepWordsTogether(note.text)}</CommentText>
          {note.author || note.date ? (
            <MetaRow>
              {note.author ? <Author>{note.author}</Author> : null}
              {note.date ? (
                <DateText>{dayjs(note.date).format('YYYY.MM.DD')}</DateText>
              ) : null}
            </MetaRow>
          ) : null}
        </Box>
      ))}
    </>
  );
}

const Box = styled.View`
  background-color: ${color.gray5};
  border-radius: 12px;
  padding: 12px;
  gap: 6px;
`;

const CommentText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 14px;
  line-height: 22px;
  color: ${color.gray80};
`;

const MetaRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const Author = styled.Text`
  font-family: ${font.pretendardSemibold};
  font-size: 12px;
  line-height: 16px;
  color: ${color.brand50};
`;

const DateText = styled.Text`
  font-family: ${font.pretendardRegular};
  font-size: 12px;
  line-height: 16px;
  color: ${color.gray50};
`;
