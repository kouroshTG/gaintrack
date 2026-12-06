#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SDK="$ROOT/.android-sdk"

export ANDROID_HOME="$SDK"
export ANDROID_SDK_ROOT="$SDK"
export GRADLE_USER_HOME="$ROOT/.gradle-home"
LAN_IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
export EXPO_PUBLIC_API_URL="${EXPO_PUBLIC_API_URL:-http://${LAN_IP:-127.0.0.1}:8001/api/v1}"

cd "$ROOT/frontend/android"

if ! grep -q 'ext.ndkVersion' build.gradle; then
  sed -i '1i ext.ndkVersion = "28.2.13676358"' build.gradle
fi

./gradlew assembleRelease --no-daemon --console=plain
