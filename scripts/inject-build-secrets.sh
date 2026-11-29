#!/usr/bin/env bash
# CI 전용: scc-frontend-build-configurations 의 비밀 자리표시자(__FROM_CI_SECRET__)를
# GitHub Actions secrets 로 채운다. 2026-11 침해 대응으로 설정 레포에서 평문 비밀을 뺐다.
#
# 사용: scripts/inject-build-secrets.sh <그룹>...   (그룹에 필요한 env 는 이 step 의 env: 로만 넘긴다)
#   ota       HOT_UPDATER_S3_ACCESS_KEY_ID, HOT_UPDATER_S3_SECRET_ACCESS_KEY → {production,sandbox}/.env.hot-updater
#   firebase  FIREBASE_CLI_TOKEN          → {production,sandbox}/{android,ios}.json 의 firebase_cli_token
#   appstore  APPSTORE_CONNECT_API_KEY_P8 → appstore-key.json 의 key
#
# Android 업로드 키스토어 비번은 파일에 넣지 않는다 — .env 에 넣으면 react-native-config 가
# BuildConfig(=APK)와 웹 번들에 그대로 싣는다. 빌드 step 의 env 로 MYAPP_UPLOAD_*_PASSWORD 를
# 넘기면 android/app/build.gradle 이 그걸 먼저 읽는다.
#
# web:build(webpack) 를 도는 job 에서는 쓰지 말 것 — 설정 파일 값이 웹 번들에 들어갈 수 있다.
set -euo pipefail

C=subprojects/scc-frontend-build-configurations

need() {
  for v; do
    if [ -z "${!v:-}" ]; then
      echo "::error::GitHub secret $v 가 비어 있다 (scc-app 레포 Settings → Secrets)."
      exit 1
    fi
  done
}

set_json() { # 파일 키 값 — 값은 argv 가 아니라 env 로 넘긴다
  K="$2" V="$3" python3 -c 'import json,os,sys
p = sys.argv[1]
d = json.load(open(p))
d[os.environ["K"]] = os.environ["V"]
json.dump(d, open(p, "w"), indent=2, ensure_ascii=False)' "$1"
}

for group in "$@"; do
  case "$group" in
    ota)
      need HOT_UPDATER_S3_ACCESS_KEY_ID HOT_UPDATER_S3_SECRET_ACCESS_KEY
      files=("$C/production/.env.hot-updater" "$C/sandbox/.env.hot-updater")
      for f in "${files[@]}"; do
        # ponytail: sed 치환 — AWS 키 문자는 [A-Za-z0-9/+] 라 구분자 | 와 & 가 안 나온다.
        sed -i.bak \
          -e "s|^HOT_UPDATER_S3_ACCESS_KEY_ID=.*|HOT_UPDATER_S3_ACCESS_KEY_ID=$HOT_UPDATER_S3_ACCESS_KEY_ID|" \
          -e "s|^HOT_UPDATER_S3_SECRET_ACCESS_KEY=.*|HOT_UPDATER_S3_SECRET_ACCESS_KEY=$HOT_UPDATER_S3_SECRET_ACCESS_KEY|" \
          "$f"
        rm -f "$f.bak"
      done
      ;;
    firebase)
      need FIREBASE_CLI_TOKEN
      files=("$C/production/android.json" "$C/production/ios.json" "$C/sandbox/android.json" "$C/sandbox/ios.json")
      for f in "${files[@]}"; do set_json "$f" firebase_cli_token "$FIREBASE_CLI_TOKEN"; done
      ;;
    appstore)
      need APPSTORE_CONNECT_API_KEY_P8
      files=("$C/appstore-key.json")
      set_json "${files[0]}" key "$APPSTORE_CONNECT_API_KEY_P8"
      ;;
    *)
      echo "::error::알 수 없는 그룹: $group (ota|firebase|appstore)"
      exit 1
      ;;
  esac
  # 키 이름이 바뀌었는데 이 스크립트를 안 고쳤으면 자리표시자가 남는다 → 배포 전에 멈춘다.
  if grep -l '__FROM_CI_SECRET__' "${files[@]}"; then
    echo "::error::$group 주입 후에도 자리표시자가 남았다 (위 파일)."
    exit 1
  fi
done
echo "injected: $*"
