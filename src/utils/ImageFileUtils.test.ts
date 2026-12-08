import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';

import type {DefaultApi} from '@/generated-sources/openapi';
import Logger from '@/logging/Logger';
import ImageFileUtils, {
  UploadCancelledError,
  UploadTooLargeError,
} from '@/utils/ImageFileUtils';

const mockCompress = jest.fn<(uri: string) => Promise<string>>();
const mockGetFileSize = jest.fn<(uri: string) => Promise<string>>();
jest.mock('react-native-compressor', () => ({
  Image: {compress: (uri: string) => mockCompress(uri)},
  getFileSize: (uri: string) => mockGetFileSize(uri),
}));
jest.mock('@/logging/Logger', () => ({
  __esModule: true,
  default: {
    logError: jest.fn(),
    logUploadImage: jest.fn(),
    logUploadImageFailed: jest.fn(),
    logUploadImageProgress: jest.fn(),
  },
}));

/** RN XMLHttpRequest 대역 — send 가 불리면 [mockSend] 가 응답을 정한다. */
class FakeXhr {
  status = 0;
  responseText = '';
  method = '';
  url = '';
  aborted = false;
  body: unknown;
  upload: {onprogress?: (e: Partial<ProgressEvent>) => void} = {};
  onload?: () => void;
  onloadend?: () => void;
  onabort?: () => void;
  onerror?: () => void;
  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }
  send(body: unknown) {
    this.body = body;
    mockSend(this);
  }
  abort() {
    this.aborted = true;
    this.onabort?.();
    this.onloadend?.();
  }
  respond(status: number, responseText = '') {
    this.status = status;
    this.responseText = responseText;
    this.onload?.();
    this.onloadend?.();
  }
  progress(loaded: number, total: number) {
    this.upload.onprogress?.({lengthComputable: true, loaded, total});
  }
}
/** RN FormData 대역 — append 순서 그대로 파트를 남긴다(S3 는 file 이 마지막이어야 한다). */
type Part = {name: string; value: unknown};
class FakeFormData {
  parts: Part[] = [];
  append(name: string, value: unknown) {
    this.parts.push({name, value});
  }
}
const partsOf = (xhr: FakeXhr) => (xhr.body as FakeFormData).parts;
const mockSend = jest.fn<(xhr: FakeXhr) => void>();
const xhrs = () => mockSend.mock.calls.map(c => c[0]);
/** 다음 틱에 100% progress 후 204 로 끝나는 업로드 */
const respondOk = (xhr: FakeXhr) =>
  setTimeout(() => {
    xhr.progress(1024, 1024);
    xhr.respond(204);
  }, 0);
/** progress·응답 없이 매달리는 업로드 */
const hang = () => {};

const form = {
  url: 'https://bucket.s3.ap-northeast-2.amazonaws.com/',
  fields: {
    key: '20261201000000_ABC.jpeg',
    'Content-Type': 'image/jpeg',
    policy: 'P',
    'x-amz-signature': 'S',
  },
  imageUrl:
    'https://bucket.s3.ap-northeast-2.amazonaws.com/20261201000000_ABC.jpeg',
  expireAt: {value: 0},
};
const api = {
  getImageUploadUrlsV2Post: () => Promise.resolve({data: [form]}),
} as unknown as DefaultApi;
const images = [{uri: 'file:///photo.heic', width: 3024, height: 4032}];
/** FormData 의 file 파트 uri 목록 */
const uploadedUris = () =>
  xhrs().map(
    x => (partsOf(x).find(p => p.name === 'file')?.value as {uri: string}).uri,
  );

beforeEach(() => {
  jest.useFakeTimers();
  Object.assign(global, {XMLHttpRequest: FakeXhr, FormData: FakeFormData});
  mockSend.mockImplementation(respondOk);
  mockGetFileSize.mockResolvedValue('1024');
  mockCompress.mockReturnValue(new Promise<string>(() => {})); // 압축이 영원히 멈춤
});

afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
});

