// Android Text 는 한글을 글자 단위로 줄바꿈해서 단어 중간에서 끊긴다(Figma 는 띄어쓰기 단위).
// RN 에 Android 용 word-break 옵션이 없어, 공백이 아닌 글자 사이에 WORD JOINER(U+2060, 폭 0)를 넣어
// 띄어쓰기에서만 줄바꿈되게 한다. 한 단어가 한 줄보다 길면 Android 가 알아서 끊는다.
// ponytail: CGV 화면 전용으로만 쓴다 — 전역 적용은 접근성 리더기·복사 텍스트 영향 확인 후.
export function keepWordsTogether(text: string): string {
  return text.replace(/(\S)(?=\S)/gu, '$1⁠');
}
