# Kinetik mobile app

One Expo (React Native) app for iOS and Android: packages, SEO plans, quote request and contact. It is a private test
build and is in no store.

- **Prices** come from the site's `/offers.json`. Offline, the app shows the last prices it saw, or the copy of
  `../public/offers.json` built into it.
- **No accounts and no backend.** A quote opens the phone's mail app with the text filled in; the person sends it.
- **Payment is off** while `extra.testBuild` in `app.json` is not `false`.

## Where it is built

Nothing heavy runs on the owner's Mac.

|         | Where                                         | How                                     | Result                                                |
| ------- | --------------------------------------------- | --------------------------------------- | ----------------------------------------------------- |
| Checks  | Anywhere with Node 24                         | `npm ci && npm run check`               | lint, types, tests                                    |
| Android | Linux build machine (WSL)                     | `npm run android:test`                  | `artifacts/android/`: APK and screenshots             |
| iOS     | GitHub's Mac (`.github/workflows/mobile.yml`) | every pull request that touches the app | artifacts `kinetik-ios-app` and `kinetik-ios-screens` |

Both systems run the same flow, `.maestro/smoke.yaml`.

`android:test` needs the Android SDK, Java 17 or newer, KVM and [Maestro](https://github.com/mobile-dev-inc/maestro)
2.14.0. It uses the emulator `Pixel_Android17` (`AVD=` picks another) without changing it.

## On a real phone

- **Android:** `adb install -r artifacts/android/kinetik-test.apk`, over USB or `adb connect`. The APK is signed with the
  debug key: fine for testing, not for a store.
- **iPhone:** a simulator build does not install on a phone. Use Expo Go with a free Expo account (`npx expo login`, then
  `npx expo start`), or a signed build, which needs Apple Developer membership.

## Before a store release

Set `testBuild` to `false`, change the app name from "Kinetik Test", create a release signing key, and check the store
rules and privacy forms.
