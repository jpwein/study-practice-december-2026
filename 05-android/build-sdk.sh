#!/usr/bin/env bash
# Альтернативная сборка простых Views-проектов без Gradle.
# Требует JDK 17, Android SDK 35 и Build-Tools 35.0.0.
set -euo pipefail
[[ $# == 1 ]] || { echo "Usage: $0 01-first-launch|02-own-project"; exit 1; }
case "$1" in
    01-first-launch) package=ru.practice.firstlaunch ;;
    02-own-project) package=ru.practice.calculator ;;
    *) echo "Unknown project: $1"; exit 1 ;;
esac
root="$(cd "$(dirname "$0")" && pwd)"
app="$root/$1/app"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
: "${sdk:?Set ANDROID_HOME or ANDROID_SDK_ROOT}"
tools="$sdk/build-tools/35.0.0"
api="$sdk/platforms/android-35/android.jar"
jdk="${JAVA_HOME:?Set JAVA_HOME}"
output="$app/build/manual"
mkdir -p "$output/gen" "$output/classes" "$output/dex"

# Gradle внедряет package и uses-sdk в manifest; для независимой сборки делаем это в копии.
sed "s|<manifest |<manifest package=\"$package\" |;s|    <application|    <uses-sdk android:minSdkVersion=\"23\" android:targetSdkVersion=\"34\" />\n    <application|" \
    "$app/src/main/AndroidManifest.xml" > "$output/AndroidManifest.xml"

"$tools/aapt2" compile --dir "$app/src/main/res" -o "$output/resources.zip"
"$tools/aapt2" link -I "$api" --manifest "$output/AndroidManifest.xml" \
    --java "$output/gen" --version-code 1 --version-name 1.0 -o "$output/base.apk" "$output/resources.zip"
echo "OK: resources linked"
mapfile -d '' sources < <(find "$app/src/main/java" "$output/gen" -name '*.java' -print0)
"$jdk/bin/javac" -encoding UTF-8 --release 17 -classpath "$api" -d "$output/classes" "${sources[@]}"
echo "OK: Java sources compiled"
mapfile -d '' classes < <(find "$output/classes" -name '*.class' -print0)
"$tools/d8" --lib "$api" --min-api 23 --output "$output/dex" "${classes[@]}"
echo "OK: DEX generated"
cp "$output/base.apk" "$output/unsigned.apk"
(cd "$output/dex" && zip -q "$output/unsigned.apk" classes*.dex)
"$tools/zipalign" -f 4 "$output/unsigned.apk" "$output/aligned.apk"
if [[ ! -f "$output/debug.keystore" ]]; then
    "$jdk/bin/keytool" -genkeypair -keystore "$output/debug.keystore" -storepass android \
        -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 3650 \
        -dname "CN=Android Debug,O=Android,C=US" -noprompt >/dev/null 2>&1
fi
"$tools/apksigner" sign --ks "$output/debug.keystore" --ks-pass pass:android --key-pass pass:android \
    --out "$output/app-debug.apk" "$output/aligned.apk"
"$tools/apksigner" verify --verbose "$output/app-debug.apk"
"$tools/aapt" dump badging "$output/app-debug.apk" | grep -E '^(package:|sdkVersion:|targetSdkVersion:|launchable-activity:)'
echo "APK ready: $output/app-debug.apk"
