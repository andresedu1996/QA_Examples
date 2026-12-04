
## Required authorized test configuration

Set these environment variables in your shell before running tests. `QA_WEB_BASE_URL` includes the application base path, if any, with no trailing route. Use a test-only APK and test account; never use production accounts or personal data. The runner reads environment variables directly (no automatic `.env` loading).

```powershell
$env:QA_WEB_BASE_URL = "http://localhost:3000/furgechat"
$env:QA_ANDROID_USERNAME = "your-test-user"
$env:QA_ANDROID_PASSWORD = "your-test-password"
```

Replace the example URL with your authorized test deployment. Use `npm ci` to install dependencies from the committed lockfile. Browser sessions are closed at suite teardown. APK distribution rights must be confirmed before sharing the bundled APK or test artifacts.

# QA Assessment Automation

This project contains automated tests for the FurGeChat web application and Android application.

## Test coverage

### Web

- User registration
- User login
- Print visible chats from the Chats page
- Create a new chat and send: `Hey user! This is done for assessment`

### Android

- Login with the configured test-account credentials
- Register a new account using email and password
- Print the visible chats from **All Messages Dashboard**
- Create a new direct message and send multiple messages

Android administrator credentials:

```text
Username: <AUTHORIZED_TEST_USERNAME>
Password: <AUTHORIZED_TEST_PASSWORD>
```

---

## Project structure

```text
QA_Assessment/
├── Assets/
│   └── furgechat.apk
├── config/
│   ├── mobile.config.js
│   └── web.config.js
├── pages/
│   ├── android/
│   └── web/
├── tests/
│   ├── android/
│   │   ├── auth/
│   │   ├── chat/
│   │   └── debug/
│   └── web/
│       ├── auth/
│       └── chat/
├── utils/
└── package.json
```

The files under `tests/android/debug/` are manual UI-discovery utilities and are not part of the normal automated suite.

---

## Prerequisites

Install the following software before running the tests:

- Node.js and npm
- Google Chrome
- Java JDK
- Android Studio
- Android SDK Platform Tools
- An Android emulator
- Appium with the UiAutomator2 driver

Verify the main commands:

```powershell
node --version
npm --version
java -version
adb version
appium --version
```

---

## Install project dependencies

Open PowerShell in the project root:

```powershell
cd D:\Users\USER\QA_Assessment
npm install
```

When the project does not yet contain a `package.json`, initialize it and install the required packages:

```powershell
npm init -y
npm install --save-dev mocha chai selenium-webdriver webdriverio
```

One-time Appium setup:

```powershell
npm install --global appium
appium driver install uiautomator2
appium driver list --installed
```

The installed-driver list should include `uiautomator2`.

---

# Quick start: easiest way to run the tests

The easiest method is to add the npm scripts shown in the **Recommended npm scripts** section of this guide. After that one-time setup, the complete assessment can be executed with one command.

Before running the complete suite:

1. Start the Android emulator and wait until it finishes booting.
2. Start Appium in a separate PowerShell window.
3. Open another PowerShell window in the project root.

Run every Web test first and then every normal Android test:

```powershell
npm run test:all
```

This is the recommended command for the complete assessment. It runs:

```text
tests/web/**/*.test.js
tests/android/auth/**/*.test.js
tests/android/chat/**/*.test.js
```

The manual utilities under `tests/android/debug/` are intentionally excluded.

Other useful suite commands are:

```powershell
# Run every Web test
npm run test:web

# Run every normal Android test
npm run test:android

# Run only Android authentication tests
npm run test:android:auth

# Run only Android chat tests
npm run test:android:chat
```

The individual test commands remain available later in this guide for troubleshooting a specific scenario.

---

# Web test setup

The web page objects use the hosted application at:

```text
<QA_WEB_BASE_URL>
```

No local web server is required. The computer must have internet access and Google Chrome installed.

The Selenium driver is created in:

```text
utils/driver.js
```