describe('ImageFileUtils.uploadImages 멈춤 대응', () => {
  it('사진 0장이면 서버에 presigned 요청을 보내지 않고 빈 목록을 돌려준다', async () => {
    const getUrls = jest.fn(() => Promise.resolve({data: []}));
    const zeroApi = {
      getImageUploadUrlsV2Post: getUrls,
    } as unknown as DefaultApi;

    await expect(ImageFileUtils.uploadImages(zeroApi, [])).resolves.toEqual([]);
    expect(getUrls).not.toHaveBeenCalled();
    expect(mockSend).not.toHaveBeenCalled();
    expect(Logger.logUploadImageFailed).not.toHaveBeenCalled();
  });

  it('압축이 멈추면 5초 뒤 원본으로 올리고, 멈춤을 Crashlytics 에 보고한다', async () => {
    const result = ImageFileUtils.uploadImages(api, images);
    await jest.advanceTimersByTimeAsync(5_000);
    await jest.advanceTimersByTimeAsync(1); // 응답

    await expect(result).resolves.toEqual([form.imageUrl]);
    expect(uploadedUris()).toEqual(['file:///photo.heic']);
    expect(String((Logger.logError as jest.Mock).mock.calls[0][0])).toContain(
      'stalled at compress',
    );
  });

  it('사용자가 취소하면 재시도 없이 UploadCancelledError 로 끝나고, 멈춘 단계를 남긴다', async () => {
    const controller = new AbortController();
    const result = ImageFileUtils.uploadImages(
      api,
      images,
      undefined,
      undefined,
      controller.signal,
    );
    await jest.advanceTimersByTimeAsync(2_000); // 압축 timeout(5초) 전에 취소
    controller.abort();

    await expect(result).rejects.toBeInstanceOf(UploadCancelledError);
    expect(uploadedUris()).toEqual([]);
    expect(Logger.logUploadImageFailed).toHaveBeenCalledWith(
      expect.objectContaining({errorType: 'cancelled', step: 'compress'}),
    );
  });

  it('presigned POST 폼 필드를 모두 넣고 파일을 마지막 필드로, 파일은 JS 로 읽지 않고 uri 로 POST 한다', async () => {
    mockCompress.mockResolvedValue('file:///cache/compressed.jpg');
    const result = ImageFileUtils.uploadImages(api, images);
    await jest.advanceTimersByTimeAsync(1);

    await expect(result).resolves.toEqual([form.imageUrl]);
    const [xhr] = xhrs();
    expect(xhr.method).toBe('POST');
    expect(xhr.url).toBe(form.url);
    const parts = partsOf(xhr);
    expect(parts.map(p => p.name)).toEqual([
      ...Object.keys(form.fields),
      'file',
    ]);
    expect(parts.at(-1)?.value).toEqual(
      expect.objectContaining({
        uri: 'file:///cache/compressed.jpg',
        type: 'image/jpeg',
      }),
    );
    expect(Logger.logUploadImage).toHaveBeenCalledWith(
      expect.objectContaining({size_mb_of_image_0: 0}),
    );
  });

  it('30MB 를 넘는 파일은 올리지 않고 UploadTooLargeError 로 끝낸다(재시도 없음)', async () => {
    mockCompress.mockResolvedValue('file:///cache/huge.jpg');
    mockGetFileSize.mockResolvedValue(String(31 * 1024 * 1024));
    const result = ImageFileUtils.uploadImages(api, images);
    const settled = result.catch((e: unknown) => e);
    await jest.advanceTimersByTimeAsync(2_000);

    expect(await settled).toBeInstanceOf(UploadTooLargeError);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('S3 가 EntityTooLarge 로 거부하면 재시도 없이 UploadTooLargeError 로 끝낸다', async () => {
    mockCompress.mockResolvedValue('file:///cache/compressed.jpg');
    mockGetFileSize.mockRejectedValue(new Error('no size'));
    mockSend.mockImplementation(xhr =>
      setTimeout(() => xhr.respond(400, '<Code>EntityTooLarge</Code>'), 0),
    );
    const result = ImageFileUtils.uploadImages(api, images);
    const settled = result.catch((e: unknown) => e);
    await jest.advanceTimersByTimeAsync(2_000);

    expect(await settled).toBeInstanceOf(UploadTooLargeError);
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it('S3 가 4xx 를 돌려주면 성공으로 넘기지 않고 http_error 로 남긴다', async () => {
    mockCompress.mockResolvedValue('file:///cache/compressed.jpg');
    mockSend.mockImplementation(xhr => setTimeout(() => xhr.respond(403), 0));
    const result = ImageFileUtils.uploadImages(api, images);
    const settled = result.catch((e: unknown) => e);
    await jest.advanceTimersByTimeAsync(1_000 + 10); // 재시도 대기 포함

    expect(String(await settled)).toContain('HTTP 403');
    expect(mockSend).toHaveBeenCalledTimes(2);
    expect(Logger.logUploadImageFailed).toHaveBeenCalledWith(
      expect.objectContaining({
        errorType: 'http_error',
        httpStatus: 403,
        step: 's3_upload',
      }),
    );
  });

  it('S3 전송이 progress 없이 멈춘 채 취소되면 업로드도 abort 하고 step 은 s3_upload 로 남는다', async () => {
    mockCompress.mockResolvedValue('file:///cache/compressed.jpg');
    mockSend.mockImplementation(hang);
    const controller = new AbortController();
    const result = ImageFileUtils.uploadImages(
      api,
      images,
      undefined,
      undefined,
      controller.signal,
    );
    await jest.advanceTimersByTimeAsync(5_000);
    controller.abort();

    await expect(result).rejects.toBeInstanceOf(UploadCancelledError);
    expect(xhrs()[0].aborted).toBe(true);
    expect(Logger.logUploadImageFailed).toHaveBeenCalledWith(
      expect.objectContaining({errorType: 'cancelled', step: 's3_upload'}),
    );
  });

  it('S3 전송이 진행 없이 30초 멈추면 끊고 1회 재시도하고, 멈춘 구간을 heartbeat·요약값으로 남긴다', async () => {
    mockCompress.mockResolvedValue('file:///cache/compressed.jpg');
    // 첫 시도는 progress 없이 매달리고(TCP 가 끊긴 채 복구 안 되는 상황), 재시도는 응답한다
    mockSend.mockImplementationOnce(hang);
    const result = ImageFileUtils.uploadImages(api, images);
    await jest.advanceTimersByTimeAsync(30_000 + 1_000 + 1);

    await expect(result).resolves.toEqual([form.imageUrl]);
    expect(mockSend).toHaveBeenCalledTimes(2);
    expect(xhrs()[0].aborted).toBe(true);
    expect(Logger.logUploadImage).toHaveBeenCalledWith(
      expect.objectContaining({
        s3_retries: 1,
        max_no_progress_millis: 30_000,
        max_no_progress_at_pct: 0,
        max_no_progress_image_index: 0,
      }),
    );
    const beats = (Logger.logUploadImageProgress as jest.Mock).mock.calls.map(
      c => c[0] as Record<string, unknown>,
    );
    expect(beats).toContainEqual(
      expect.objectContaining({
        step: 's3_upload',
        attempt: 1,
        bytes_sent: 0,
        millis_since_progress: 29_000,
      }),
    );
    expect(beats).toContainEqual(
      expect.objectContaining({step: 'retry_wait', attempt: 1}),
    );
    // 끝나면 heartbeat 도 멈춘다
    const count = beats.length;
    await jest.advanceTimersByTimeAsync(5_000);
    expect(Logger.logUploadImageProgress).toHaveBeenCalledTimes(count);
  });

  it('전송 도중 40% 에서 멈추면 멈춘 지점을 40% 로 남긴다', async () => {
    mockCompress.mockResolvedValue('file:///cache/compressed.jpg');
    mockSend.mockImplementationOnce(xhr => {
      setTimeout(() => xhr.progress(400, 1000), 2_000);
    });
    const result = ImageFileUtils.uploadImages(api, images);
    await jest.advanceTimersByTimeAsync(30_000 + 1_000 + 1);

    await expect(result).resolves.toEqual([form.imageUrl]);
    expect(Logger.logUploadImage).toHaveBeenCalledWith(
      expect.objectContaining({
        max_no_progress_millis: 28_000,
        max_no_progress_at_pct: 40,
        max_first_progress_millis: 2_000,
      }),
    );
  });
});
