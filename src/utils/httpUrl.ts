/**
 * 서버에서 내려온(= 사용자가 저장한) URL 로 이동하기 전 검사. http/https 만 허용한다.
 * javascript:, data: 등은 우리 origin 에서 실행되거나 피싱에 쓰일 수 있다.
 */
export function isHttpUrl(url: string | null | undefined): url is string {
  return typeof url === 'string' && /^https?:\/\/[^\s/?#]/i.test(url.trim());
}
