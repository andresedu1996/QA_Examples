# Web & Android Test Automation Portfolio

## Independent QA portfolio demos

- [Playwright & TypeScript — web/API tests](portfolio/playwright-typescript/)
- [AI quality evaluation — Python](portfolio/ai-evaluation/)
- [Local test execution results](portfolio/REPORTS.md)

The demos run against synthetic data on localhost and are independent from the original assessment target. The original suite below requires separate authorization and configuration.

JavaScript end-to-end testing example using Selenium WebDriver, Appium, WebdriverIO, Mocha and Chai with Page Object Model. Covers registration, authentication and messaging workflows. Run only against a test application and accounts you are authorized to use. This project is not evidence of a live production deployment or a passing test run.


## Required authorized test configuration

Set these environment variables in your shell before running tests. `QA_WEB_BASE_URL` includes the application base path, if any, with no trailing route. Use a test-only APK and test account; never use production accounts or personal data. The runner reads environment variables directly (no automatic `.env` loading).

```powershell
$env:QA_WEB_BASE_URL = "http://localhost:3000/furgechat"
$env:QA_ANDROID_USERNAME = "your-test-user"
$env:QA_ANDROID_PASSWORD = "your-test-password"
```

Replace the example URL with your authorized test deployment. Use `npm ci` to install dependencies from the committed lockfile. Browser sessions are closed at suite teardown. APK distribution rights must be confirmed before sharing the bundled APK or test artifacts.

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
cd <path-to-repository>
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
C:\Users\Andres\AppData\Local\Android\Sdk
```

For the current PowerShell session, configure the SDK and ADB with:

```powershell
$Sdk = "C:\Users\Andres\AppData\Local\Android\Sdk"

$env:ANDROID_HOME = $Sdk
$env:ANDROID_SDK_ROOT = $Sdk
$env:Path = "$Sdk\platform-tools;$Sdk\emulator;$env:Path"

adb version
```

For permanent Windows configuration, create these user environment variables:

```text
ANDROID_HOME=C:\Users\Andres\AppData\Local\Android\Sdk
ANDROID_SDK_ROOT=C:\Users\Andres\AppData\Local\Android\Sdk
```

Add these entries to the user `Path` variable:

```text
C:\Users\Andres\AppData\Local\Android\Sdk\platform-tools
C:\Users\Andres\AppData\Local\Android\Sdk\emulator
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
cd <path-to-repository>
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
npx mocha "tests/android/auth/**/*.test.js" "tests/android/chat/**/*.test.js" --timeout 120000
```

---

# Run the complete assessment suite

Keep the emulator and Appium running, then execute:

```powershell
npx mocha "tests/web/**/*.test.js" "tests/android/auth/**/*.test.js" "tests/android/chat/**/*.test.js" --timeout 120000
```

For easier troubleshooting, running the web and Android suites separately is recommended:

```powershell
npx mocha "tests/web/**/*.test.js" --timeout 120000
npx mocha "tests/android/auth/**/*.test.js" "tests/android/chat/**/*.test.js" --timeout 120000
```

---

# Optional npm scripts

The following scripts can be added to `package.json`:

```json
{
  "scripts": {
    "test:web": "mocha \"tests/web/**/*.test.js\" --timeout 120000",
    "test:android": "mocha \"tests/android/auth/**/*.test.js\" \"tests/android/chat/**/*.test.js\" --timeout 120000",
    "test:all": "npm run test:web && npm run test:android",
    "test:web:register": "mocha tests/web/auth/register.test.js",
    "test:web:login": "mocha tests/web/auth/login.test.js",
    "test:web:chats": "mocha tests/web/chat/chats.test.js",
    "test:web:new-chat": "mocha tests/web/chat/newChat.test.js",
    "test:android:register": "mocha tests/android/auth/register.test.js --timeout 120000",
    "test:android:login": "mocha tests/android/auth/login.test.js --timeout 90000",
    "test:android:chats": "mocha tests/android/chat/chats.test.js --timeout 90000",
    "test:android:new-chat": "mocha tests/android/chat/newChat.test.js --timeout 120000"
  }
}
```

The suites can then be executed with:

```powershell
npm run test:web
npm run test:android
npm run test:all
```

---

# ADB troubleshooting

## `adb` is not recognized

Configure the SDK for the current terminal:

```powershell
$Sdk = "C:\Users\Andres\AppData\Local\Android\Sdk"
$env:Path = "$Sdk\platform-tools;$Sdk\emulator;$env:Path"

adb version
```

ADB can also be called directly:

```powershell
& "C:\Users\Andres\AppData\Local\Android\Sdk\platform-tools\adb.exe" devices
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

For the clearest results, run the tests in this order:

```powershell
# Web
npx mocha tests/web/auth/register.test.js
npx mocha tests/web/auth/login.test.js
npx mocha tests/web/chat/chats.test.js
npx mocha tests/web/chat/newChat.test.js

# Android
npx mocha tests/android/auth/login.test.js
npx mocha tests/android/auth/register.test.js
npx mocha tests/android/chat/chats.test.js
npx mocha tests/android/chat/newChat.test.js
```

Keep the following open during the Android run:

1. Android emulator
2. Appium terminal
3. Test terminal

ENV is used to run adb form my machine

$env:ANDROID_SDK_ROOT = "C:\Users\Andres\AppData\Local\Android\Sdk"     
$env:Path += ";$env:ANDROID_HOME\platform-tools"                            
                                           