Before running the complete web suite, enable browser cleanup in each web test by using the following in its `after` hook:

```javascript
await driver.quit();
```

This prevents unused Chrome sessions from remaining open after the tests.

## Run individual web tests

```powershell
npx mocha tests/web/auth/register.test.js
npx mocha tests/web/auth/login.test.js
npx mocha tests/web/chat/chats.test.js
npx mocha tests/web/chat/newChat.test.js
```

## Run all web tests

```powershell
npx mocha "tests/web/**/*.test.js" --timeout 120000
```

---

# Android test setup

## 1. Configure the Android SDK

The Android SDK used during development was:

```text
C:\Users\USER\AppData\Local\Android\Sdk
```

For the current PowerShell session, configure the SDK and ADB with:

```powershell
$Sdk = "C:\Users\USER\AppData\Local\Android\Sdk"

$env:ANDROID_HOME = $Sdk
$env:ANDROID_SDK_ROOT = $Sdk
$env:Path = "$Sdk\platform-tools;$Sdk\emulator;$env:Path"

adb version
```

For permanent Windows configuration, create these user environment variables:

```text
ANDROID_HOME=C:\Users\USER\AppData\Local\Android\Sdk
ANDROID_SDK_ROOT=C:\Users\USER\AppData\Local\Android\Sdk
```

Add these entries to the user `Path` variable:

```text
C:\Users\USER\AppData\Local\Android\Sdk\platform-tools
C:\Users\USER\AppData\Local\Android\Sdk\emulator
```

Close and reopen PowerShell after changing permanent environment variables.

## 2. Start the Android emulator

The easiest method is:

1. Open Android Studio.
2. Open **Device Manager**.
3. Start the configured emulator.
4. Wait until the Android home screen is completely loaded.

Command-line alternative:

```powershell
emulator -list-avds
emulator -avd "YOUR_AVD_NAME"
```

Verify the connection:

```powershell
adb devices
```

Expected output:

```text
List of devices attached
emulator-5554    device
```

Confirm that Android finished booting:

```powershell
adb -s emulator-5554 shell getprop sys.boot_completed
```

The result should be:

```text
1
```

## 3. Configure the device ID

The default device ID in `config/mobile.config.js` is:

```text
emulator-5554
```

When `adb devices` displays a different ID, set it before running the tests:

```powershell
$env:ANDROID_UDID = "YOUR_DEVICE_ID"
```

Example:

```powershell
$env:ANDROID_UDID = "emulator-5556"
```

## 4. Configure the APK

Place the APK at:

```text
Assets\furgechat.apk
```

Verify it from the project root:

```powershell
Test-Path .\Assets\furgechat.apk
```

The result should be `True`.

The project reads this location by default from `config/mobile.config.js`. A different APK location can be supplied with:

```powershell
$env:FURGECHAT_APK = "D:\full\path\to\furgechat.apk"
```

Appium installs and launches the APK automatically. A manual installation is normally unnecessary. To install it manually for troubleshooting, use the correct `Assets` path:

```powershell
adb install -r ".\Assets\furgechat.apk"
```

## 5. Start Appium

Open a separate PowerShell window and run:

```powershell
appium --address 127.0.0.1 --port 4723
```

Keep this terminal open while running Android tests.

Do not start a second Appium server on port `4723` when one is already running.

## 6. Run Android tests from another terminal

Open another PowerShell window in the project root:

```powershell
cd D:\Users\USER\QA_Assessment
```

Run the tests individually:

```powershell
npx mocha tests/android/auth/login.test.js
npx mocha tests/android/auth/register.test.js
npx mocha tests/android/chat/chats.test.js
npx mocha tests/android/chat/newChat.test.js
```

Run all normal Android tests, excluding the manual debug tests:

```powershell
npx mocha "tests/android/auth/**/*.test.js" "tests/android/chat/**/*.test.js" --timeout 240000
```

---

# Run the complete assessment suite

## Recommended: run everything with one npm command

