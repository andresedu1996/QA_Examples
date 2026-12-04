
## Required authorized test configuration

Set these environment variables in your shell before running tests. `QA_WEB_BASE_URL` includes the application base path, if any, with no trailing route. Use a test-only APK and test account; never use production accounts or personal data. The runner reads environment variables directly (no automatic `.env` loading).

```powershell
$env:QA_WEB_BASE_URL = "http://localhost:3000/furgechat"
$env:QA_ANDROID_USERNAME = "your-test-user"
$env:QA_ANDROID_PASSWORD = "your-test-password"
```

Replace the example URL with your authorized test deployment. Use `npm ci` to install dependencies from the committed lockfile. Browser sessions are closed at suite teardown. APK distribution rights must be confirmed before sharing the bundled APK or test artifacts.

# Android Automation Setup

## Prerequisites

1. Start the Android Studio emulator.
2. Verify the emulator:

```powershell
adb devices
```

Expected device:

```text
emulator-5554    device
```

3. Place the APK here:

```text
Assets/furgechat.apk
```

Alternatively, set an absolute APK path for the current PowerShell session:

```powershell
$env:FURGECHAT_APK = "D:\full\path\to\furgechat.apk"
```

4. Start Appium in a separate terminal:

```powershell
appium
```

5. Install the project dependency if it is not already installed:

```powershell
npm install --save-dev webdriverio
```

## Run Android tests

```powershell
npx mocha tests/android/auth/login.test.js
npx mocha tests/android/auth/register.test.js
npx mocha tests/android/chat/chats.test.js
npx mocha tests/android/chat/newChat.test.js
```

Run all Android tests:

```powershell
npx mocha "tests/android/**/*.test.js"
```

## Fixed Android credentials

```text
Username: <AUTHORIZED_TEST_USERNAME>
Password: <AUTHORIZED_TEST_PASSWORD>
```

## Recipient

The new-chat test currently uses `Bob`, configured in:

```text
utils/mobileTestData.js
```

Change only that value if the installed APK exposes a different seeded recipient.

## Locator note

The Android page objects use multiple locator fallbacks because Flutter may expose controls through accessibility descriptions instead of stable Android resource IDs. If one screen differs, use Appium Inspector and update the locator array for that element rather than changing the tests.
