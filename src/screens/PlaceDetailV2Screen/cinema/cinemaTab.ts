import {CinemaTabDto} from '@/generated-sources/openapi';

export type CinemaDetailTab = 'home' | CinemaTabDto | 'crusher';

/** 탭 바 순서·라벨 (Figma 495:1005). */
export const CINEMA_DETAIL_TABS: {value: CinemaDetailTab; label: string}[] = [
  {value: 'home', label: '홈'},
  {value: 'ARRIVAL', label: '도착'},
  {value: 'TICKETING', label: '매표·팝콘'},
  {value: 'SCREEN', label: '상영관'},
  {value: 'RESTROOM', label: '화장실'},
  {value: 'crusher', label: '정복자'},
];

export const CINEMA_TAB_LABEL: Record<CinemaTabDto, string> = {
  ARRIVAL: '도착',
  TICKETING: '매표·팝콘',
  SCREEN: '상영관',
  RESTROOM: '화장실',
};

/** yyyy-MM-dd → yyyy.MM.dd (PDP 날짜 표기와 같게). */
export function formatCinemaDate(date: string | null | undefined): string {
  return date ? date.replace(/-/g, '.') : '';
}
