import {describe, expect, it} from '@jest/globals';
import {AxiosError} from 'axios';

import {getWithdrawErrorMessage} from './withdrawErrorMessage';

function axiosError(status?: number) {
  const error = new AxiosError('x');
  if (status !== undefined) {
    error.response = {status} as AxiosError['response'];
  }
  return error;
}

describe('getWithdrawErrorMessage', () => {
  it('401/403 은 재로그인 안내', () => {
    expect(getWithdrawErrorMessage(axiosError(401))).toContain('로그인');
    expect(getWithdrawErrorMessage(axiosError(403))).toContain('로그인');
  });
  it('응답 없음은 네트워크 안내', () => {
    expect(getWithdrawErrorMessage(axiosError())).toContain('네트워크');
  });
  it('그 외 상태는 null (기존 처리)', () => {
    expect(getWithdrawErrorMessage(axiosError(500))).toBeNull();
  });
});
