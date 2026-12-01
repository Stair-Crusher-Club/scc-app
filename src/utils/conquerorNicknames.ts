/**
 * 「함께 정복한 사람들」 닉네임 목록에서 내 닉네임을 맨 앞으로 옮긴다. 나머지 순서는 유지한다.
 * 닉네임은 DB 에서 unique(scc_user.nickname)라 문자열 일치로 충분하다.
 * 비로그인·비회원(myNickname 없음)이거나 목록에 없으면 원래 배열을 그대로 돌려준다.
 */
export function moveMyNicknameToFront(
  nicknames: string[],
  myNickname: string | null | undefined,
): string[] {
  if (!myNickname) {
    return nicknames;
  }
  const index = nicknames.indexOf(myNickname);
  if (index <= 0) {
    return nicknames;
  }
  return [
    myNickname,
    ...nicknames.slice(0, index),
    ...nicknames.slice(index + 1),
  ];
}