Keep the Android emulator and Appium running, then open PowerShell in the project root:

```powershell
cd D:\Users\USER\QA_Assessment
npm run test:all
```

This is the easiest way to run the complete assessment. The command executes the Web suite first and starts the Android suite only after the Web suite finishes successfully.

## Run the suites separately

Running each platform suite separately is useful when troubleshooting:

```powershell
npm run test:web
npm run test:android
```

## Direct Mocha alternative

The complete suite can also be executed without npm scripts:

```powershell
npx mocha "tests/web/**/*.test.js" "tests/android/auth/**/*.test.js" "tests/android/chat/**/*.test.js" --timeout 240000
```

The separate direct commands are:

```powershell
npx mocha "tests/web/**/*.test.js" --timeout 120000
npx mocha "tests/android/auth/**/*.test.js" "tests/android/chat/**/*.test.js" --timeout 240000
```

---

# Recommended npm scripts

Add the following entries to the `scripts` object in `package.json`. When the file already contains other scripts, merge these entries into the existing object instead of creating a second `scripts` object.

```json
{
  "scripts": {
    "test:web": "mocha \"tests/web/**/*.test.js\" --timeout 120000",
    "test:android": "mocha \"tests/android/auth/**/*.test.js\" \"tests/android/chat/**/*.test.js\" --timeout 240000",
    "test:android:auth": "mocha \"tests/android/auth/**/*.test.js\" --timeout 240000",
    "test:android:chat": "mocha \"tests/android/chat/**/*.test.js\" --timeout 240000",
    "test:all": "npm run test:web && npm run test:android",
    "test:web:register": "mocha tests/web/auth/register.test.js --timeout 120000",
    "test:web:login": "mocha tests/web/auth/login.test.js --timeout 120000",
    "test:web:chats": "mocha tests/web/chat/chats.test.js --timeout 120000",
    "test:web:new-chat": "mocha tests/web/chat/newChat.test.js --timeout 120000",
    "test:android:register": "mocha tests/android/auth/register.test.js --timeout 240000",
    "test:android:login": "mocha tests/android/auth/login.test.js --timeout 240000",
    "test:android:chats": "mocha tests/android/chat/chats.test.js --timeout 240000",
    "test:android:new-chat": "mocha tests/android/chat/newChat.test.js --timeout 240000"
  }
}
```

After saving `package.json`, use:

```powershell
# Easiest complete run: Web followed by Android
npm run test:all

# All tests for one platform
npm run test:web
npm run test:android

# Android groups
npm run test:android:auth
npm run test:android:chat

# Individual tests
npm run test:web:register
npm run test:web:login
npm run test:web:chats
npm run test:web:new-chat

npm run test:android:register
npm run test:android:login
npm run test:android:chats
npm run test:android:new-chat
```

Appium is not required for `npm run test:web`. The emulator and Appium must already be running for `npm run test:android` and `npm run test:all`.

---

# ADB troubleshooting

## `adb` is not recognized

Configure the SDK for the current terminal:

```powershell
$Sdk = "C:\Users\USER\AppData\Local\Android\Sdk"
$env:Path = "$Sdk\platform-tools;$Sdk\emulator;$env:Path"

adb version
```

ADB can also be called directly:

```powershell
& "C:\Users\USER\AppData\Local\Android\Sdk\platform-tools\adb.exe" devices
```

## No devices or emulators are listed

```powershell
adb kill-server
adb start-server
adb devices
```

When no device appears, start the emulator from Android Studio Device Manager and wait for Android to finish booting.

## Device appears as `offline`

```powershell
adb kill-server
Get-Process adb -ErrorAction SilentlyContinue | Stop-Process -Force
adb start-server
adb devices
```

If it remains offline, use **Cold Boot Now** from Android Studio Device Manager or restart the emulator.

## Device appears as `unauthorized`

This normally applies to a physical Android device:

1. Unlock the device.
2. Enable Developer Options and USB debugging.
3. Accept the RSA debugging authorization dialog.
4. Restart ADB:

