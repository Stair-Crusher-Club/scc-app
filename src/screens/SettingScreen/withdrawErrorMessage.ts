import {AxiosError} from 'axios';

// 탈퇴 실패 시 axios 영어 기본 메시지(Network Error 등) 대신 한국어 안내를 돌려준다.
// null 이면 기존 showOnApiError 로 처리(서버 msg 등).
export function getWithdrawErrorMessage(error: unknown): string | null {
  if (!(error instanceof AxiosError)) {
    return null;
  }
  const status = error.response?.status;
  if (status === 401 || status === 403) {
    return '로그인이 만료됐어요. 다시 로그인한 뒤 탈퇴해 주세요.';
  }
  if (!error.response) {
    return '네트워크 연결을 확인한 뒤 다시 시도해 주세요.';
  }
  return null;
}
