# Screenshots (marketing / website)

This project is an Expo app with deep-link scheme `neverdrop` (see `app.json`).

## Goal

Capture clean, high-resolution PNG screenshots for:

- Home
- Session
- History
- Measurements
- Analytics
- PRO
- Settings

## Recommended setup (Android)

1. Use an Android Emulator with a modern phone profile (e.g. Pixel 7 / Pixel 7 Pro).
2. Turn off animations (makes images look crisp and avoids mid-transition frames):

```bash
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
```

3. Launch the app once normally.

## Quick capture (manual, best for dynamic screens)

- Navigate to the screen inside the app.
- Capture a lossless PNG:

```bash
adb exec-out screencap -p > screenshot.png
```

Repeat for each screen.

## Semi-automated capture via deep links

You can open most screens directly by deep link and then screenshot.

Examples:

```bash
adb shell am start -W -a android.intent.action.VIEW -d "neverdrop://" com.neverdrop.app
adb exec-out screencap -p > screenshots/home.png

adb shell am start -W -a android.intent.action.VIEW -d "neverdrop://history/history" com.neverdrop.app
adb exec-out screencap -p > screenshots/history.png

adb shell am start -W -a android.intent.action.VIEW -d "neverdrop://measurements/measurements" com.neverdrop.app
adb exec-out screencap -p > screenshots/measurements.png

adb shell am start -W -a android.intent.action.VIEW -d "neverdrop://analytics/analytics" com.neverdrop.app
adb exec-out screencap -p > screenshots/analytics.png

adb shell am start -W -a android.intent.action.VIEW -d "neverdrop://pro" com.neverdrop.app
adb exec-out screencap -p > screenshots/pro.png

adb shell am start -W -a android.intent.action.VIEW -d "neverdrop://settings/settings" com.neverdrop.app
adb exec-out screencap -p > screenshots/settings.png
```

### Screens that require an id

Some screens need a parameter (e.g. `session/[id]`, `history/[id]`).
Those are easiest to capture manually after you create a routine/session.

If you know the IDs you can still deep link:

```bash
# Replace ROUTINE_OR_SESSION_ID
adb shell am start -W -a android.intent.action.VIEW -d "neverdrop://session/ROUTINE_OR_SESSION_ID" com.neverdrop.app
adb exec-out screencap -p > screenshots/session.png

adb shell am start -W -a android.intent.action.VIEW -d "neverdrop://history/SESSION_ID" com.neverdrop.app
adb exec-out screencap -p > screenshots/history-detail.png
```

## Optional: add a device frame

For a polished website screenshot, drop the PNG into:

- Figma (device frame plugins)
- Rotato / Shotsnapp / MockUPhone

Keep the screenshot PNG untouched; apply frames as a separate design step.