```powershell
adb kill-server
adb start-server
adb devices
```

## More than one device is connected

List the devices:

```powershell
adb devices
```

Choose the target and configure it explicitly:

```powershell
$env:ANDROID_UDID = "emulator-5554"
```

ADB commands can also target a specific device:

```powershell
adb -s emulator-5554 shell getprop sys.boot_completed
```

## ADB port `5037` is already in use

Find the process:

```powershell
netstat -ano | findstr :5037
```

Stop the conflicting process using its PID:

```powershell
taskkill /PID YOUR_PID /F
adb start-server
adb devices
```

## Appium cannot connect to ADB

First verify ADB outside Appium:

```powershell
adb devices
adb -s emulator-5554 shell getprop ro.build.version.release
```

Then restart both services:

```powershell
adb kill-server
adb start-server
```

Stop the Appium server with `Ctrl+C`, start it again, and rerun the test.

---

# Appium troubleshooting

## `ECONNREFUSED 127.0.0.1:4723`

The Appium server is not running. Start it in a separate terminal:

```powershell
appium --address 127.0.0.1 --port 4723
```

## Port `4723` is already in use

```powershell
netstat -ano | findstr :4723
```

Do not start another server when the existing Appium terminal is still active. To stop a stale process:

```powershell
taskkill /PID YOUR_PID /F
```

Then start Appium again.

## An active Appium session blocks the test

Close Appium Inspector or stop the previous test. If the session remains stuck:

1. Stop Appium with `Ctrl+C`.
2. Start Appium again.
3. Rerun the test from a different terminal.

## UiAutomator2 is not installed

```powershell
appium driver install uiautomator2
appium driver list --installed
```

## APK not found

Expected location:

```text
Assets\furgechat.apk
```

Check it with:

```powershell
Test-Path .\Assets\furgechat.apk
```

Or provide the absolute path:

```powershell
$env:FURGECHAT_APK = "D:\full\path\to\furgechat.apk"
```

## The Android app closes after a failed test

This is expected cleanup behavior. The Android test `after` hook calls `driver.deleteSession()`, which ends the Appium session and may close the application. Review the actual error immediately above the cleanup logs.

Failure screenshots are stored under:

```text
screenshots\android\
```

## `getRect is not a function`

The installed WebdriverIO element API does not provide `getRect()` in this project. Coordinate fallback code must use:

```javascript
const location = await element.getLocation();
const size = await element.getSize();

const x = Math.round(location.x + size.width / 2);
const y = Math.round(location.y + size.height / 2);
```

---

# Recommended execution order

## Normal complete run

The easiest and recommended execution is:

```powershell
npm run test:all
```

Keep the following open during the Android portion:

1. Android emulator
2. Appium terminal
3. Test terminal

## Run by platform

Use these commands when checking one platform at a time:

```powershell
npm run test:web
npm run test:android
```

## Run individual tests for troubleshooting

The individual commands are still available when a specific test needs to be isolated:

```powershell
# Web
npx mocha tests/web/auth/register.test.js --timeout 120000
npx mocha tests/web/auth/login.test.js --timeout 120000
npx mocha tests/web/chat/chats.test.js --timeout 120000
npx mocha tests/web/chat/newChat.test.js --timeout 120000

# Android
npx mocha tests/android/auth/login.test.js --timeout 240000
npx mocha tests/android/auth/register.test.js --timeout 240000
npx mocha tests/android/chat/chats.test.js --timeout 240000
npx mocha tests/android/chat/newChat.test.js --timeout 240000
```

For the current PowerShell session, the Android SDK environment can be configured with:

```powershell
$Sdk = "C:\Users\USER\AppData\Local\Android\Sdk"

$env:ANDROID_HOME = $Sdk
$env:ANDROID_SDK_ROOT = $Sdk
$env:Path = "$Sdk\platform-tools;$Sdk\emulator;$env:Path"

adb devices
```
