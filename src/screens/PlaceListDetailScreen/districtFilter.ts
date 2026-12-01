/** 자치구 칩 라벨: 3글자 이상이면 끝 `구` 를 뗀다 (`종로구`→`종로`, `중구`→`중구`). */
export function toDistrictChipLabel(district: string): string {
  return district.length >= 3 && district.endsWith('구')
    ? district.slice(0, -1)
    : district;
}

/** 주소를 공백으로 나눈 토큰 중 하나가 자치구명과 같으면 그 자치구 장소다. */
export function isAddressInDistrict(
  address: string | null | undefined,
  district: string,
): boolean {
  return (address ?? '').split(/\s+/).includes(district);
}
