import dayjs from 'dayjs';
import React from 'react';

import {CinemaNoteDto} from '@/generated-sources/openapi';

import {FieldCommentBox} from '../components/AccessibilityInfoComponents';

/** 회색 코멘트 박스(작성자·날짜) — PDP FieldCommentBox 재사용. */
export default function CinemaNotes({notes}: {notes: CinemaNoteDto[]}) {
  return (
    <>
      {notes.map((note, index) => (
        <FieldCommentBox
          key={index}
          comment={note.text}
          userName={note.author ?? undefined}
          createdAt={
            note.date ? {value: dayjs(note.date).valueOf()} : undefined
          }
        />
      ))}
    </>
  );
}
