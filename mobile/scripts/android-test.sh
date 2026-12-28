#!/usr/bin/env bash
# Builds the test APK, runs the smoke flow on a headless emulator and leaves the APK and screenshots in artifacts/.
# Meant for the Linux build machine (WSL), not for the Mac. Needs the Android SDK, Java 17+, KVM and Maestro.
set -euo pipefail
cd "$(dirname "$0")/.."

export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
AVD="${AVD:-Pixel_Android17}"
PORT="${EMULATOR_PORT:-5580}"
SERIAL="emulator-$PORT"
ADB="$ANDROID_HOME/platform-tools/adb"
MAESTRO="${MAESTRO:-$HOME/.maestro/bin/maestro}"
OUT="$PWD/artifacts/android"

rm -rf "$OUT"
mkdir -p "$OUT"

npx expo prebuild --platform android --clean --no-install
# x86_64 for the emulator, arm64-v8a for real phones.
(cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64 --console=plain)
cp android/app/build/outputs/apk/release/app-release.apk "$OUT/kinetik-test.apk"

"$ANDROID_HOME/emulator/emulator" -avd "$AVD" -port "$PORT" -read-only -no-window -no-audio -no-boot-anim -no-snapshot \
  -gpu swiftshader_indirect >"$OUT/emulator.log" 2>&1 &
EMULATOR_PID=$!
trap '"$ADB" -s "$SERIAL" emu kill >/dev/null 2>&1 || true; wait "$EMULATOR_PID" 2>/dev/null || true' EXIT

timeout 300 "$ADB" -s "$SERIAL" wait-for-device
for _ in $(seq 150); do
  [ "$("$ADB" -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break
  sleep 2
done
[ "$("$ADB" -s "$SERIAL" shell getprop sys.boot_completed | tr -d '\r')" = 1 ] || { echo "emulator did not start" >&2; exit 1; }

"$ADB" -s "$SERIAL" install -r "$OUT/kinetik-test.apk"
MAESTRO_CLI_NO_ANALYTICS=1 "$MAESTRO" --device "$SERIAL" test --test-output-dir "$OUT/screens" .maestro/smoke.yaml
echo "APK and screenshots: $OUT"
